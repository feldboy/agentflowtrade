import yfinance as yf
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.models import Trade, Portfolio, Position
from sqlalchemy import select


def get_current_price(asset: str) -> Decimal:
    """Fetch current price synchronously via yfinance."""
    ticker = yf.Ticker(asset)
    history = ticker.history(period="1d")
    if history.empty:
        # Fallback price if API fails
        return Decimal("100.00")
    price = history["Close"].iloc[-1]
    return Decimal(str(round(price, 2)))


class PaperExecutionService:
    async def execute_trade(
        self,
        session: AsyncSession,
        asset: str,
        action: str,
        quantity: Decimal,
        agent_reasoning: dict
    ) -> Trade:
        """Simulates executing a trade and updating the portfolio."""
        # 1. Fetch live price
        price = get_current_price(asset)

        # 2. Record the trade
        trade = Trade(
            asset=asset,
            action=action.upper(),
            quantity=quantity,
            price=price,
            order_type="market",
            status="filled",
            agent_reasoning=agent_reasoning,
        )
        session.add(trade)

        # 3. Update position
        result = await session.execute(select(Position).where(Position.asset == asset))
        position = result.scalars().first()

        cost_value = price * quantity

        if action.upper() == "BUY":
            if position:
                # Update average entry price and quantity
                total_cost = (position.avg_entry_price * position.quantity) + cost_value
                position.quantity += quantity
                if position.quantity > 0:
                    position.avg_entry_price = total_cost / position.quantity
            else:
                position = Position(
                    asset=asset,
                    quantity=quantity,
                    avg_entry_price=price,
                    current_price=price,
                    status="open"
                )
                session.add(position)
        elif action.upper() == "SELL":
            if position:
                position.quantity -= quantity
                if position.quantity <= 0:
                    position.status = "closed"

        # 4. Update Portfolio Cash
        result = await session.execute(select(Portfolio).limit(1))
        portfolio = result.scalars().first()

        if portfolio:
            if action.upper() == "BUY":
                portfolio.cash -= cost_value
            elif action.upper() == "SELL":
                portfolio.cash += cost_value
        else:
            # If no portfolio exists, initialize one
            portfolio = Portfolio(
                total_value=Decimal("100000.00"),
                cash=Decimal("100000.00")
            )
            session.add(portfolio)
            if action.upper() == "BUY":
                portfolio.cash -= cost_value
            elif action.upper() == "SELL":
                portfolio.cash += cost_value

        return trade
