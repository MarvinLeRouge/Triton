import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from starlette.websockets import WebSocketDisconnect

from api.main import _new_game, app
from api.scenario import ScenarioConfig


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_defaults_match_the_previous_hard_coded_game() -> None:
    config = ScenarioConfig()

    assert (config.grid_rows, config.grid_cols, config.drone_count) == (50, 50, 2)
    assert (config.max_turns, config.drone_speed, config.vessel_speed) == (200, 2, 1)
    assert (config.mothership_range, config.sync_interval, config.step_interval) == (5, 10, 0.2)


@pytest.mark.parametrize(
    "field, value",
    [
        ("grid_rows", 19),
        ("grid_cols", 101),
        ("drone_count", 0),
        ("drone_count", 7),
        ("max_turns", 1001),
        ("drone_speed", 0),
        ("vessel_speed", 4),
        ("mothership_range", 21),
        ("sync_interval", 0),
        ("step_interval", 0.01),
        ("step_interval", 3),
    ],
)
def test_rejects_out_of_range_values(field: str, value: float) -> None:
    with pytest.raises(ValidationError):
        ScenarioConfig.model_validate({field: value})


def test_rejects_unknown_parameters() -> None:
    with pytest.raises(ValidationError):
        ScenarioConfig.model_validate({"lock_turns": 1})


def test_new_game_applies_the_scenario() -> None:
    config = ScenarioConfig(
        grid_rows=30, grid_cols=40, drone_count=4, max_turns=15, sync_interval=3
    )

    sim = _new_game(config)
    state = sim.to_dict()

    assert len(state["drones"]) == 4
    assert len(state["probability_map"]) == 30
    assert len(state["probability_map"][0]) == 40
    for entity in [state["mothership"], state["vessel"], *state["drones"]]:
        assert 0 <= entity["row"] < 30 and 0 <= entity["col"] < 40


def test_game_ends_at_the_configured_turn_limit() -> None:
    sim = _new_game(ScenarioConfig(max_turns=10))

    for _ in range(10):
        sim.move_drones()
        sim.move_vessel()
        sim.notify_vessel_moved(True)
        sim.advance()

    assert sim.to_dict()["turn"] <= 10
    assert sim.to_dict()["result"] != "in_progress"


def test_websocket_uses_query_parameters(client: TestClient) -> None:
    with client.websocket_connect("/ws/game?drone_count=3&grid_rows=25&step_interval=0.05") as ws:
        state = ws.receive_json()

    assert len(state["drones"]) == 3
    assert len(state["probability_map"]) == 25


def test_websocket_reports_an_invalid_scenario_and_closes(client: TestClient) -> None:
    with client.websocket_connect("/ws/game?drone_count=99&grid_rows=abc") as ws:
        message = ws.receive_json()
        with pytest.raises(WebSocketDisconnect) as closed:
            ws.receive_json()

    assert message["error"] == "invalid_scenario"
    assert {detail["field"] for detail in message["details"]} == {"drone_count", "grid_rows"}
    assert closed.value.code == 1008


def test_rejects_a_large_grid_streamed_too_fast() -> None:
    with pytest.raises(ValidationError, match="step_interval"):
        ScenarioConfig(grid_rows=100, grid_cols=100, step_interval=0.1)

    assert ScenarioConfig(grid_rows=100, grid_cols=100, step_interval=0.2).grid_rows == 100
    assert ScenarioConfig(step_interval=0.05).step_interval == 0.05


@pytest.mark.parametrize("attempt", range(50))
def test_spawns_terminate_on_the_smallest_grid_with_the_most_drones(attempt: int) -> None:
    # placement is random (unseeded until FEAT-002): repeat to hit the corner cases
    sim = _new_game(ScenarioConfig(grid_rows=20, grid_cols=20, drone_count=6))

    assert len(sim.to_dict()["drones"]) == 6


def test_websocket_names_cross_field_errors_after_the_scenario(client: TestClient) -> None:
    with client.websocket_connect("/ws/game?grid_rows=100&grid_cols=100&step_interval=0.1") as ws:
        message = ws.receive_json()

    assert [detail["field"] for detail in message["details"]] == ["scenario"]
