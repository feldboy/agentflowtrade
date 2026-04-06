from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from backend.db.database import get_db
from backend.db.models import Portfolio, Position

router = APIRouter()


@router.get("")
async def get_portfolio(db: AsyncSession = Depends(get_db)):
    """Retrieve current portfolio state and active positions."""
    # Fetch portfolio
    result = await db.execute(select(Portfolio).limit(1))
    portfolio = result.scalars().first()

    # Fetch positions
    pos_result = await db.execute(select(Position).where(Position.status == "open"))
    positions = pos_result.scalars().all()

    if not portfolio:
        return {"total_value": 0, "cash": 0, "positions": []}

    return {
        "total_value": float(portfolio.total_value),
        "cash": float(portfolio.cash),
        "positions": [
            {
                "asset": p.asset,
                "quantity": float(p.quantity),
                "avg_entry_price": float(p.avg_entry_price),
                "current_price": float(p.current_price) if p.current_price else None,
                "pnl": float(p.pnl) if p.pnl else 0.0,
            }
            for p in positions
        ]
    }
