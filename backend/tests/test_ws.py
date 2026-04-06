import pytest
from unittest.mock import AsyncMock
from backend.api.ws.manager import ConnectionManager


@pytest.fixture
def manager():
    return ConnectionManager()


@pytest.mark.asyncio
async def test_connect_disconnect(manager):
    mock_ws = AsyncMock()
    await manager.connect(mock_ws)
    assert len(manager.active_connections) == 1
    mock_ws.accept.assert_called_once()

    manager.disconnect(mock_ws)
    assert len(manager.active_connections) == 0


@pytest.mark.asyncio
async def test_broadcast_message(manager):
    mock_ws1 = AsyncMock()
    mock_ws2 = AsyncMock()
    
    await manager.connect(mock_ws1)
    await manager.connect(mock_ws2)
    
    message = {"type": "agent_update", "data": "test"}
    await manager.broadcast_message(message)
    
    # Verify send_text was called with a JSON string
    mock_ws1.send_text.assert_called_once()
    mock_ws2.send_text.assert_called_once()
    assert '"type": "agent_update"' in mock_ws1.send_text.call_args[0][0]
