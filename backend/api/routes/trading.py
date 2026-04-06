from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Dict, Any
from backend.db.database import get_db
from backend.db.models import Trade

router = APIRouter()


@router.post("/analyze")
async def analyze_trading_opportunity(
    payload: dict,
    db: AsyncSession = Depends(get_db)
):
    """
    Kicks off the TradingAgents graph for a specific asset.
    """
    asset = payload.get("asset")
    if not asset:
        raise HTTPException(status_code=400, detail="Missing 'asset' in payload")

    # This will integrate with LangGraph in Task 6
    # For now, return a mocked response
    return {"status": "Analysis started", "asset": asset}


@router.get("/trades")
async def get_trades(db: AsyncSession = Depends(get_db)):
    """Retrieve all trades."""
    result = await db.execute(select(Trade).order_by(Trade.executed_at.desc()))
    trades = result.scalars().all()
    return [{"id": t.id, "asset": t.asset, "action": t.action, "quantity": t.quantity, "price": t.price, "status": t.status} for t in trades]
