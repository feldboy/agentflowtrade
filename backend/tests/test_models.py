import pytest
from decimal import Decimal
from backend.db.models import Portfolio, Position, Trade, AgentDecision


@pytest.mark.asyncio
async def test_create_portfolio(db_session):
    portfolio = Portfolio(total_value=Decimal("100000.00"), cash=Decimal("100000.00"))
    db_session.add(portfolio)
    await db_session.flush()
    assert portfolio.id is not None
    assert portfolio.cash == Decimal("100000.00")


@pytest.mark.asyncio
async def test_create_position(db_session):
    position = Position(
        asset="AAPL",
        market_type="tradfi",
        quantity=Decimal("100"),
        avg_entry_price=Decimal("228.50"),
        current_price=Decimal("230.00"),
        pnl=Decimal("150.00"),
        status="open",
    )
    db_session.add(position)
    await db_session.flush()
    assert position.id is not None
    assert position.asset == "AAPL"


@pytest.mark.asyncio
async def test_create_trade(db_session):
    trade = Trade(
        asset="NVDA",
        action="BUY",
        quantity=Decimal("50"),
        price=Decimal("950.00"),
        order_type="market",
        status="filled",
        agent_reasoning={"trader": "bull case prevailed"},
    )
    db_session.add(trade)
    await db_session.flush()
    assert trade.id is not None
    assert trade.agent_reasoning["trader"] == "bull case prevailed"


@pytest.mark.asyncio
async def test_create_agent_decision(db_session):
    import uuid
    decision = AgentDecision(
        session_id=uuid.uuid4(),
        agent_role="technical_analyst",
        asset="AAPL",
        decision={"signal": "bullish", "confidence": 0.72},
        model_used="gemini-3.1-flash",
        tokens_used=1500,
        latency_ms=2300,
    )
    db_session.add(decision)
    await db_session.flush()
    assert decision.id is not None
    assert decision.decision["signal"] == "bullish"
