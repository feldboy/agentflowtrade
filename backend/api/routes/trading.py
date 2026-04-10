import os
import uuid
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks

MOCK_DB = os.getenv("MOCK_DB", "").lower() in ("1", "true", "yes")
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from backend.db.database import get_db, async_session_factory
from backend.db.models import Trade, AgentDecision
from backend.api.ws.manager import manager
from backend.execution.paper import PaperExecutionService
from backend.agent_bridge import run_pipeline

router = APIRouter()


def _parse_action(decision: str) -> str:
    """Extract BUY/SELL/HOLD from a decision string."""
    upper = (decision or "").upper()
    if "BUY" in upper:
        return "BUY"
    if "SELL" in upper:
        return "SELL"
    return "HOLD"


async def _run_analysis_task(session_id: str, asset: str, date: str | None):
    """Background task: run the agent pipeline, broadcast events, persist results."""

    async def on_event(event: dict):
        # Attach session_id so frontends can correlate events
        message = {**event, "session_id": session_id}
        await manager.broadcast_message(message)

    try:
        decision = await run_pipeline(asset, date, on_event)
    except Exception as exc:
        import traceback
        print(f"[analysis_task] pipeline failed: {exc!r}", flush=True)
        traceback.print_exc()
        return

    action = _parse_action(decision)

    if MOCK_DB:
        # Skip persistence in mock mode; just broadcast the outcome.
        if action in ("BUY", "SELL"):
            await manager.broadcast_message({
                "event": "trade_executed",
                "session_id": session_id,
                "asset": asset,
                "action": action,
                "mock": True,
            })
        else:
            await manager.broadcast_message({
                "event": "trade_skipped",
                "session_id": session_id,
                "reason": "decision was HOLD",
            })
        return

    # Persist the trade to the database. Use a fresh session because the original
    # request session is already closed by the time the background task runs.
    async with async_session_factory() as session:
        if action in ("BUY", "SELL"):
            try:
                paper = PaperExecutionService()
                await paper.execute_trade(
                    session=session,
                    asset=asset,
                    action=action,
                    quantity=Decimal("1"),
                    agent_reasoning={"final_decision": decision, "session_id": session_id},
                )
                await session.commit()
                await manager.broadcast_message({
                    "event": "trade_executed",
                    "session_id": session_id,
                    "asset": asset,
                    "action": action,
                })
            except Exception as exc:
                await manager.broadcast_message({
                    "event": "trade_error",
                    "session_id": session_id,
                    "message": str(exc),
                })
        else:
            await manager.broadcast_message({
                "event": "trade_skipped",
                "session_id": session_id,
                "reason": "decision was HOLD",
            })


@router.post("/analyze")
async def analyze_trading_opportunity(
    payload: dict,
    background_tasks: BackgroundTasks,
):
    """Kicks off the TradingAgents pipeline for a specific asset."""
    asset = payload.get("asset") or payload.get("ticker")
    if not asset:
        raise HTTPException(status_code=400, detail="Missing 'asset' (or 'ticker') in payload")

    date = payload.get("date")
    session_id = str(uuid.uuid4())

    background_tasks.add_task(_run_analysis_task, session_id, asset, date)

    return {
        "session_id": session_id,
        "status": "started",
        "asset": asset,
    }


@router.get("/trades")
async def get_trades(db: AsyncSession = Depends(get_db)):
    """Retrieve all trades."""
    result = await db.execute(select(Trade).order_by(Trade.executed_at.desc()))
    trades = result.scalars().all()
    return [
        {
            "id": t.id,
            "asset": t.asset,
            "action": t.action,
            "quantity": float(t.quantity),
            "price": float(t.price),
            "status": t.status,
            "agent_reasoning": t.agent_reasoning,
        }
        for t in trades
    ]
