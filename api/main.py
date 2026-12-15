import asyncio
import random
import secrets

from fastapi import FastAPI, WebSocket
from pydantic import ValidationError
from starlette.status import WS_1008_POLICY_VIOLATION
from starlette.websockets import WebSocketDisconnect

from api.scenario import MAX_SEED, ScenarioConfig
from engine.entities import BlueDrone, BlueMothership, RedVessel
from engine.grid import Grid
from engine.red_behavior import InfiltrationZone, infiltration_zone_for
from engine.simulation import GameResult, Simulation

app = FastAPI(title="Triton API")


def _new_game(config: ScenarioConfig, seed: int | None = None) -> Simulation:
    """Create a fresh simulation for `config` with randomly placed entities.

    The same seed and config give the same game: the placement RNG is seeded with `seed`,
    and the simulation RNG is seeded from it before any placement draw.
    """
    rng = random.Random(seed)
    sim_rng = random.Random(rng.getrandbits(64))
    grid = Grid(rows=config.grid_rows, cols=config.grid_cols)

    ms = BlueMothership(grid=grid, row=rng.randint(0, grid.rows - 1), col=rng.randint(2, 6))

    occupied = {(ms.row, ms.col)}
    drones: list[BlueDrone] = []
    for _ in range(config.drone_count):
        while True:
            row = max(0, min(grid.rows - 1, ms.row + rng.randint(-3, 3)))
            col = max(0, min(grid.cols - 1, ms.col + rng.randint(-3, 3)))
            if (row, col) not in occupied:
                occupied.add((row, col))
                drones.append(BlueDrone(grid=grid, row=row, col=col))
                break

    zone = infiltration_zone_for(ms.row, grid)
    vessel = _spawn_red_vessel(grid, rng, occupied, zone)

    return Simulation(
        grid=grid,
        mothership=ms,
        drones=drones,
        red_vessel=vessel,
        rng=sim_rng,
        max_turns=config.max_turns,
        mothership_range=config.mothership_range,
        drone_speed=config.drone_speed,
        vessel_speed=config.vessel_speed,
        sync_interval=config.sync_interval,
    )


def _spawn_red_vessel(
    grid: Grid,
    rng: random.Random,
    occupied: set[tuple[int, int]],
    infiltration_zone: InfiltrationZone,
) -> RedVessel:
    """Place RedVessel on a random north/east/south border cell, avoiding `occupied`
    and the infiltration zone (spawning already-won would skip the game entirely)."""
    border = rng.choice(["north", "east", "south"])
    dist = rng.randint(2, 6)
    while True:
        match border:
            case "north":
                v_row, v_col = dist, rng.randint(0, grid.cols - 1)
            case "east":
                v_row, v_col = rng.randint(0, grid.rows - 1), grid.cols - 1 - dist
            case _:
                v_row, v_col = grid.rows - 1 - dist, rng.randint(0, grid.cols - 1)
        if (v_row, v_col) not in occupied and not infiltration_zone.contains(v_row, v_col):
            return RedVessel(grid=grid, row=v_row, col=v_col)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.websocket("/ws/game")
async def ws_game(websocket: WebSocket) -> None:
    """Stream a game turn by turn. Query parameters set the scenario (see ScenarioConfig);
    an invalid scenario gets an `invalid_scenario` message, then the socket closes with 1008.
    The first frame also carries `scenario`: the full config and the seed that replays the game."""
    await websocket.accept()
    try:
        config = ScenarioConfig.model_validate(dict(websocket.query_params))
    except ValidationError as exc:
        details = [
            {"field": ".".join(map(str, e["loc"])) or "scenario", "message": e["msg"]}
            for e in exc.errors()
        ]
        await websocket.send_json({"error": "invalid_scenario", "details": details})
        await websocket.close(code=WS_1008_POLICY_VIOLATION)
        return
    seed = config.seed if config.seed is not None else secrets.randbelow(MAX_SEED + 1)
    sim = _new_game(config, seed)
    try:
        # The first frame says how to replay this game: same scenario, same seed
        await websocket.send_json(
            {**sim.to_dict(), "scenario": config.model_dump() | {"seed": seed}}
        )
        while sim.result is GameResult.IN_PROGRESS:
            await asyncio.sleep(config.step_interval)
            sim.move_drones()
            prev_row, prev_col = sim.vessel.row, sim.vessel.col
            sim.move_vessel()
            sim.notify_vessel_moved((sim.vessel.row, sim.vessel.col) != (prev_row, prev_col))
            sim.advance()
            await websocket.send_json(sim.to_dict())
    except WebSocketDisconnect:
        pass
