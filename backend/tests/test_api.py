import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from backend.api.main import app
from backend.db.database import get_db
from backend.db.models import Base

# Setup test DB for FastAPI tests
engine = create_async_engine("sqlite+aiosqlite:///:memory:")
async_session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def override_get_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with async_session_factory() as session:
        yield session

app.dependency_overrides[get_db] = override_get_db

@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

@pytest.mark.asyncio
async def test_analyze_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post("/api/trading/analyze", json={"asset": "AAPL"})
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "started"
    assert body["asset"] == "AAPL"
    assert "session_id" in body

@pytest.mark.asyncio
async def test_get_portfolio():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/portfolio")
    assert response.status_code == 200
    assert "total_value" in response.json()

@pytest.mark.asyncio
async def test_get_trades():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/trading/trades")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
