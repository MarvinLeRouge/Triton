import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from starlette.websockets import WebSocketDisconnect

from api.main import _new_game, app
from api.scenario import ScenarioConfig
from engine.simulation import GameResult, Simulation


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


def _play(sim: Simulation, turns: int) -> list[dict[str, object]]:
    frames = [sim.to_dict()]
    for _ in range(turns):
        if sim.result is not GameResult.IN_PROGRESS:
            break
        sim.move_drones()
        prev = (sim.vessel.row, sim.vessel.col)
        sim.move_vessel()
        sim.notify_vessel_moved((sim.vessel.row, sim.vessel.col) != prev)
        sim.advance()
        frames.append(sim.to_dict())
    return frames


def test_same_seed_and_scenario_replay_the_same_game() -> None:
    config = ScenarioConfig(drone_count=3, max_turns=60)

    assert _play(_new_game(config, seed=1234), 60) == _play(_new_game(config, seed=1234), 60)


def test_different_seeds_give_different_games() -> None:
    config = ScenarioConfig(max_turns=30)

    assert _play(_new_game(config, seed=1), 30) != _play(_new_game(config, seed=2), 30)


def test_rejects_a_seed_outside_the_javascript_safe_range() -> None:
    with pytest.raises(ValidationError):
        ScenarioConfig(seed=-1)
    with pytest.raises(ValidationError):
        ScenarioConfig(seed=2**53)


def test_first_frame_carries_the_scenario_and_the_given_seed(client: TestClient) -> None:
    with client.websocket_connect("/ws/game?seed=42&drone_count=3&step_interval=0.05") as ws:
        first = ws.receive_json()
        second = ws.receive_json()

    assert first["scenario"]["seed"] == 42
    assert first["scenario"]["drone_count"] == 3
    assert "scenario" not in second


def test_a_seed_is_drawn_when_none_is_given(client: TestClient) -> None:
    with client.websocket_connect("/ws/game") as ws:
        seed = ws.receive_json()["scenario"]["seed"]

    assert isinstance(seed, int) and 0 <= seed < 2**53


def test_websocket_replays_a_game_from_its_seed(client: TestClient) -> None:
    def frames() -> list[dict[str, object]]:
        with client.websocket_connect("/ws/game?seed=7&step_interval=0.05") as ws:
            return [ws.receive_json() for _ in range(4)]

    assert frames() == frames()
