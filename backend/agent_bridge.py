"""
Bridge between TradingAgents LangGraph pipeline and our WebSocket event system.

Wraps TradingAgentsGraph.propagate() with event emission at each pipeline stage.
The pipeline is synchronous, so we run it in a thread pool executor and emit
events from the resulting state dict after completion.
"""
import asyncio
import shutil
import subprocess
import time
from typing import Awaitable, Callable, Optional

import httpx

from tradingagents.default_config import DEFAULT_CONFIG
from tradingagents.graph.trading_graph import TradingAgentsGraph

OLLAMA_HEALTH_URL = "http://localhost:11434/api/tags"


def ensure_ollama_running(timeout: float = 15.0) -> bool:
    """Check if Ollama is reachable; if not, spawn `ollama serve` in background.

    Returns True if Ollama is up (already or after start), False otherwise.
    Safe to call repeatedly — no-op when the server is already healthy.
    """
    try:
        httpx.get(OLLAMA_HEALTH_URL, timeout=2.0).raise_for_status()
        return True
    except (httpx.HTTPError, httpx.RequestError):
        pass

    if shutil.which("ollama") is None:
        return False

    try:
        subprocess.Popen(
            ["ollama", "serve"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            start_new_session=True,
        )
    except OSError:
        return False

    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            httpx.get(OLLAMA_HEALTH_URL, timeout=1.0).raise_for_status()
            return True
        except (httpx.HTTPError, httpx.RequestError):
            time.sleep(0.5)
    return False


EventCallback = Callable[[dict], Awaitable[None]]

ANALYST_REPORT_KEYS = [
    ("market_report", "market"),
    ("sentiment_report", "sentiment"),
    ("news_report", "news"),
    ("fundamentals_report", "fundamentals"),
]


def get_agent_config() -> dict:
    """Build TradingAgents config for Google Gemini.

    Uses gemini-3-flash-preview for both deep and quick calls. The API key is
    read from GOOGLE_API_KEY by langchain-google-genai at invocation time, so
    it must be set in the environment before starting the server.
    """
    config = DEFAULT_CONFIG.copy()
    config["llm_provider"] = "google"
    config["backend_url"] = None
    config["deep_think_llm"] = "gemini-3-flash-preview"
    config["quick_think_llm"] = "gemini-3-flash-preview"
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

    if not ensure_ollama_running():
        await on_event({
            "event": "error",
            "message": "Ollama is not running and could not be started. Run `ollama serve` manually.",
        })
        raise RuntimeError("Ollama unavailable")

    await on_event({
        "event": "pipeline_started",
        "ticker": ticker,
        "date": analysis_date,
    })

    start_time = time.time()
    loop = asyncio.get_event_loop()

    try:
        # Slim analyst set + reduced rounds keeps the pipeline under ~2 minutes.
        # Full 4-analyst pipeline can run 5-10 minutes on Gemini 3 flash.
        graph = TradingAgentsGraph(
            debug=False,
            config=config,
            selected_analysts=["market", "news"],
        )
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
