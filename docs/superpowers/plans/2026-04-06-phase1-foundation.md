# Phase 1 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a working end-to-end trading analysis platform: user enters a ticker, LLM agents analyze it, debate bull vs bear, decide BUY/SELL/HOLD, and paper-trade it — all streamed to a real-time chat UI.

**Architecture:** Fork TradingAgents (LangGraph multi-agent pipeline) as the brain. Wrap with FastAPI (WebSocket + REST) as the API gateway. Next.js 14 + shadcn/ui for the chat frontend. PostgreSQL for audit trail, Redis for session state. Paper trading engine executes decisions with live yfinance prices.

**Tech Stack:** Python 3.10+, FastAPI, LangGraph, SQLAlchemy (async), Alembic, Redis, Next.js 14, React, TailwindCSS, shadcn/ui, Gemini 3.1 Flash

**Spec:** `docs/superpowers/specs/2026-04-06-phase1-foundation-design.md`

---

## File Map

### Backend — New Files
| File | Responsibility |
|------|---------------|
| `backend/pyproject.toml` | Python project config + dependencies |
| `backend/api/__init__.py` | Package init |
| `backend/api/main.py` | FastAPI app, CORS, lifespan, route mounting |
| `backend/api/routes/__init__.py` | Package init |
| `backend/api/routes/chat.py` | `POST /api/analyze` — trigger analysis |
| `backend/api/routes/portfolio.py` | `GET /api/portfolio`, `GET /api/trades` |
| `backend/api/ws/__init__.py` | Package init |
| `backend/api/ws/handler.py` | WebSocket handler + ConnectionManager |
| `backend/execution/__init__.py` | Package init |
| `backend/execution/paper.py` | PaperTradingEngine |
| `backend/execution/router.py` | ExecutionRouter (paper only for now) |
| `backend/db/__init__.py` | Package init |
| `backend/db/database.py` | Async engine + session factory |
| `backend/db/models.py` | SQLAlchemy ORM models |
| `backend/alembic.ini` | Alembic config |
| `backend/alembic/env.py` | Alembic environment |
| `backend/tests/conftest.py` | Test fixtures (async DB, test client) |
| `backend/tests/test_models.py` | DB model tests |
| `backend/tests/test_paper.py` | Paper trading engine tests |
| `backend/tests/test_api.py` | API route tests |
| `backend/tests/test_ws.py` | WebSocket tests |
| `.env.example` | Environment variable template |

### Backend — Forked (via pip install)
| Package | Source |
|---------|--------|
| `tradingagents` | `pip install tradingagents` from PyPI (or git clone into backend/) |

### Frontend — New Files
| File | Responsibility |
|------|---------------|
| `frontend/package.json` | Dependencies |
| `frontend/app/layout.tsx` | Root layout with providers |
| `frontend/app/page.tsx` | Redirect to /chat |
| `frontend/app/chat/page.tsx` | Main chat page (assembles components) |
| `frontend/components/analysis-input.tsx` | Ticker + date + analyze button |
| `frontend/components/agent-card.tsx` | Agent report display card |
| `frontend/components/debate-view.tsx` | Bull vs bear side-by-side |
| `frontend/components/decision-banner.tsx` | Final BUY/SELL/HOLD banner |
| `frontend/components/connection-status.tsx` | WebSocket status dot |
| `frontend/lib/ws.ts` | WebSocket client + types + hooks |
| `frontend/lib/types.ts` | Shared TypeScript types |

### Root
| File | Responsibility |
|------|---------------|
| `.env.example` | All env vars |
| `.gitignore` | Python + Node ignores |

---

## Task 1: Project Scaffolding + Git Init

**Files:**
- Create: `.gitignore`, `.env.example`, `backend/pyproject.toml`, `backend/api/__init__.py`, `backend/api/routes/__init__.py`, `backend/api/ws/__init__.py`, `backend/execution/__init__.py`, `backend/db/__init__.py`, `backend/tests/__init__.py`

- [ ] **Step 1: Initialize git repo**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git init
```

- [ ] **Step 2: Create .gitignore**

Create `.gitignore`:
```
# Python
__pycache__/
*.py[cod]
*.egg-info/
dist/
build/
.venv/
venv/
*.egg

# Node
node_modules/
.next/
out/

# Environment
.env
.env.local

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Database
*.db

# Alembic
alembic/versions/*.pyc
```

- [ ] **Step 3: Create .env.example**

Create `.env.example`:
```env
# LLM
GOOGLE_API_KEY=your-gemini-key

# Database
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/agentflowtrade
DATABASE_URL_SYNC=postgresql://postgres:postgres@localhost:5432/agentflowtrade
REDIS_URL=redis://localhost:6379/0

# Reddit (optional, free tier)
REDDIT_CLIENT_ID=
REDDIT_CLIENT_SECRET=
REDDIT_USER_AGENT=agentflowtrade/0.1

# App
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
```

- [ ] **Step 4: Create backend/pyproject.toml**

Create `backend/pyproject.toml`:
```toml
[project]
name = "agentflowtrade-backend"
version = "0.1.0"
description = "AgentFlowTrade - Multi-agent trading platform backend"
requires-python = ">=3.10"
dependencies = [
    "fastapi>=0.115.0",
    "uvicorn[standard]>=0.30.0",
    "sqlalchemy[asyncio]>=2.0.0",
    "asyncpg>=0.30.0",
    "alembic>=1.14.0",
    "redis>=5.0.0",
    "python-dotenv>=1.0.0",
    "pydantic>=2.0.0",
    "yfinance>=0.2.40",
    "tradingagents>=0.2.0",
    "google-generativeai>=0.3.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0.0",
    "pytest-asyncio>=0.24.0",
    "httpx>=0.27.0",
    "aiosqlite>=0.20.0",
]

[build-system]
requires = ["setuptools>=75.0"]
build-backend = "setuptools.backends._legacy:_Backend"
```

- [ ] **Step 5: Create package __init__.py files**

Create these empty files:
- `backend/api/__init__.py`
- `backend/api/routes/__init__.py`
- `backend/api/ws/__init__.py`
- `backend/execution/__init__.py`
- `backend/db/__init__.py`
- `backend/tests/__init__.py`

- [ ] **Step 6: Create Python virtual environment and install deps**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

- [ ] **Step 7: Commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add .gitignore .env.example backend/pyproject.toml backend/api/__init__.py backend/api/routes/__init__.py backend/api/ws/__init__.py backend/execution/__init__.py backend/db/__init__.py backend/tests/__init__.py
git commit -m "chore: scaffold backend project structure with dependencies"
```

---

## Task 2: Database Layer — Models + Migrations

**Files:**
- Create: `backend/db/database.py`, `backend/db/models.py`, `backend/alembic.ini`, `backend/alembic/env.py`
- Test: `backend/tests/test_models.py`

- [ ] **Step 1: Write failing test for database models**

Create `backend/tests/conftest.py`:
```python
import asyncio
import pytest
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from backend.db.models import Base


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def engine():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    await engine.dispose()


@pytest.fixture
async def db_session(engine):
    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with session_factory() as session:
        yield session
        await session.rollback()
```

Create `backend/tests/test_models.py`:
```python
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
source backend/.venv/bin/activate
python -m pytest backend/tests/test_models.py -v
```
Expected: FAIL — `ModuleNotFoundError: No module named 'backend.db.models'`

- [ ] **Step 3: Implement database.py**

Create `backend/db/database.py`:
```python
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase
import os

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/agentflowtrade"
)

engine = create_async_engine(DATABASE_URL, echo=False)
async_session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


async def get_db() -> AsyncSession:
    async with async_session_factory() as session:
        yield session
```

- [ ] **Step 4: Implement models.py**

Create `backend/db/models.py`:
```python
import uuid
from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import String, Numeric, Integer, Text, DateTime, func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID, JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Portfolio(Base):
    __tablename__ = "portfolio"

    id: Mapped[int] = mapped_column(primary_key=True)
    total_value: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    cash: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Position(Base):
    __tablename__ = "positions"

    id: Mapped[int] = mapped_column(primary_key=True)
    asset: Mapped[str] = mapped_column(String(20))
    market_type: Mapped[str] = mapped_column(String(10), default="tradfi")
    quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8))
    avg_entry_price: Mapped[Decimal] = mapped_column(Numeric(18, 8))
    current_price: Mapped[Decimal] = mapped_column(Numeric(18, 8), nullable=True)
    pnl: Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=True)
    opened_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    status: Mapped[str] = mapped_column(String(10), default="open")


class Trade(Base):
    __tablename__ = "trades"

    id: Mapped[int] = mapped_column(primary_key=True)
    asset: Mapped[str] = mapped_column(String(20))
    action: Mapped[str] = mapped_column(String(10))
    quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8))
    price: Mapped[Decimal] = mapped_column(Numeric(18, 8))
    order_type: Mapped[str] = mapped_column(String(20), default="market")
    status: Mapped[str] = mapped_column(String(20), default="pending")
    agent_reasoning: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    risk_review: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    analyst_reports: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    debate_log: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    executed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class AgentDecision(Base):
    __tablename__ = "agent_decisions"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[uuid.UUID] = mapped_column(PG_UUID(as_uuid=True))
    agent_role: Mapped[str] = mapped_column(String(50))
    asset: Mapped[str] = mapped_column(String(20))
    decision: Mapped[dict] = mapped_column(JSONB)
    model_used: Mapped[str] = mapped_column(String(50))
    tokens_used: Mapped[int] = mapped_column(Integer, nullable=True)
    latency_ms: Mapped[int] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
python -m pytest backend/tests/test_models.py -v
```
Expected: 4 passed

- [ ] **Step 6: Set up Alembic**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/backend
alembic init alembic
```

Edit `backend/alembic.ini` — change the `sqlalchemy.url` line to:
```ini
sqlalchemy.url = postgresql://postgres:postgres@localhost:5432/agentflowtrade
```

Edit `backend/alembic/env.py` — replace the `target_metadata = None` line and add imports:
```python
from backend.db.models import Base
target_metadata = Base.metadata
```

- [ ] **Step 7: Create initial migration**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/backend
alembic revision --autogenerate -m "initial schema: portfolio, positions, trades, agent_decisions"
```

- [ ] **Step 8: Apply migration to local PostgreSQL**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/backend
# First create the database if it doesn't exist
psql -U postgres -c "CREATE DATABASE agentflowtrade;" 2>/dev/null || true
alembic upgrade head
```

- [ ] **Step 9: Commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add backend/db/ backend/alembic.ini backend/alembic/ backend/tests/
git commit -m "feat: add database models and Alembic migrations for portfolio, positions, trades, agent_decisions"
```

---

## Task 3: Paper Trading Engine

**Files:**
- Create: `backend/execution/paper.py`, `backend/execution/router.py`
- Test: `backend/tests/test_paper.py`

- [ ] **Step 1: Write failing tests for paper trading**

Create `backend/tests/test_paper.py`:
```python
import pytest
from decimal import Decimal
from unittest.mock import patch, AsyncMock
from backend.execution.paper import PaperTradingEngine
from backend.db.models import Portfolio, Position, Trade


@pytest.fixture
async def paper_engine(db_session):
    engine = PaperTradingEngine(db_session, initial_cash=Decimal("100000.00"))
    await engine.initialize()
    return engine


@pytest.mark.asyncio
async def test_initialize_creates_portfolio(paper_engine, db_session):
    from sqlalchemy import select
    result = await db_session.execute(select(Portfolio))
    portfolio = result.scalar_one()
    assert portfolio.cash == Decimal("100000.00")
    assert portfolio.total_value == Decimal("100000.00")


@pytest.mark.asyncio
@patch("backend.execution.paper.get_current_price", return_value=Decimal("150.00"))
async def test_execute_buy(mock_price, paper_engine, db_session):
    result = await paper_engine.execute({
        "action": "BUY",
        "asset": "AAPL",
        "quantity": 10,
    })
    assert result["status"] == "filled"
    assert result["fill_price"] == Decimal("150.00")

    from sqlalchemy import select
    portfolio = (await db_session.execute(select(Portfolio))).scalar_one()
    assert portfolio.cash == Decimal("98500.00")  # 100000 - (10 * 150)

    position = (await db_session.execute(select(Position))).scalar_one()
    assert position.asset == "AAPL"
    assert position.quantity == Decimal("10")
    assert position.avg_entry_price == Decimal("150.00")


@pytest.mark.asyncio
@patch("backend.execution.paper.get_current_price", return_value=Decimal("160.00"))
async def test_execute_sell(mock_price, paper_engine, db_session):
    # First buy some shares
    with patch("backend.execution.paper.get_current_price", return_value=Decimal("150.00")):
        await paper_engine.execute({"action": "BUY", "asset": "AAPL", "quantity": 10})

    # Now sell
    result = await paper_engine.execute({
        "action": "SELL",
        "asset": "AAPL",
        "quantity": 5,
    })
    assert result["status"] == "filled"

    from sqlalchemy import select
    position = (await db_session.execute(
        select(Position).where(Position.asset == "AAPL")
    )).scalar_one()
    assert position.quantity == Decimal("5")

    portfolio = (await db_session.execute(select(Portfolio))).scalar_one()
    # Started with 100000, bought 10@150 (-1500), sold 5@160 (+800)
    assert portfolio.cash == Decimal("99300.00")


@pytest.mark.asyncio
async def test_execute_buy_insufficient_cash(paper_engine):
    result = await paper_engine.execute({
        "action": "BUY",
        "asset": "BRK.A",
        "quantity": 1000,
    })
    assert result["status"] == "rejected"
    assert "insufficient cash" in result["reason"].lower()


@pytest.mark.asyncio
async def test_execute_sell_no_position(paper_engine):
    result = await paper_engine.execute({
        "action": "SELL",
        "asset": "AAPL",
        "quantity": 10,
    })
    assert result["status"] == "rejected"
    assert "no position" in result["reason"].lower()


@pytest.mark.asyncio
@patch("backend.execution.paper.get_current_price", return_value=Decimal("150.00"))
async def test_get_portfolio(mock_price, paper_engine):
    with patch("backend.execution.paper.get_current_price", return_value=Decimal("150.00")):
        await paper_engine.execute({"action": "BUY", "asset": "AAPL", "quantity": 10})

    portfolio = await paper_engine.get_portfolio()
    assert portfolio["cash"] == Decimal("98500.00")
    assert len(portfolio["positions"]) == 1
    assert portfolio["positions"][0]["asset"] == "AAPL"
    assert portfolio["total_value"] == Decimal("100000.00")  # 98500 + 10*150
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
python -m pytest backend/tests/test_paper.py -v
```
Expected: FAIL — `ModuleNotFoundError: No module named 'backend.execution.paper'`

- [ ] **Step 3: Implement paper.py**

Create `backend/execution/paper.py`:
```python
from decimal import Decimal
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.models import Portfolio, Position, Trade
import yfinance as yf


def get_current_price(ticker: str) -> Decimal:
    stock = yf.Ticker(ticker)
    hist = stock.history(period="1d")
    if hist.empty:
        raise ValueError(f"No price data for {ticker}")
    return Decimal(str(round(hist["Close"].iloc[-1], 2)))


class PaperTradingEngine:
    def __init__(self, db: AsyncSession, initial_cash: Decimal = Decimal("100000.00")):
        self.db = db
        self.initial_cash = initial_cash

    async def initialize(self) -> None:
        result = await self.db.execute(select(Portfolio))
        if result.scalar_one_or_none() is None:
            portfolio = Portfolio(total_value=self.initial_cash, cash=self.initial_cash)
            self.db.add(portfolio)
            await self.db.flush()

    async def execute(self, trade_proposal: dict) -> dict:
        action = trade_proposal["action"].upper()
        asset = trade_proposal["asset"]
        quantity = Decimal(str(trade_proposal["quantity"]))

        try:
            price = get_current_price(asset)
        except ValueError as e:
            return {"status": "rejected", "reason": str(e)}

        portfolio = (await self.db.execute(select(Portfolio))).scalar_one()

        if action == "BUY":
            cost = price * quantity
            if cost > portfolio.cash:
                return {"status": "rejected", "reason": "Insufficient cash"}

            portfolio.cash -= cost

            # Check for existing position
            result = await self.db.execute(
                select(Position).where(Position.asset == asset, Position.status == "open")
            )
            position = result.scalar_one_or_none()

            if position:
                total_cost = position.avg_entry_price * position.quantity + cost
                position.quantity += quantity
                position.avg_entry_price = total_cost / position.quantity
                position.current_price = price
            else:
                position = Position(
                    asset=asset,
                    market_type="tradfi",
                    quantity=quantity,
                    avg_entry_price=price,
                    current_price=price,
                    pnl=Decimal("0.00"),
                    status="open",
                )
                self.db.add(position)

        elif action == "SELL":
            result = await self.db.execute(
                select(Position).where(Position.asset == asset, Position.status == "open")
            )
            position = result.scalar_one_or_none()

            if not position or position.quantity < quantity:
                return {"status": "rejected", "reason": "No position or insufficient shares"}

            proceeds = price * quantity
            portfolio.cash += proceeds
            position.quantity -= quantity
            position.current_price = price

            if position.quantity == 0:
                position.status = "closed"
        else:
            return {"status": "rejected", "reason": f"Unknown action: {action}"}

        # Update portfolio total value
        portfolio.total_value = await self._calculate_total_value(portfolio.cash)

        # Log trade
        trade = Trade(
            asset=asset,
            action=action,
            quantity=quantity,
            price=price,
            order_type=trade_proposal.get("order_type", "market"),
            status="filled",
            agent_reasoning=trade_proposal.get("reasoning"),
        )
        self.db.add(trade)
        await self.db.flush()

        return {
            "status": "filled",
            "fill_price": price,
            "quantity": quantity,
            "action": action,
            "asset": asset,
            "trade_id": trade.id,
        }

    async def _calculate_total_value(self, cash: Decimal) -> Decimal:
        result = await self.db.execute(
            select(Position).where(Position.status == "open")
        )
        positions = result.scalars().all()
        positions_value = sum(
            p.current_price * p.quantity for p in positions if p.current_price
        )
        return cash + positions_value

    async def get_portfolio(self) -> dict:
        portfolio = (await self.db.execute(select(Portfolio))).scalar_one()

        result = await self.db.execute(
            select(Position).where(Position.status == "open")
        )
        positions = result.scalars().all()

        # Mark to market
        for p in positions:
            try:
                p.current_price = get_current_price(p.asset)
                p.pnl = (p.current_price - p.avg_entry_price) * p.quantity
            except ValueError:
                pass

        portfolio.total_value = await self._calculate_total_value(portfolio.cash)
        await self.db.flush()

        return {
            "cash": portfolio.cash,
            "total_value": portfolio.total_value,
            "positions": [
                {
                    "asset": p.asset,
                    "quantity": p.quantity,
                    "avg_entry_price": p.avg_entry_price,
                    "current_price": p.current_price,
                    "pnl": p.pnl,
                    "status": p.status,
                }
                for p in positions
            ],
        }
```

- [ ] **Step 4: Implement router.py**

Create `backend/execution/router.py`:
```python
from sqlalchemy.ext.asyncio import AsyncSession
from backend.execution.paper import PaperTradingEngine


class ExecutionRouter:
    def __init__(self, db: AsyncSession):
        self.paper = PaperTradingEngine(db)

    async def initialize(self):
        await self.paper.initialize()

    async def execute(self, trade_proposal: dict) -> dict:
        return await self.paper.execute(trade_proposal)

    async def get_portfolio(self) -> dict:
        return await self.paper.get_portfolio()
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
python -m pytest backend/tests/test_paper.py -v
```
Expected: 6 passed

- [ ] **Step 6: Commit**

```bash
git add backend/execution/ backend/tests/test_paper.py
git commit -m "feat: add paper trading engine with position tracking and portfolio management"
```

---

## Task 4: WebSocket Connection Manager

**Files:**
- Create: `backend/api/ws/handler.py`
- Test: `backend/tests/test_ws.py`

- [ ] **Step 1: Write failing test for ConnectionManager**

Create `backend/tests/test_ws.py`:
```python
import pytest
from unittest.mock import AsyncMock, MagicMock
from backend.api.ws.handler import ConnectionManager


@pytest.mark.asyncio
async def test_connect_adds_websocket():
    manager = ConnectionManager()
    ws = AsyncMock()
    await manager.connect(ws, session_id="session-1")
    assert "session-1" in manager.active_connections
    ws.accept.assert_awaited_once()


@pytest.mark.asyncio
async def test_disconnect_removes_websocket():
    manager = ConnectionManager()
    ws = AsyncMock()
    await manager.connect(ws, session_id="session-1")
    manager.disconnect(ws, session_id="session-1")
    assert "session-1" not in manager.active_connections


@pytest.mark.asyncio
async def test_send_to_session():
    manager = ConnectionManager()
    ws = AsyncMock()
    await manager.connect(ws, session_id="session-1")
    await manager.send_to_session("session-1", {"event": "test", "data": "hello"})
    ws.send_json.assert_awaited_once_with({"event": "test", "data": "hello"})


@pytest.mark.asyncio
async def test_send_to_nonexistent_session():
    manager = ConnectionManager()
    # Should not raise
    await manager.send_to_session("nonexistent", {"event": "test"})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
python -m pytest backend/tests/test_ws.py -v
```
Expected: FAIL — `ModuleNotFoundError`

- [ ] **Step 3: Implement ConnectionManager**

Create `backend/api/ws/handler.py`:
```python
from fastapi import WebSocket
from typing import Dict, List
import json


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = []
        self.active_connections[session_id].append(websocket)

    def disconnect(self, websocket: WebSocket, session_id: str):
        if session_id in self.active_connections:
            self.active_connections[session_id].remove(websocket)
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]

    async def send_to_session(self, session_id: str, data: dict):
        if session_id not in self.active_connections:
            return
        for ws in self.active_connections[session_id]:
            try:
                await ws.send_json(data)
            except Exception:
                pass
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
python -m pytest backend/tests/test_ws.py -v
```
Expected: 4 passed

- [ ] **Step 5: Commit**

```bash
git add backend/api/ws/handler.py backend/tests/test_ws.py
git commit -m "feat: add WebSocket ConnectionManager with session-based routing"
```

---

## Task 5: FastAPI Application + Routes

**Files:**
- Create: `backend/api/main.py`, `backend/api/routes/chat.py`, `backend/api/routes/portfolio.py`
- Test: `backend/tests/test_api.py`

- [ ] **Step 1: Write failing tests for API routes**

Create `backend/tests/test_api.py`:
```python
import pytest
from httpx import AsyncClient, ASGITransport
from unittest.mock import patch, AsyncMock, MagicMock
from backend.api.main import app


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest.mark.asyncio
async def test_health_check(client):
    response = await client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.asyncio
async def test_analyze_returns_session_id(client):
    response = await client.post("/api/analyze", json={"ticker": "AAPL"})
    assert response.status_code == 200
    data = response.json()
    assert "session_id" in data
    assert data["status"] == "started"


@pytest.mark.asyncio
async def test_analyze_invalid_ticker(client):
    response = await client.post("/api/analyze", json={})
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_portfolio_endpoint(client):
    response = await client.get("/api/portfolio")
    assert response.status_code == 200
    data = response.json()
    assert "cash" in data
    assert "positions" in data
    assert "total_value" in data


@pytest.mark.asyncio
async def test_trades_endpoint(client):
    response = await client.get("/api/trades")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
python -m pytest backend/tests/test_api.py -v
```
Expected: FAIL — `ModuleNotFoundError`

- [ ] **Step 3: Implement chat.py route**

Create `backend/api/routes/chat.py`:
```python
import uuid
import asyncio
from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class AnalyzeRequest(BaseModel):
    ticker: str
    date: Optional[str] = None


class AnalyzeResponse(BaseModel):
    session_id: str
    status: str


async def run_analysis(session_id: str, ticker: str, date: Optional[str]):
    """Run the TradingAgents pipeline in the background.
    This will be connected to the real pipeline in Task 6."""
    from backend.api.main import ws_manager

    try:
        await ws_manager.send_to_session(session_id, {
            "event": "analysis_started",
            "ticker": ticker,
            "date": date,
        })

        # Placeholder: will be replaced with TradingAgentsGraph.propagate()
        await asyncio.sleep(0.1)

        await ws_manager.send_to_session(session_id, {
            "event": "analysis_complete",
            "ticker": ticker,
        })
    except Exception as e:
        await ws_manager.send_to_session(session_id, {
            "event": "error",
            "message": str(e),
        })


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest, background_tasks: BackgroundTasks):
    session_id = str(uuid.uuid4())
    background_tasks.add_task(run_analysis, session_id, request.ticker, request.date)
    return AnalyzeResponse(session_id=session_id, status="started")
```

- [ ] **Step 4: Implement portfolio.py route**

Create `backend/api/routes/portfolio.py`:
```python
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.db.database import get_db
from backend.db.models import Portfolio, Position, Trade
from decimal import Decimal

router = APIRouter()


def decimal_to_float(obj):
    if isinstance(obj, Decimal):
        return float(obj)
    return obj


@router.get("/portfolio")
async def get_portfolio(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Portfolio))
    portfolio = result.scalar_one_or_none()

    if not portfolio:
        return {"cash": 100000.0, "total_value": 100000.0, "positions": []}

    pos_result = await db.execute(
        select(Position).where(Position.status == "open")
    )
    positions = pos_result.scalars().all()

    return {
        "cash": float(portfolio.cash),
        "total_value": float(portfolio.total_value),
        "positions": [
            {
                "asset": p.asset,
                "quantity": float(p.quantity),
                "avg_entry_price": float(p.avg_entry_price),
                "current_price": float(p.current_price) if p.current_price else None,
                "pnl": float(p.pnl) if p.pnl else None,
                "status": p.status,
            }
            for p in positions
        ],
    }


@router.get("/trades")
async def get_trades(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trade).order_by(Trade.executed_at.desc()).limit(50))
    trades = result.scalars().all()
    return [
        {
            "id": t.id,
            "asset": t.asset,
            "action": t.action,
            "quantity": float(t.quantity),
            "price": float(t.price),
            "status": t.status,
            "agent_reasoning": t.agent_reasoning,
            "executed_at": t.executed_at.isoformat() if t.executed_at else None,
        }
        for t in trades
    ]
```

- [ ] **Step 5: Implement main.py**

Create `backend/api/main.py`:
```python
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from backend.api.ws.handler import ConnectionManager
from backend.api.routes import chat, portfolio

ws_manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    yield
    # Shutdown


app = FastAPI(title="AgentFlowTrade", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api")
app.include_router(portfolio.router, prefix="/api")


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, session: str = "default"):
    await ws_manager.connect(websocket, session_id=session)
    try:
        while True:
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, session_id=session)
```

- [ ] **Step 6: Run tests to verify they pass**

```bash
python -m pytest backend/tests/test_api.py -v
```
Expected: 5 passed

- [ ] **Step 7: Manual smoke test — run the server**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
source backend/.venv/bin/activate
uvicorn backend.api.main:app --reload --port 8000
```

In another terminal:
```bash
curl http://localhost:8000/api/health
# Expected: {"status":"ok"}
curl -X POST http://localhost:8000/api/analyze -H "Content-Type: application/json" -d '{"ticker":"AAPL"}'
# Expected: {"session_id":"<uuid>","status":"started"}
```

- [ ] **Step 8: Commit**

```bash
git add backend/api/main.py backend/api/routes/ backend/tests/test_api.py
git commit -m "feat: add FastAPI gateway with analyze, portfolio, trades endpoints and WebSocket"
```

---

## Task 6: TradingAgents Integration + WebSocket Events

**Files:**
- Create: `backend/agent_bridge.py`
- Modify: `backend/api/routes/chat.py`

This task connects the forked TradingAgents pipeline to our FastAPI backend, wiring LangGraph node callbacks to WebSocket events.

- [ ] **Step 1: Write the agent bridge module**

Create `backend/agent_bridge.py`:
```python
"""
Bridge between TradingAgents LangGraph pipeline and our WebSocket event system.
Wraps TradingAgentsGraph.propagate() with callbacks that emit events at each stage.
"""
import asyncio
import time
import uuid
from typing import Callable, Awaitable, Optional
from tradingagents.graph.trading_graph import TradingAgentsGraph
from tradingagents.default_config import DEFAULT_CONFIG


def get_agent_config() -> dict:
    config = DEFAULT_CONFIG.copy()
    config["llm_provider"] = "google"
    config["deep_think_llm"] = "gemini-3.1-flash"
    config["quick_think_llm"] = "gemini-3.1-flash"
    config["max_debate_rounds"] = 2
    config["online_tools"] = True
    return config


EventCallback = Callable[[dict], Awaitable[None]]


async def run_pipeline(
    ticker: str,
    date: Optional[str],
    on_event: EventCallback,
) -> dict:
    """
    Run the TradingAgents pipeline for a ticker and emit events via callback.

    Args:
        ticker: Stock ticker symbol (e.g., "NVDA")
        date: Analysis date string (e.g., "2025-06-03") or None for today
        on_event: Async callback that receives event dicts to send via WebSocket

    Returns:
        The final decision dict from the pipeline
    """
    config = get_agent_config()
    ta = TradingAgentsGraph(debug=True, config=config)

    await on_event({
        "event": "pipeline_started",
        "ticker": ticker,
        "date": date,
    })

    # Run the synchronous propagate() in a thread pool to not block the event loop
    loop = asyncio.get_event_loop()
    start_time = time.time()

    try:
        state, decision = await loop.run_in_executor(
            None,
            lambda: ta.propagate(ticker, date or "")
        )
    except Exception as e:
        await on_event({"event": "error", "message": str(e)})
        raise

    elapsed_ms = int((time.time() - start_time) * 1000)

    # Extract and emit events from the state
    # TradingAgents stores analyst reports, debate logs, etc. in the graph state
    if hasattr(state, "get") or isinstance(state, dict):
        state_dict = state if isinstance(state, dict) else dict(state)

        # Emit analyst reports if available
        for analyst_key in ["market_report", "sentiment_report", "news_report", "fundamentals_report"]:
            if analyst_key in state_dict and state_dict[analyst_key]:
                agent_name = analyst_key.replace("_report", "")
                await on_event({
                    "event": "analyst_complete",
                    "agent": agent_name,
                    "report": state_dict[analyst_key],
                })

        # Emit debate info if available
        if "bull_report" in state_dict:
            await on_event({
                "event": "debate_round",
                "round": 1,
                "bull": state_dict.get("bull_report", ""),
                "bear": state_dict.get("bear_report", ""),
            })

        if "debate_result" in state_dict:
            await on_event({
                "event": "debate_winner",
                "winner": state_dict.get("debate_winner", "unknown"),
                "reasoning": state_dict.get("debate_result", ""),
            })

        # Emit risk review if available
        if "risk_report" in state_dict:
            await on_event({
                "event": "risk_review",
                "report": state_dict.get("risk_report", ""),
            })

    # Emit the final decision
    await on_event({
        "event": "final_decision",
        "decision": decision,
        "elapsed_ms": elapsed_ms,
    })

    return decision
```

- [ ] **Step 2: Update chat.py to use agent bridge**

Replace the `run_analysis` function in `backend/api/routes/chat.py`:
```python
import uuid
import asyncio
from fastapi import APIRouter, BackgroundTasks
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


class AnalyzeRequest(BaseModel):
    ticker: str
    date: Optional[str] = None


class AnalyzeResponse(BaseModel):
    session_id: str
    status: str


async def run_analysis(session_id: str, ticker: str, date: Optional[str]):
    """Run the TradingAgents pipeline and stream events via WebSocket."""
    from backend.api.main import ws_manager
    from backend.agent_bridge import run_pipeline

    async def on_event(event: dict):
        await ws_manager.send_to_session(session_id, event)

    try:
        decision = await run_pipeline(ticker, date, on_event)
    except Exception as e:
        await ws_manager.send_to_session(session_id, {
            "event": "error",
            "message": f"Pipeline failed: {str(e)}",
        })


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest, background_tasks: BackgroundTasks):
    session_id = str(uuid.uuid4())
    background_tasks.add_task(run_analysis, session_id, request.ticker, request.date)
    return AnalyzeResponse(session_id=session_id, status="started")
```

- [ ] **Step 3: Test the pipeline manually**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
source backend/.venv/bin/activate
# Quick test that the bridge module imports correctly
python -c "from backend.agent_bridge import get_agent_config; print(get_agent_config()['llm_provider'])"
# Expected: google
```

- [ ] **Step 4: Commit**

```bash
git add backend/agent_bridge.py backend/api/routes/chat.py
git commit -m "feat: integrate TradingAgents pipeline with WebSocket event streaming"
```

---

## Task 7: Frontend — Next.js Scaffold + shadcn/ui Setup

**Files:**
- Create: `frontend/` (entire Next.js project)

- [ ] **Step 1: Create Next.js project**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
npx create-next-app@14 frontend --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --no-git
```

- [ ] **Step 2: Install shadcn/ui**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/frontend
npx shadcn@latest init -d
```

- [ ] **Step 3: Add required shadcn components**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/frontend
npx shadcn@latest add card badge button input separator collapsible
```

- [ ] **Step 4: Commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add frontend/
git commit -m "chore: scaffold Next.js 14 frontend with shadcn/ui components"
```

---

## Task 8: Frontend — TypeScript Types + WebSocket Client

**Files:**
- Create: `frontend/lib/types.ts`, `frontend/lib/ws.ts`

- [ ] **Step 1: Create shared types**

Create `frontend/lib/types.ts`:
```typescript
export interface AnalystReport {
  agent: string;
  signal?: string;
  confidence?: number;
  summary?: string;
  key_indicators?: Record<string, unknown>;
  risks?: string[];
}

export type AgentEvent =
  | { event: "pipeline_started"; ticker: string; date: string | null }
  | { event: "analyst_complete"; agent: string; report: string | AnalystReport }
  | { event: "debate_round"; round: number; bull: string; bear: string }
  | { event: "debate_winner"; winner: string; reasoning: string }
  | { event: "risk_review"; report: string }
  | {
      event: "final_decision";
      decision: string;
      elapsed_ms: number;
    }
  | { event: "error"; message: string };

export type AgentRole =
  | "market"
  | "sentiment"
  | "news"
  | "fundamentals"
  | "bull_researcher"
  | "bear_researcher"
  | "trader"
  | "risk"
  | "fund_manager";

export const ROLE_COLORS: Record<string, string> = {
  market: "bg-blue-100 text-blue-800",
  sentiment: "bg-blue-100 text-blue-800",
  news: "bg-blue-100 text-blue-800",
  fundamentals: "bg-blue-100 text-blue-800",
  bull_researcher: "bg-green-100 text-green-800",
  bear_researcher: "bg-red-100 text-red-800",
  trader: "bg-emerald-100 text-emerald-800",
  risk: "bg-orange-100 text-orange-800",
  fund_manager: "bg-amber-100 text-amber-800",
};

export interface PortfolioData {
  cash: number;
  total_value: number;
  positions: {
    asset: string;
    quantity: number;
    avg_entry_price: number;
    current_price: number | null;
    pnl: number | null;
    status: string;
  }[];
}

export interface AnalysisState {
  sessionId: string | null;
  isRunning: boolean;
  events: AgentEvent[];
  error: string | null;
}
```

- [ ] **Step 2: Create WebSocket hook**

Create `frontend/lib/ws.ts`:
```typescript
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentEvent } from "./types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws";

type ConnectionStatus = "connected" | "disconnected" | "reconnecting";

export function useAgentWebSocket(sessionId: string | null) {
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (!sessionId) return;

    const ws = new WebSocket(`${WS_URL}?session=${sessionId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("connected");
    };

    ws.onmessage = (event) => {
      try {
        const data: AgentEvent = JSON.parse(event.data);
        setEvents((prev) => [...prev, data]);
      } catch {
        // Ignore malformed messages
      }
    };

    ws.onclose = () => {
      setStatus("disconnected");
      // Auto-reconnect after 3 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        setStatus("reconnecting");
        connect();
      }, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [sessionId]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      wsRef.current?.close();
    };
  }, [connect]);

  const clearEvents = useCallback(() => setEvents([]), []);

  return { events, status, clearEvents };
}

export async function startAnalysis(
  ticker: string,
  date?: string
): Promise<{ session_id: string; status: string }> {
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const response = await fetch(`${API_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticker, date: date || null }),
  });
  if (!response.ok) {
    throw new Error(`Analysis request failed: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchPortfolio() {
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const response = await fetch(`${API_URL}/api/portfolio`);
  if (!response.ok) throw new Error("Failed to fetch portfolio");
  return response.json();
}
```

- [ ] **Step 3: Commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add frontend/lib/
git commit -m "feat: add TypeScript types and WebSocket client hook for agent events"
```

---

## Task 9: Frontend — UI Components

**Files:**
- Create: `frontend/components/analysis-input.tsx`, `frontend/components/agent-card.tsx`, `frontend/components/debate-view.tsx`, `frontend/components/decision-banner.tsx`, `frontend/components/connection-status.tsx`

- [ ] **Step 1: Create AnalysisInput component**

Create `frontend/components/analysis-input.tsx`:
```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AnalysisInputProps {
  onAnalyze: (ticker: string, date?: string) => void;
  isRunning: boolean;
}

export function AnalysisInput({ onAnalyze, isRunning }: AnalysisInputProps) {
  const [ticker, setTicker] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticker.trim()) return;
    onAnalyze(ticker.trim().toUpperCase(), date || undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4">
      <div>
        <label className="text-sm font-medium text-gray-700">Ticker</label>
        <Input
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          placeholder="e.g. NVDA"
          className="mt-1"
          disabled={isRunning}
        />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">
          Date (optional)
        </label>
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1"
          disabled={isRunning}
        />
      </div>
      <Button type="submit" className="w-full" disabled={isRunning || !ticker.trim()}>
        {isRunning ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Analyzing...
          </span>
        ) : (
          "Analyze"
        )}
      </Button>
    </form>
  );
}
```

- [ ] **Step 2: Create AgentCard component**

Create `frontend/components/agent-card.tsx`:
```tsx
"use client";

import { useState } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ROLE_COLORS } from "@/lib/types";

interface AgentCardProps {
  agent: string;
  report: string | Record<string, unknown>;
}

export function AgentCard({ agent, report }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const colorClass = ROLE_COLORS[agent] || "bg-gray-100 text-gray-800";

  const reportStr =
    typeof report === "string" ? report : JSON.stringify(report, null, 2);

  const summary =
    typeof report === "string"
      ? report.slice(0, 150) + (report.length > 150 ? "..." : "")
      : `${agent} analysis complete`;

  return (
    <Card
      className="cursor-pointer transition-all hover:shadow-md"
      onClick={() => setExpanded(!expanded)}
    >
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Badge className={colorClass}>{agent.replace("_", " ")}</Badge>
        {!expanded && (
          <span className="text-sm text-gray-600 truncate">{summary}</span>
        )}
      </CardHeader>
      {expanded && (
        <CardContent>
          <pre className="text-xs bg-gray-50 p-3 rounded-lg overflow-auto max-h-96 whitespace-pre-wrap">
            {reportStr}
          </pre>
        </CardContent>
      )}
    </Card>
  );
}
```

- [ ] **Step 3: Create DebateView component**

Create `frontend/components/debate-view.tsx`:
```tsx
"use client";

import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DebateViewProps {
  rounds: { round: number; bull: string; bear: string }[];
  winner?: string;
  reasoning?: string;
}

export function DebateView({ rounds, winner, reasoning }: DebateViewProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Badge className="bg-purple-100 text-purple-800">Debate</Badge>
          {winner && (
            <span className="text-sm font-medium">
              Winner:{" "}
              <span
                className={
                  winner === "bull" ? "text-green-600" : "text-red-600"
                }
              >
                {winner.charAt(0).toUpperCase() + winner.slice(1)}
              </span>
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {rounds.map((round) => (
          <div key={round.round} className="grid grid-cols-2 gap-4">
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-xs font-semibold text-green-700 mb-1">
                Bull — Round {round.round}
              </div>
              <p className="text-sm whitespace-pre-wrap">{round.bull}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <div className="text-xs font-semibold text-red-700 mb-1">
                Bear — Round {round.round}
              </div>
              <p className="text-sm whitespace-pre-wrap">{round.bear}</p>
            </div>
          </div>
        ))}
        {reasoning && (
          <div className="bg-purple-50 p-3 rounded-lg">
            <div className="text-xs font-semibold text-purple-700 mb-1">
              Facilitator Reasoning
            </div>
            <p className="text-sm whitespace-pre-wrap">{reasoning}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Create DecisionBanner component**

Create `frontend/components/decision-banner.tsx`:
```tsx
"use client";

import { Card, CardContent } from "@/components/ui/card";

interface DecisionBannerProps {
  decision: string;
  elapsedMs?: number;
}

export function DecisionBanner({ decision, elapsedMs }: DecisionBannerProps) {
  // Try to parse the decision for action keywords
  const upper = decision.toUpperCase();
  let action: "BUY" | "SELL" | "HOLD" = "HOLD";
  if (upper.includes("BUY")) action = "BUY";
  else if (upper.includes("SELL")) action = "SELL";

  const colorMap = {
    BUY: "bg-green-600",
    SELL: "bg-red-600",
    HOLD: "bg-gray-500",
  };

  return (
    <Card className={`${colorMap[action]} text-white`}>
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">{action}</div>
            <p className="text-sm opacity-90 mt-1 whitespace-pre-wrap max-h-40 overflow-auto">
              {typeof decision === "string"
                ? decision.slice(0, 500)
                : JSON.stringify(decision, null, 2).slice(0, 500)}
            </p>
          </div>
          {elapsedMs && (
            <div className="text-sm opacity-75">
              {(elapsedMs / 1000).toFixed(1)}s
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 5: Create ConnectionStatus component**

Create `frontend/components/connection-status.tsx`:
```tsx
"use client";

interface ConnectionStatusProps {
  status: "connected" | "disconnected" | "reconnecting";
}

export function ConnectionStatus({ status }: ConnectionStatusProps) {
  const colors = {
    connected: "bg-green-500",
    disconnected: "bg-red-500",
    reconnecting: "bg-yellow-500 animate-pulse",
  };

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <span className={`h-2.5 w-2.5 rounded-full ${colors[status]}`} />
      {status}
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add frontend/components/
git commit -m "feat: add UI components — AgentCard, DebateView, DecisionBanner, AnalysisInput, ConnectionStatus"
```

---

## Task 10: Frontend — Chat Page Assembly

**Files:**
- Modify: `frontend/app/layout.tsx`, `frontend/app/page.tsx`
- Create: `frontend/app/chat/page.tsx`

- [ ] **Step 1: Update root layout**

Replace `frontend/app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AgentFlowTrade",
  description: "Multi-agent trading analysis platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Create root page redirect**

Replace `frontend/app/page.tsx`:
```tsx
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/chat");
}
```

- [ ] **Step 3: Create the chat page**

Create `frontend/app/chat/page.tsx`:
```tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { AnalysisInput } from "@/components/analysis-input";
import { AgentCard } from "@/components/agent-card";
import { DebateView } from "@/components/debate-view";
import { DecisionBanner } from "@/components/decision-banner";
import { ConnectionStatus } from "@/components/connection-status";
import { useAgentWebSocket, startAnalysis } from "@/lib/ws";
import { Separator } from "@/components/ui/separator";
import type { AgentEvent } from "@/lib/types";

export default function ChatPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [history, setHistory] = useState<
    { ticker: string; events: AgentEvent[] }[]
  >([]);
  const feedRef = useRef<HTMLDivElement>(null);

  const { events, status, clearEvents } = useAgentWebSocket(sessionId);

  // Auto-scroll feed
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [events]);

  // Detect pipeline completion
  useEffect(() => {
    const lastEvent = events[events.length - 1];
    if (
      lastEvent &&
      (lastEvent.event === "final_decision" || lastEvent.event === "error")
    ) {
      setIsRunning(false);
    }
  }, [events]);

  const handleAnalyze = async (ticker: string, date?: string) => {
    // Save previous session to history
    if (events.length > 0 && sessionId) {
      setHistory((prev) => [
        ...prev,
        {
          ticker:
            (events.find((e) => e.event === "pipeline_started") as any)
              ?.ticker || "Unknown",
          events: [...events],
        },
      ]);
    }

    clearEvents();
    setIsRunning(true);

    try {
      const result = await startAnalysis(ticker, date);
      setSessionId(result.session_id);
    } catch {
      setIsRunning(false);
    }
  };

  // Extract structured data from events
  const analystReports = events.filter((e) => e.event === "analyst_complete");
  const debateRounds = events
    .filter((e) => e.event === "debate_round")
    .map((e) => e as AgentEvent & { event: "debate_round" });
  const debateWinner = events.find((e) => e.event === "debate_winner") as
    | (AgentEvent & { event: "debate_winner" })
    | undefined;
  const riskReview = events.find((e) => e.event === "risk_review");
  const finalDecision = events.find((e) => e.event === "final_decision") as
    | (AgentEvent & { event: "final_decision" })
    | undefined;
  const error = events.find((e) => e.event === "error") as
    | (AgentEvent & { event: "error" })
    | undefined;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-72 border-r bg-white flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-lg font-bold">AgentFlowTrade</h1>
          <p className="text-xs text-gray-500">Multi-agent trading analysis</p>
        </div>

        <AnalysisInput onAnalyze={handleAnalyze} isRunning={isRunning} />

        <Separator />

        <div className="flex-1 overflow-auto p-4">
          <div className="text-xs font-medium text-gray-500 mb-2">
            Recent Analyses
          </div>
          {history.map((h, i) => (
            <div
              key={i}
              className="text-sm py-1.5 px-2 rounded hover:bg-gray-100 cursor-pointer"
            >
              {h.ticker}
            </div>
          ))}
          {history.length === 0 && (
            <p className="text-xs text-gray-400">No analyses yet</p>
          )}
        </div>
      </div>

      {/* Main Feed */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="h-12 border-b bg-white flex items-center justify-between px-4">
          <span className="text-sm font-medium">
            {isRunning
              ? `Analyzing ${(events.find((e) => e.event === "pipeline_started") as any)?.ticker || "..."}...`
              : "Ready"}
          </span>
          <ConnectionStatus status={status} />
        </div>

        {/* Event feed */}
        <div ref={feedRef} className="flex-1 overflow-auto p-4 space-y-3">
          {events.length === 0 && !isRunning && (
            <div className="flex items-center justify-center h-full text-gray-400">
              Enter a ticker and click Analyze to begin
            </div>
          )}

          {/* Analyst reports */}
          {analystReports.map((e, i) => {
            if (e.event !== "analyst_complete") return null;
            return <AgentCard key={`analyst-${i}`} agent={e.agent} report={e.report} />;
          })}

          {/* Debate */}
          {debateRounds.length > 0 && (
            <DebateView
              rounds={debateRounds}
              winner={debateWinner?.winner}
              reasoning={debateWinner?.reasoning}
            />
          )}

          {/* Risk review */}
          {riskReview && riskReview.event === "risk_review" && (
            <AgentCard agent="risk" report={riskReview.report} />
          )}

          {/* Final decision */}
          {finalDecision && (
            <DecisionBanner
              decision={finalDecision.decision}
              elapsedMs={finalDecision.elapsed_ms}
            />
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
              <strong>Error:</strong> {error.message}
            </div>
          )}

          {/* Loading indicator */}
          {isRunning && (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
              Agents are working...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Add environment variables for frontend**

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws
```

- [ ] **Step 5: Verify frontend builds**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/frontend
npm run build
```
Expected: Build succeeds

- [ ] **Step 6: Commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add frontend/app/ frontend/.env.local
git commit -m "feat: assemble chat page with agent feed, sidebar, and real-time WebSocket updates"
```

---

## Task 11: End-to-End Integration Test

**Files:** None new — this is a manual verification task.

- [ ] **Step 1: Create the PostgreSQL database**

```bash
psql -U postgres -c "CREATE DATABASE agentflowtrade;" 2>/dev/null || true
cd /Users/yaronfeldboy/Documents/agentflowtrade/backend
source .venv/bin/activate
alembic upgrade head
```

- [ ] **Step 2: Create .env file from template**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
cp .env.example .env
# Edit .env and set your GOOGLE_API_KEY
```

- [ ] **Step 3: Start the backend**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
source backend/.venv/bin/activate
uvicorn backend.api.main:app --reload --port 8000
```

- [ ] **Step 4: Start the frontend (separate terminal)**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade/frontend
npm run dev
```

- [ ] **Step 5: Test the full flow**

1. Open `http://localhost:3000` in browser
2. Should redirect to `/chat`
3. Enter "AAPL" in the ticker field
4. Click "Analyze"
5. Verify: WebSocket connects (green dot)
6. Verify: Agent cards appear as analysts complete
7. Verify: Debate view shows bull vs bear
8. Verify: Final decision banner appears
9. Check `http://localhost:8000/api/portfolio` returns portfolio state
10. Check `http://localhost:8000/api/trades` returns trade log

- [ ] **Step 6: Run all backend tests**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
source backend/.venv/bin/activate
python -m pytest backend/tests/ -v
```
Expected: All tests pass

- [ ] **Step 7: Final commit**

```bash
cd /Users/yaronfeldboy/Documents/agentflowtrade
git add -A
git commit -m "chore: Phase 1 foundation complete — end-to-end agent analysis pipeline with chat UI"
```

---

## Verification Summary

| Check | How to verify |
|-------|---------------|
| Backend starts | `curl http://localhost:8000/api/health` returns `{"status":"ok"}` |
| Analysis triggers | `POST /api/analyze {"ticker":"AAPL"}` returns session_id |
| WebSocket streams | Connect to `ws://localhost:8000/ws?session=<id>`, see events |
| Agents run | Analyst reports appear in WebSocket stream |
| Debate works | `debate_round` and `debate_winner` events appear |
| Paper trading | After BUY decision, `GET /api/portfolio` shows position |
| DB audit trail | `agent_decisions` and `trades` tables have rows |
| Frontend renders | Agent cards, debate view, decision banner all visible |
| Tests pass | `pytest backend/tests/ -v` — all green |
