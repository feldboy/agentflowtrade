# TradingAgents Platform — Full Technical Spec & Development Prompt

## 1. Vision

An autonomous multi-agent trading platform that simulates a professional trading firm. The system combines LLM-powered agents with real market data to analyze, debate, decide, and execute trades across both traditional finance (stocks, options) and crypto markets — with hard risk regulation that cannot be overridden by any agent.

---

## 2. System Architecture

### 2.1 Layers

| Layer | Role | Tech |
|-------|------|------|
| **UI** | Chat, dashboards, agent testing | Next.js 14 + React, TailwindCSS, shadcn/ui |
| **API Gateway** | Auth, rate limiting, WebSocket | FastAPI + uvicorn |
| **Orchestrator** | Agent graph, state management | LangGraph (Python) |
| **Agent Layer** | Analysts, researchers, trader, risk | Claude API (Sonnet/Opus) |
| **Data Layer** | Market feeds, on-chain, sentiment | Async pipelines + caching |
| **Execution** | Order routing, position tracking | Exchange APIs + adapters |
| **Storage** | Trade log, decisions, market data | PostgreSQL + TimescaleDB + Redis |

### 2.2 Agent Roles

#### Analyst Team (run in parallel)
1. **Technical Analyst** — connects to TradingView MCP, calculates indicators (RSI, MACD, Bollinger, ADX, ATR, Supertrend, CCI), outputs structured JSON report
2. **Sentiment Analyst** — scrapes Reddit (wallstreetbets, CryptoCurrency), X/Twitter, calculates normalized sentiment scores per asset
3. **News Analyst** — pulls from Finnhub, Bloomberg, EODHD, crypto news APIs; assesses macro environment, sector impact
4. **Fundamentals Analyst** — SEC filings, earnings, insider transactions (TradFi); on-chain metrics, TVL, token unlocks (crypto)

#### Research Team (sequential debate)
5. **Bull Researcher** — builds the bullish case from analyst reports
6. **Bear Researcher** — builds the bearish case from analyst reports
7. **Debate Facilitator** — runs n rounds of debate, selects winner with reasoning

#### Decision Layer
8. **Trader Agent** — receives debate outcome + all reports, decides BUY/SELL/HOLD with position size, timing, and detailed reasoning

#### Risk Management Team (parallel review)
9. **Aggressive Risk Agent** — advocates for maximizing opportunity
10. **Neutral Risk Agent** — balanced view
11. **Conservative Risk Agent** — advocates for capital preservation
12. **Hard Regulation Engine** — non-LLM, code-based rules that CANNOT be overridden

#### Approval
13. **Fund Manager Agent** — final approval or rejection based on risk team output

---

## 3. Hard Regulation Engine (Non-Negotiable Rules)

This is code, not an LLM. No agent can bypass these rules.

```python
class HardRegulation:
    # Position limits
    MAX_POSITION_PCT = 0.15          # Max 15% of portfolio in single asset
    MAX_SECTOR_PCT = 0.40            # Max 40% in single sector
    MAX_CRYPTO_PCT = 0.30            # Max 30% total crypto exposure

    # Loss limits
    MAX_DAILY_LOSS_PCT = 0.03        # 3% daily loss → halt all trading
    MAX_WEEKLY_LOSS_PCT = 0.07       # 7% weekly loss → halt all trading
    MAX_DRAWDOWN_PCT = 0.15          # 15% max drawdown → liquidate all

    # Trade limits
    MAX_TRADES_PER_DAY = 10          # Prevent overtrading
    MIN_TRADE_INTERVAL_MIN = 15      # Cooldown between trades
    LOSS_COOLDOWN_MIN = 60           # 1hr cooldown after a losing trade

    # Leverage
    MAX_LEVERAGE_TRADFI = 1.0        # No leverage for stocks
    MAX_LEVERAGE_CRYPTO = 2.0        # Max 2x for crypto

    # Circuit breakers
    HALT_ON_FLASH_CRASH = True       # Stop if asset drops >10% in 5min
    HALT_ON_HIGH_VOLATILITY = True   # Stop if VIX > 40

    def validate_trade(self, trade_proposal, portfolio_state) -> (bool, str):
        """Returns (approved, reason). Cannot be overridden."""
        ...
```

---

## 4. Data Sources & Integrations

### 4.1 TradFi Data
| Source | Data | Integration |
|--------|------|-------------|
| TradingView MCP | Technical indicators, charts, alerts | MCP protocol |
| Yahoo Finance API | Price data, fundamentals | yfinance Python lib |
| Finnhub | News, insider transactions, sentiment | REST API |
| SEC EDGAR | Filings, earnings | REST API |
| Alpha Vantage | Economic indicators | REST API |

### 4.2 Crypto Data
| Source | Data | Integration |
|--------|------|-------------|
| CoinGecko / CoinMarketCap | Prices, market cap, volume | REST API |
| Binance / Bybit | Live orderbook, trades, funding | WebSocket |
| Dune Analytics | On-chain metrics, whale tracking | GraphQL |
| DeFiLlama | TVL, protocol metrics | REST API |
| Etherscan / Solscan | Wallet tracking, token unlocks | REST API |
| Glassnode | Advanced on-chain | REST API |

### 4.3 Sentiment & Prediction Markets
| Source | Data | Integration |
|--------|------|-------------|
| Reddit (PRAW) | Post sentiment, volume | Python PRAW |
| X/Twitter | Trending topics, influencer sentiment | API v2 |
| Polymarket | Prediction market odds | REST API / scrape |
| Kalshi | Event contract prices | REST API |
| Fear & Greed Index | Market sentiment gauge | REST API |

### 4.4 Execution
| Broker/Exchange | Markets | Integration |
|-----------------|---------|-------------|
| Interactive Brokers | Stocks, options, futures | IBKR API (ib_insync) |
| Binance | Crypto spot + futures | ccxt library |
| Bybit | Crypto derivatives | ccxt library |
| 1inch / Jupiter | DEX aggregation | REST API + web3 |

---

## 5. Communication Protocol

Agents communicate via **structured JSON documents**, NOT free-form text (prevents "telephone effect").

### Analyst Report Schema
```json
{
  "agent": "technical_analyst",
  "asset": "AAPL",
  "timestamp": "2025-06-03T14:00:00Z",
  "market_type": "tradfi",
  "signal": "bullish",
  "confidence": 0.72,
  "key_indicators": {
    "rsi": {"value": 65, "interpretation": "approaching overbought"},
    "macd": {"value": 1.23, "signal": "bullish_crossover"},
    "bollinger": {"position": "upper_band", "squeeze": false}
  },
  "summary": "Strong momentum with MACD bullish crossover...",
  "risks": ["RSI approaching overbought territory"],
  "timeframe": "1D"
}
```

### Trade Proposal Schema
```json
{
  "agent": "trader",
  "action": "BUY",
  "asset": "AAPL",
  "market_type": "tradfi",
  "quantity": 100,
  "order_type": "limit",
  "limit_price": 228.50,
  "stop_loss": 220.00,
  "take_profit": 245.00,
  "position_pct": 0.08,
  "reasoning": "Bull case prevailed in debate...",
  "confidence": 0.68,
  "supporting_reports": ["technical", "sentiment", "news"],
  "debate_winner": "bull",
  "debate_rounds": 3
}
```

### Risk Review Schema
```json
{
  "approved": true,
  "adjusted_quantity": 80,
  "adjustments": [
    "Reduced position from 100 to 80 shares (sector concentration)",
    "Tightened stop-loss from 220 to 222"
  ],
  "risk_scores": {
    "aggressive": {"approve": true, "score": 0.85},
    "neutral": {"approve": true, "score": 0.65},
    "conservative": {"approve": true, "score": 0.45}
  },
  "hard_regulation": {
    "passed": true,
    "checks": ["position_limit: OK", "daily_loss: OK", "sector_limit: OK"]
  }
}
```

---

## 6. Agent LLM Configuration

| Agent | Model | Reasoning Depth | Temperature |
|-------|-------|----------------|-------------|
| Technical Analyst | Claude Sonnet | Fast | 0.1 |
| Sentiment Analyst | Claude Sonnet | Fast | 0.2 |
| News Analyst | Claude Sonnet | Fast | 0.2 |
| Fundamentals Analyst | Claude Sonnet | Fast | 0.1 |
| Bull Researcher | Claude Opus | Deep | 0.4 |
| Bear Researcher | Claude Opus | Deep | 0.4 |
| Debate Facilitator | Claude Opus | Deep | 0.2 |
| Trader | Claude Opus | Deep | 0.3 |
| Risk Agents (3) | Claude Sonnet | Fast | 0.2 |
| Fund Manager | Claude Opus | Deep | 0.1 |

---

## 7. UI Components

### 7.1 Chat / Conversation View
- Real-time conversation with agents
- See each agent's reasoning in expandable cards
- Manual override: user can ask agents to re-analyze specific assets
- Hebrew RTL support

### 7.2 Risk Management Dashboard
- Portfolio allocation pie chart (by asset, sector, asset class)
- Current exposure vs. hard limits (visual gauges)
- Active positions with P&L
- Risk score from each risk agent
- Hard regulation status panel (green/yellow/red)

### 7.3 Agent Testing Environment
- Backtest on historical data (select date range)
- Compare agent performance vs. baselines (B&H, MACD, etc.)
- Replay specific trading days step-by-step
- A/B test different LLM models per agent role
- Metrics: cumulative return, Sharpe ratio, max drawdown, win rate

### 7.4 Trade Monitor
- Live order status
- Execution log with full agent reasoning chain
- P&L tracking (daily, weekly, monthly)
- Trade journal (auto-generated from agent reports)

---

## 8. Database Schema (Core Tables)

```sql
-- Portfolio state
CREATE TABLE portfolio (
    id SERIAL PRIMARY KEY,
    total_value DECIMAL(18,2),
    cash DECIMAL(18,2),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Positions
CREATE TABLE positions (
    id SERIAL PRIMARY KEY,
    asset VARCHAR(20),
    market_type VARCHAR(10), -- 'tradfi' or 'crypto'
    quantity DECIMAL(18,8),
    avg_entry_price DECIMAL(18,8),
    current_price DECIMAL(18,8),
    pnl DECIMAL(18,2),
    opened_at TIMESTAMPTZ,
    status VARCHAR(10) -- 'open', 'closed'
);

-- Trade log
CREATE TABLE trades (
    id SERIAL PRIMARY KEY,
    asset VARCHAR(20),
    action VARCHAR(10),
    quantity DECIMAL(18,8),
    price DECIMAL(18,8),
    order_type VARCHAR(20),
    status VARCHAR(20),
    agent_reasoning JSONB,
    risk_review JSONB,
    analyst_reports JSONB,
    debate_log JSONB,
    executed_at TIMESTAMPTZ
);

-- Agent decisions (full audit trail)
CREATE TABLE agent_decisions (
    id SERIAL PRIMARY KEY,
    session_id UUID,
    agent_role VARCHAR(50),
    asset VARCHAR(20),
    decision JSONB,
    model_used VARCHAR(50),
    tokens_used INTEGER,
    latency_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hard regulation violations
CREATE TABLE regulation_violations (
    id SERIAL PRIMARY KEY,
    rule_name VARCHAR(100),
    proposed_trade JSONB,
    violation_reason TEXT,
    blocked_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 9. Project Structure

```
trading-agents-platform/
├── frontend/                    # Next.js 14
│   ├── app/
│   │   ├── chat/               # Agent conversation UI
│   │   ├── dashboard/          # Risk & portfolio dashboard
│   │   ├── backtest/           # Agent testing environment
│   │   └── monitor/            # Trade monitor
│   ├── components/
│   │   ├── AgentCard.tsx        # Individual agent report display
│   │   ├── DebateView.tsx       # Bull vs Bear debate viewer
│   │   ├── RiskGauges.tsx       # Hard limit gauges
│   │   └── TradeJournal.tsx     # Auto-generated trade journal
│   └── lib/
│       └── ws.ts               # WebSocket client for live updates
│
├── backend/
│   ├── api/
│   │   ├── main.py             # FastAPI app
│   │   ├── routes/
│   │   │   ├── chat.py         # Chat endpoints
│   │   │   ├── trades.py       # Trade management
│   │   │   ├── backtest.py     # Backtesting API
│   │   │   └── portfolio.py    # Portfolio state
│   │   └── ws/
│   │       └── handler.py      # WebSocket for live updates
│   │
│   ├── agents/
│   │   ├── orchestrator.py     # LangGraph orchestrator
│   │   ├── state.py            # Shared agent state schema
│   │   ├── analysts/
│   │   │   ├── technical.py    # TradingView MCP integration
│   │   │   ├── sentiment.py    # Reddit/X sentiment
│   │   │   ├── news.py         # News analysis
│   │   │   └── fundamentals.py # Financials + on-chain
│   │   ├── researchers/
│   │   │   ├── bull.py
│   │   │   ├── bear.py
│   │   │   └── facilitator.py  # Debate management
│   │   ├── trader.py           # Trade decision agent
│   │   ├── risk/
│   │   │   ├── aggressive.py
│   │   │   ├── neutral.py
│   │   │   ├── conservative.py
│   │   │   └── hard_regulation.py  # CODE-BASED, NOT LLM
│   │   └── fund_manager.py
│   │
│   ├── data/
│   │   ├── tradingview.py      # TradingView MCP client
│   │   ├── crypto.py           # CoinGecko, Binance feeds
│   │   ├── sentiment.py        # Reddit, X scrapers
│   │   ├── prediction.py       # Polymarket, Kalshi
│   │   ├── news.py             # Finnhub, EODHD
│   │   ├── onchain.py          # Dune, Etherscan
│   │   └── cache.py            # Redis caching layer
│   │
│   ├── execution/
│   │   ├── router.py           # Routes to correct exchange
│   │   ├── ibkr.py             # Interactive Brokers
│   │   ├── binance.py          # Binance spot + futures
│   │   ├── dex.py              # DEX aggregator
│   │   └── paper.py            # Paper trading for testing
│   │
│   ├── backtest/
│   │   ├── engine.py           # Backtesting simulation
│   │   ├── baselines.py        # B&H, MACD, KDJ+RSI, SMA, ZMR
│   │   └── metrics.py          # CR, AR, SR, MDD calculations
│   │
│   └── db/
│       ├── models.py           # SQLAlchemy models
│       └── migrations/         # Alembic migrations
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 10. Development Phases

### Phase 1: Foundation (2-3 weeks)
- [ ] Project setup: FastAPI + Next.js + PostgreSQL + Redis
- [ ] Data layer: connect Yahoo Finance, CoinGecko, basic news API
- [ ] Paper trading execution engine
- [ ] Basic agent orchestrator with 2 analysts (technical + sentiment)
- [ ] Simple chat UI showing agent reports

### Phase 2: Full Agent System (2-3 weeks)
- [ ] All 4 analysts with proper structured output
- [ ] Bull/Bear debate with facilitator
- [ ] Trader agent with decision schema
- [ ] Risk management team (3 agents + hard regulation)
- [ ] Fund manager approval flow
- [ ] Full chat UI with debate viewer

### Phase 3: Data & Execution (2-3 weeks)
- [ ] TradingView MCP integration
- [ ] Crypto data feeds (Binance WebSocket, on-chain)
- [ ] Prediction market APIs (Polymarket, Kalshi)
- [ ] IBKR paper trading connection
- [ ] Binance testnet connection
- [ ] Risk dashboard with live gauges

### Phase 4: Testing & Polish (2 weeks)
- [ ] Backtesting engine with historical data
- [ ] Agent testing environment UI
- [ ] Performance comparison vs. baselines
- [ ] Trade journal auto-generation
- [ ] Hebrew RTL support throughout
- [ ] Error handling, logging, monitoring

### Phase 5: Live (1 week + ongoing)
- [ ] IBKR live connection (small capital)
- [ ] Binance live connection (small capital)
- [ ] Monitoring & alerting
- [ ] Continuous improvement based on results

---

## 11. Key Technical Decisions

1. **LangGraph over CrewAI/AutoGen** — better state management, explicit graph control, no "telephone effect"
2. **Structured JSON over free text** — agents communicate via typed schemas, debate is the only natural language interaction
3. **Hard regulation is CODE, not LLM** — the most important safety feature. No prompt injection or hallucination can bypass position limits
4. **Paper trading first** — everything runs in simulation before touching real money
5. **Separate TradFi and crypto execution** — different risk profiles, different APIs, unified portfolio view
6. **Every decision is logged** — full audit trail of every agent's reasoning, every risk check, every trade

---

## 12. Development Prompt

Use this prompt when starting development with Claude Code or any AI coding assistant:

```
You are building a multi-agent trading platform called TradingAgents.

## Context
This platform simulates a professional trading firm using LLM-powered agents.
It trades both traditional finance (stocks via IBKR) and crypto (via Binance).
The architecture follows the TradingAgents research paper from UCLA/MIT/Tauric Research.

## Architecture
- Backend: Python FastAPI + LangGraph for agent orchestration
- Frontend: Next.js 14 + React + TailwindCSS + shadcn/ui
- Database: PostgreSQL (trades, decisions) + TimescaleDB (market data) + Redis (state, cache)
- Agents: Claude API (Sonnet for analysts, Opus for decision-makers)

## Agent Pipeline (per trading signal)
1. Four analysts run IN PARALLEL: Technical (TradingView MCP), Sentiment (Reddit/X),
   News (Finnhub/EODHD), Fundamentals (SEC/on-chain)
2. Each analyst outputs a STRUCTURED JSON report (not free text)
3. Bull Researcher and Bear Researcher debate for n rounds (natural language debate)
4. Debate Facilitator picks winner with reasoning
5. Trader Agent decides BUY/SELL/HOLD with quantity, price, stop-loss, take-profit
6. Three Risk Agents (aggressive/neutral/conservative) review in parallel
7. Hard Regulation Engine (CODE, not LLM) validates against position limits,
   daily loss limits, drawdown limits — CANNOT BE OVERRIDDEN
8. Fund Manager Agent approves or rejects

## Critical Rules
- Hard regulation is Python code with fixed limits, NOT an LLM agent
- All agent communication uses typed JSON schemas
- Natural language is ONLY used for bull/bear debates and risk team discussions
- Every decision must be logged to PostgreSQL with full reasoning chain
- Paper trading mode must work identically to live mode
- The UI must support Hebrew RTL
- Start with paper trading ONLY — no live execution until Phase 5

## Data Sources
TradFi: TradingView MCP, Yahoo Finance, Finnhub, SEC EDGAR
Crypto: CoinGecko, Binance WebSocket, Dune Analytics, DeFiLlama
Sentiment: Reddit PRAW, X API, Fear & Greed Index
Predictions: Polymarket API, Kalshi API

## Current Task
[Describe what you're building right now]
```

---

## 13. Estimated Costs (Monthly)

| Item | Cost |
|------|------|
| Claude API (Sonnet — analysts, ~50 calls/day) | ~$30 |
| Claude API (Opus — decision makers, ~20 calls/day) | ~$60 |
| Market data APIs (Finnhub, CoinGecko pro) | ~$50 |
| Server (VPS for backend + DB) | ~$40 |
| TradingView (if paid tier needed) | ~$15 |
| **Total** | **~$195/mo** |

Note: costs scale with trading frequency. The above assumes 2-3 trading signals per day.

---

## 14. Open Source Building Blocks

### 14.1 TradingAgents (Tauric Research) — Agent Brain
- **Repo:** https://github.com/TauricResearch/TradingAgents
- **License:** Apache-2.0
- **Stars:** ~30K | **Language:** Python | **Version:** v0.2.0 (Feb 2026)
- **Role in our platform:** Core agent orchestration layer

**What we get for free:**
- Full LangGraph-based multi-agent pipeline (analysts → researchers → trader → risk → fund manager)
- Bull/Bear debate system with facilitator
- Multi-provider LLM support (Claude, GPT, Gemini, Grok, Ollama)
- Structured communication protocol between agents
- CLI with ticker/date/model selection
- Data integrations: Yahoo Finance, Finnhub, Reddit, EODHD, sentiment scoring

**What we need to build on top:**
- Crypto data sources and on-chain analysis (not in original)
- Hard regulation engine (code-based, not LLM — critical safety feature)
- Real execution layer (original is backtest-only, no live trading)
- Prediction market integration (Polymarket, Kalshi)
- UI layer (original is CLI-only)
- TradingView MCP integration for technical analysis

**Integration plan:**
1. Fork the repo
2. Keep the agent graph structure (LangGraph nodes + state)
3. Replace/extend data sources with our data layer
4. Add crypto analyst nodes alongside existing TradFi analysts
5. Wrap the trader output with our hard regulation engine before execution
6. Connect execution layer (Kraken CLI for crypto, IBKR for TradFi)

**Risks:**
- 158 open issues — active development but some instability
- Backtested only 3 months in the paper — Sharpe ratios likely inflated
- Heavy API costs (~11 LLM calls + 20 tool calls per trading signal)

---

### 14.2 Kraken CLI (krakenfx) — Crypto Execution Layer
- **Repo:** https://github.com/krakenfx/kraken-cli
- **License:** MIT
- **Stars:** ~2 | **Language:** Rust | **Version:** v0.1.0 (Mar 2026)
- **Role in our platform:** Crypto execution adapter (Kraken exchange)

**What we get for free:**
- 134 commands: spot trading, futures, funding, earn, subaccounts, WebSocket streaming
- Built-in MCP server — agents can call it directly via Model Context Protocol
- Structured JSON output with stable error envelopes (auth, rate_limit, validation, api, network)
- Paper trading with live prices (no API key needed) — perfect for testing
- Rate limiting built-in (Spot counter/decay + Futures token-bucket)
- 50 pre-built agent skills (DCA bot, grid trading, rebalance, TWAP, etc.)
- Dead man's switch (cancel-after) for safety
- Dangerous command protection (requires `acknowledged=true` by default)

**Key commands for our platform:**
```bash
# Paper trading (testing phase)
kraken paper init --balance 10000 -o json
kraken paper buy BTCUSD 0.01 -o json
kraken paper status -o json

# Live trading (production)
kraken order buy BTCUSD 0.001 --type limit --price 50000 -o json
kraken balance -o json
kraken ws ticker BTC/USD -o json  # live price stream

# Futures
kraken futures order buy PI_BTCUSD 1 --type limit --price 50000 -o json

# MCP server mode (for agent integration)
kraken mcp -s market,account,paper  # read-only + paper
kraken mcp -s all                   # full access, dangerous calls need confirmation
```

**Integration plan:**
1. Install kraken-cli binary on the backend server
2. Phase 1: Use MCP server mode with `market,paper` services only
3. Phase 2: Add `account` service for read-only portfolio monitoring
4. Phase 3: Add `trade` service with our hard regulation engine wrapping every order
5. The execution router calls kraken-cli for Kraken orders, IBKR API for stocks

**MCP configuration for our agents:**
```json
{
  "mcpServers": {
    "kraken": {
      "command": "kraken",
      "args": ["mcp", "-s", "market,account,paper"]
    }
  }
}
```

**Risks:**
- Very new (v0.1.0, March 2026) — expect breaking changes
- Kraken-only — still need separate adapters for Binance, Bybit, DEXes
- Must NEVER run with `--allow-dangerous` in production — always require confirmation

---

### 14.3 Combined Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Our Platform                        │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │  TradingAgents (fork)                         │   │
│  │  Agent orchestration + analysis + decision    │   │
│  └──────────────────┬───────────────────────────┘   │
│                     │                                │
│  ┌──────────────────▼───────────────────────────┐   │
│  │  Hard Regulation Engine (our code)            │   │
│  │  Position limits, loss limits, circuit breaks │   │
│  └───────┬──────────────────────────┬───────────┘   │
│          │                          │                │
│  ┌───────▼───────┐     ┌───────────▼───────────┐   │
│  │ Kraken CLI    │     │ IBKR API              │   │
│  │ (MCP server)  │     │ (ib_insync)           │   │
│  │ Crypto exec   │     │ TradFi exec           │   │
│  └───────────────┘     └───────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

**Key principle:** TradingAgents handles the *thinking*, Kraken CLI handles the *crypto doing*, IBKR handles the *TradFi doing*, and our hard regulation engine sits between thinking and doing — blocking any trade that violates risk rules regardless of what the agents decided.
