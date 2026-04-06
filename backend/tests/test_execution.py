import pytest
from unittest.mock import patch
from decimal import Decimal
from backend.execution.paper import PaperExecutionService
from backend.db.models import Trade


@pytest.fixture
def execution_service():
    return PaperExecutionService()


@pytest.mark.asyncio
async def test_execute_trade_buy(db_session, execution_service):
    # Mock yfinance to always return 150.00
    with patch("backend.execution.paper.get_current_price", return_value=Decimal("150.00")):
        trade = await execution_service.execute_trade(
            session=db_session,
            asset="AAPL",
            action="BUY",
            quantity=Decimal("10"),
            agent_reasoning={"signal": "bullish"}
        )
        await db_session.flush()

        assert trade.id is not None
        assert trade.asset == "AAPL"
        assert trade.action == "BUY"
        assert trade.price == Decimal("150.00")
        assert trade.status == "filled"


@pytest.mark.asyncio
async def test_execute_trade_sell(db_session, execution_service):
    with patch("backend.execution.paper.get_current_price", return_value=Decimal("200.00")):
        trade = await execution_service.execute_trade(
            session=db_session,
            asset="MSFT",
            action="SELL",
            quantity=Decimal("5"),
            agent_reasoning={"signal": "bearish"}
        )
        await db_session.flush()

        assert trade.id is not None
        assert trade.asset == "MSFT"
        assert trade.action == "SELL"
        assert trade.price == Decimal("200.00")
        assert trade.status == "filled"
