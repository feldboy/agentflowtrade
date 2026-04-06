"""
Bridge between TradingAgents LangGraph pipeline and our WebSocket event system.

Wraps TradingAgentsGraph.propagate() with event emission at each pipeline stage.
The pipeline is synchronous, so we run it in a thread pool executor and emit
events from the resulting state dict after completion.
"""
import asyncio
import time
from typing import Awaitable, Callable, Optional

from tradingagents.default_config import DEFAULT_CONFIG
from tradingagents.graph.trading_graph import TradingAgentsGraph


EventCallback = Callable[[dict], Awaitable[None]]

ANALYST_REPORT_KEYS = [
    ("market_report", "market"),
    ("sentiment_report", "sentiment"),
    ("news_report", "news"),
    ("fundamentals_report", "fundamentals"),
]


def get_agent_config() -> dict:
    """Build TradingAgents config configured for Gemini 3.1 Flash."""
    config = DEFAULT_CONFIG.copy()
    config["llm_provider"] = "google"
    config["deep_think_llm"] = "gemini-3.1-flash"
    config["quick_think_llm"] = "gemini-3.1-flash"
    config["max_debate_rounds"] = 2
    config["max_risk_discuss_rounds"] = 1
    return config


async def run_pipeline(
    ticker: str,
    date: Optional[str],
    on_event: EventCallback,
) -> str:
    """
    Run the TradingAgents pipeline for a ticker and emit events via callback.

    Args:
        ticker: Stock ticker symbol (e.g., "NVDA")
        date: Analysis date string ("YYYY-MM-DD") or None for today
        on_event: Async callback that receives event dicts to broadcast

    Returns:
        The final decision string ("BUY", "SELL", or "HOLD")
    """
    from datetime import date as date_cls

    config = get_agent_config()
    analysis_date = date or date_cls.today().isoformat()

    await on_event({
        "event": "pipeline_started",
        "ticker": ticker,
        "date": analysis_date,
    })

    start_time = time.time()
    loop = asyncio.get_event_loop()

    try:
        graph = TradingAgentsGraph(debug=False, config=config)
        state, decision = await loop.run_in_executor(
            None,
            lambda: graph.propagate(ticker, analysis_date),
        )
    except Exception as exc:
        await on_event({"event": "error", "message": str(exc)})
        raise

    # Emit analyst report events
    state_dict = state if isinstance(state, dict) else dict(state)

    for state_key, agent_name in ANALYST_REPORT_KEYS:
        report = state_dict.get(state_key)
        if report:
            await on_event({
                "event": "analyst_complete",
                "agent": agent_name,
                "report": report,
            })

    # Emit debate events from investment_debate_state
    investment_debate = state_dict.get("investment_debate_state")
    if investment_debate:
        if isinstance(investment_debate, dict):
            history = investment_debate.get("history", "")
            judge = investment_debate.get("judge_decision", "")
        else:
            history = str(investment_debate)
            judge = ""

        await on_event({
            "event": "debate_round",
            "round": 1,
            "history": history,
        })
        if judge:
            await on_event({
                "event": "debate_winner",
                "reasoning": judge,
            })

    # Trader plan
    trader_plan = state_dict.get("trader_investment_plan")
    if trader_plan:
        await on_event({
            "event": "trader_plan",
            "plan": trader_plan,
        })

    # Risk review
    risk_debate = state_dict.get("risk_debate_state")
    if risk_debate:
        if isinstance(risk_debate, dict):
            risk_text = risk_debate.get("judge_decision") or risk_debate.get("history", "")
        else:
            risk_text = str(risk_debate)
        await on_event({
            "event": "risk_review",
            "report": risk_text,
        })

    elapsed_ms = int((time.time() - start_time) * 1000)

    await on_event({
        "event": "final_decision",
        "decision": decision,
        "elapsed_ms": elapsed_ms,
    })

    return decision
