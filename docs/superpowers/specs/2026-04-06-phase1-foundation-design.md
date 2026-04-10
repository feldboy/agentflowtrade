# TradingAgents Platform — Phase 1 Foundation Design

## Context

We are building an autonomous multi-agent trading platform (AgentFlowTrade) that simulates a professional trading firm using LLM-powered agents. The full vision is described in `trading_platform_spec.md`. This spec covers **Phase 1 only** — the foundation that gets us to a working system with all 4 analysts (they come free with TradingAgents), a debate pipeline, paper trading, and a chat UI.

**Why Phase 1 first:** The full platform has 13 agent roles, 20+ data integrations, and 4 UI views. Building it all at once risks over-engineering before validating core assumptions. Phase 1 delivers a working end-to-end pipeline we can demo and iterate on.

**Approach:** Fork the [TradingAgents](https://github.com/TauricResearch/TradingAgents) repo (v0.2.3, Apache-2.0) from Tauric Research. It provides a complete LangGraph multi-agent pipeline with analysts, bull/bear debate, trader, risk management, and fund manager — all with structured JSON communication. We wrap it with our own FastAPI gateway, Next.js frontend, paper trading engine, and database layer.

---

## Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Agent base | Fork TradingAgents | 60% of Phase 1 backend comes free (LangGraph pipeline, analysts, debate, data integrations) |
| LLM provider | Gemini 3.1 Flash | Only available API key. TradingAgents supports Google natively via `llm_provider` config |
| Data sources | yfinance (free) + Reddit PRAW (free) | No API keys needed. Finnhub/others added in Phase 2 |
| Real-time | WebSockets from day one | FastAPI native support. Avoids retrofitting later |
| Database | PostgreSQL + Redis (local) | User has these running locally. No Docker needed |
| Frontend | Next.js 14 + shadcn/ui | Per spec. Single chat page for Phase 1 |
| RTL/i18n | Deferred to Phase 4 | Reduces Phase 1 complexity |
| Hard regulation engine | Deferred to Phase 2 | Basic validation only in paper trading |

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│  Frontend (Next.js 14)                                    │
│  Chat UI with agent cards, debate view, decision banner   │
│  WebSocket client for real-time updates                   │
└──────────────────┬───────────────────────────────────────┘
                   │ WebSocket + REST
┌──────────────────▼───────────────────────────────────────┐
│  FastAPI Gateway                                          │
│  POST /api/analyze  |  GET /api/portfolio  |  WS /ws     │
└──────────────────┬───────────────────────────────────────┘
                   │
┌──────────────────▼───────────────────────────────────────┐
│  TradingAgents (forked)                                   │
│  LangGraph orchestrator → 4 Analysts (parallel)           │
│  → Bull/Bear Debate → Trader → Risk → Fund Manager        │
│  LLM: Gemini 3.1 Flash | Data: yfinance + Reddit PRAW    │
└──────────────────┬───────────────────────────────────────┘
                   │
┌──────────────────▼───────────────────────────────────────┐
│  Paper Trading Engine                                     │
│  $100K virtual cash | Live yfinance prices                │
│  Positions tracking | Trade logging                       │
└──────────────────┬───────────────────────────────────────┘
                   │
┌──────────────────▼───────────────────────────────────────┐
│  PostgreSQL + Redis                                       │
│  agent_decisions | trades | portfolio | positions          │
│  Redis: WebSocket state, session cache                    │
└──────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
agentflowtrade/
├── frontend/                        # Next.js 14
│   ├── app/
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Redirect to /chat
│   │   └── chat/
│   │       └── page.tsx             # Main chat UI
│   ├── components/
│   │   ├── analysis-input.tsx       # Ticker + date + analyze button
│   │   ├── agent-card.tsx           # Individual agent report card
│   │   ├── debate-view.tsx          # Bull vs bear side-by-side
│   │   ├── decision-banner.tsx      # Final BUY/SELL/HOLD banner
│   │   └── connection-status.tsx    # WebSocket indicator
│   ├── lib/
│   │   └── ws.ts                    # WebSocket client + event types
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── backend/
│   ├── api/
│   │   ├── main.py                  # FastAPI app + CORS + lifespan
│   │   ├── routes/
│   │   │   ├── chat.py              # POST /api/analyze
│   │   │   └── portfolio.py         # GET /api/portfolio, positions
│   │   └── ws/
│   │       └── handler.py           # WebSocket handler + event broadcasting
│   │
│   ├── tradingagents/               # FORKED from TauricResearch/TradingAgents
│   │   ├── agents/                  # Analysts, researchers, trader, risk, fund_manager
│   │   ├── graph/                   # LangGraph pipeline (TradingAgentsGraph)
│   │   ├── llm_clients/             # Multi-provider LLM abstraction
│   │   ├── dataflows/               # Yahoo Finance, Reddit, Finnhub integrations
│   │   └── default_config.py        # LLM + data vendor configuration
│   │
│   ├── execution/
│   │   ├── paper.py                 # Paper trading engine
│   │   └── router.py                # Execution routing (paper only in Phase 1)
│   │
│   ├── db/
│   │   ├── models.py                # SQLAlchemy models
│   │   ├── database.py              # Connection + session management
│   │   └── migrations/              # Alembic migrations
│   │
│   ├── requirements.txt
│   └── pyproject.toml
│
├── trading_platform_spec.md         # Full platform spec (reference)
├── .env.example
└── README.md
```

---

## Backend Design

### FastAPI Gateway

**`backend/api/main.py`** — App initialization:
- CORS middleware (allow frontend origin)
- Lifespan: initialize DB connection pool, Redis, TradingAgentsGraph
- Mount routes and WebSocket handler

**`backend/api/routes/chat.py`** — Analysis endpoint:
```
POST /api/analyze
Body: { "ticker": "NVDA", "date": "2025-06-03" }
Response: { "session_id": "uuid", "status": "started" }
```
- `date` is the analysis date: today = live analysis with current prices; past date = historical analysis using cached/historical data from yfinance
- Creates a background task that runs `TradingAgentsGraph.propagate(ticker, date)`
- Hooks into the LangGraph pipeline to emit WebSocket events at each stage
- Saves all agent decisions to `agent_decisions` table
- On trade decision: routes through paper trading engine
- On completion: saves final result to `trades` table

**`backend/api/routes/portfolio.py`** — Portfolio state:
```
GET /api/portfolio → { cash, total_value, positions: [...] }
GET /api/trades → [{ asset, action, price, reasoning, ... }]
```

**`backend/api/ws/handler.py`** — WebSocket handler:
- Accepts connections, assigns to session
- Broadcasts events from the agent pipeline in real-time
- Event types: `analyst_complete`, `debate_round`, `debate_winner`, `trade_decision`, `risk_review`, `final_decision`, `error`

### TradingAgents Integration

We configure the forked TradingAgents with:

```python
from tradingagents.default_config import DEFAULT_CONFIG

config = DEFAULT_CONFIG.copy()
config["llm_provider"] = "google"
config["deep_think_llm"] = "gemini-3.1-flash"
config["quick_think_llm"] = "gemini-3.1-flash"
config["max_debate_rounds"] = 2
config["data_vendors"] = {
    "core_stock_apis": "yfinance",
    "technical_indicators": "yfinance",
    "fundamental_data": "yfinance",
    "news_data": "yfinance"
}
```

**Hooking into the pipeline for WebSocket events:** TradingAgents uses LangGraph's StateGraph. We can add callback handlers to each node transition to emit events. The key nodes are:
- `analyst_*` nodes (4 parallel) → emit `analyst_complete` per agent
- `bull_researcher` / `bear_researcher` nodes → emit `debate_round`
- `debate_facilitator` node → emit `debate_winner`
- `trader` node → emit `trade_decision`
- `risk_*` nodes → emit `risk_review`
- `fund_manager` node → emit `final_decision`

### Paper Trading Engine

**`backend/execution/paper.py`**:

```python
class PaperTradingEngine:
    def __init__(self, db_session, initial_cash=100_000.0):
        self.db = db_session
        self.initial_cash = initial_cash

    async def execute(self, trade_proposal: dict) -> dict:
        """
        Execute a paper trade using live yfinance prices.
        Returns execution result with fill price and updated portfolio.
        """
        # 1. Fetch current price from yfinance
        # 2. Validate: enough cash for BUY, enough shares for SELL
        # 3. Update positions table (open new or adjust existing)
        # 4. Update portfolio table (cash, total_value)
        # 5. Log to trades table with full reasoning chain
        # 6. Return ExecutionResult

    async def get_portfolio(self) -> dict:
        """Mark-to-market portfolio using live prices."""
        # Fetch current prices for all open positions
        # Calculate unrealized P&L
        # Return portfolio snapshot
```

### Database Models

Using the schema from the spec with SQLAlchemy:

- **`portfolio`** — `id, total_value, cash, updated_at`
- **`positions`** — `id, asset, market_type, quantity, avg_entry_price, current_price, pnl, opened_at, status`
- **`trades`** — `id, asset, action, quantity, price, order_type, status, agent_reasoning(JSONB), risk_review(JSONB), analyst_reports(JSONB), debate_log(JSONB), executed_at`
- **`agent_decisions`** — `id, session_id(UUID), agent_role, asset, decision(JSONB), model_used, tokens_used, latency_ms, created_at`

Alembic for migrations. Connection via async SQLAlchemy + asyncpg.

---

## Frontend Design

### Single Page: Chat UI (`/chat`)

**Layout:**
- **Left sidebar** (280px): Ticker input field, date picker, "Analyze" button, list of recent analyses (clickable to replay)
- **Main area**: Vertical feed of agent cards, scrolls as new events arrive
- **Top bar**: App title + WebSocket connection status indicator

### Components

**AnalysisInput** — Sidebar component:
- Text input for ticker (with validation)
- Date picker (defaults to today)
- "Analyze" button (disabled while analysis is running)
- Shows loading spinner during analysis

**AgentCard** — Displays one agent's output:
- Header: agent name + role badge (color-coded) + signal + confidence score
- Collapsed: one-line summary
- Expanded: full structured report (key indicators, risks, reasoning)
- Color scheme: blue=analyst, purple=researcher, green=trader, orange=risk, gold=fund_manager

**DebateView** — Bull vs Bear:
- Two columns: bull (green left) vs bear (red right)
- Round indicators (Round 1, 2, ...)
- Winner highlight with facilitator's reasoning

**DecisionBanner** — Final result:
- Large BUY (green) / SELL (red) / HOLD (gray) indicator
- Asset, quantity, confidence, key reasoning
- Status: approved/rejected by fund manager

**ConnectionStatus** — Top-right indicator:
- Green dot = connected, red dot = disconnected, yellow = reconnecting

### WebSocket Client (`lib/ws.ts`)

```typescript
type AgentEvent =
  | { event: "analyst_complete"; agent: string; report: AnalystReport }
  | { event: "debate_round"; round: number; bull: string; bear: string }
  | { event: "debate_winner"; winner: "bull" | "bear"; reasoning: string }
  | { event: "trade_decision"; action: "BUY" | "SELL" | "HOLD"; asset: string; ... }
  | { event: "risk_review"; approved: boolean; ... }
  | { event: "final_decision"; approved: boolean; ... }
  | { event: "error"; message: string }
```

Uses native WebSocket with auto-reconnect logic. Events dispatched to React state via `useReducer`.

---

## Data Flow (End-to-End)

1. User types "NVDA" and clicks Analyze
2. Frontend sends `POST /api/analyze {"ticker": "NVDA", "date": "2025-06-03"}`
3. Backend returns `{"session_id": "abc-123", "status": "started"}`
4. Frontend connects WebSocket to `/ws?session=abc-123`
5. Backend runs `TradingAgentsGraph.propagate("NVDA", "2025-06-03")` as background task
6. As each LangGraph node completes, callback emits WebSocket event
7. Frontend renders AgentCards in sequence: Technical → Sentiment → News → Fundamentals → Debate → Trader → Risk → Fund Manager
8. If fund manager approves and action is BUY/SELL: paper trading engine executes
9. All decisions saved to PostgreSQL
10. User sees final DecisionBanner with result

---

## Environment Variables

```env
# LLM
GOOGLE_API_KEY=your-gemini-key

# Database
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/agentflowtrade
REDIS_URL=redis://localhost:6379/0

# Reddit (optional, free tier)
REDDIT_CLIENT_ID=
REDDIT_CLIENT_SECRET=
REDDIT_USER_AGENT=agentflowtrade/0.1

# App
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
```

---

## What's Deferred to Phase 2+

- Hard regulation engine (code-based risk limits)
- Crypto data sources and execution
- TradingView MCP integration
- Prediction market APIs (Polymarket, Kalshi)
- Risk management dashboard
- Agent testing/backtesting environment
- Trade monitor view
- Hebrew RTL support
- Live broker connections (IBKR, Kraken)
- Docker Compose setup

---

## Verification Plan

1. **Backend smoke test**: `POST /api/analyze {"ticker": "AAPL"}` returns session_id and WebSocket streams events
2. **Agent pipeline**: All 4 analysts produce structured reports, debate completes, trader decides
3. **Paper trading**: After a BUY decision, portfolio shows the position with correct quantity and price
4. **Frontend**: Agent cards render in real-time as WebSocket events arrive
5. **Database**: `agent_decisions` table has entries for each agent, `trades` table has the executed trade
6. **Error handling**: Invalid ticker returns error event via WebSocket, UI shows error state
