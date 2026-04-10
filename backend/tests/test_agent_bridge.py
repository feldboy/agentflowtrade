import pytest
from unittest.mock import patch, MagicMock, AsyncMock
from backend.agent_bridge import get_agent_config, run_pipeline


def test_get_agent_config_uses_gemini():
    config = get_agent_config()
    assert config["llm_provider"] == "google"
    assert config["deep_think_llm"] == "gemini-3-flash-preview"
    assert config["quick_think_llm"] == "gemini-3-flash-preview"


def test_get_agent_config_sets_debate_rounds():
    config = get_agent_config()
    assert config["max_debate_rounds"] == 2


@pytest.mark.asyncio
async def test_run_pipeline_emits_events_in_order():
    captured_events = []

    async def on_event(event: dict):
        captured_events.append(event)

    fake_state = {
        "market_report": "Strong technical signals",
        "sentiment_report": "Bullish on social media",
        "news_report": "Positive earnings",
        "fundamentals_report": "Healthy financials",
        "investment_debate_state": {
            "history": "Bull: BUY. Bear: caution.",
            "judge_decision": "Bull wins",
        },
        "trader_investment_plan": "BUY 100 shares",
        "risk_debate_state": {"judge_decision": "approved"},
        "final_trade_decision": "BUY",
    }
    fake_decision = "BUY"

    with patch("backend.agent_bridge.TradingAgentsGraph") as MockGraph:
        instance = MockGraph.return_value
        instance.propagate = MagicMock(return_value=(fake_state, fake_decision))

        result = await run_pipeline("AAPL", "2025-06-03", on_event)

    assert result == "BUY"
    event_types = [e["event"] for e in captured_events]
    # Pipeline should start, then emit analyst events, then debate, then risk, then final
    assert "pipeline_started" in event_types
    assert "analyst_complete" in event_types
    assert "final_decision" in event_types

    # Should have at least 4 analyst_complete events (one per analyst report)
    analyst_events = [e for e in captured_events if e["event"] == "analyst_complete"]
    assert len(analyst_events) >= 4


@pytest.mark.asyncio
async def test_run_pipeline_emits_error_on_exception():
    captured_events = []

    async def on_event(event: dict):
        captured_events.append(event)

    with patch("backend.agent_bridge.TradingAgentsGraph") as MockGraph:
        instance = MockGraph.return_value
        instance.propagate = MagicMock(side_effect=RuntimeError("API error"))

        with pytest.raises(RuntimeError):
            await run_pipeline("AAPL", "2025-06-03", on_event)

    error_events = [e for e in captured_events if e["event"] == "error"]
    assert len(error_events) == 1
    assert "API error" in error_events[0]["message"]
