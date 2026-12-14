from pydantic import BaseModel, ConfigDict, Field, model_validator

# Each frame carries the whole probability map: cap the cells streamed per second per game
# (the default scenario sends 12,500; 100x100 needs at least 0.2 s per turn)
MAX_CELLS_PER_SECOND = 50_000

# Seeds travel to the browser and back: keep them exact as JavaScript numbers
MAX_SEED = 2**53 - 1


class ScenarioConfig(BaseModel):
    """Game parameters a client may set when it opens a game. Defaults are the standard scenario.

    Bounds keep a game playable (room for the spawn rules on the grid) and its frames small.
    """

    model_config = ConfigDict(extra="forbid", frozen=True)

    grid_rows: int = Field(default=50, ge=20, le=100)
    grid_cols: int = Field(default=50, ge=20, le=100)
    drone_count: int = Field(default=2, ge=1, le=6)
    max_turns: int = Field(default=200, ge=10, le=1000)
    drone_speed: int = Field(default=2, ge=1, le=5)
    vessel_speed: int = Field(default=1, ge=1, le=3)
    mothership_range: int = Field(default=5, ge=1, le=20)
    sync_interval: int = Field(default=10, ge=1, le=50)
    step_interval: float = Field(default=0.2, ge=0.05, le=2.0, description="Seconds between turns")
    seed: int | None = Field(
        default=None, ge=0, le=MAX_SEED, description="Replays a game; drawn at random when omitted"
    )

    @model_validator(mode="after")
    def _limit_stream_rate(self) -> ScenarioConfig:
        if self.grid_rows * self.grid_cols / self.step_interval > MAX_CELLS_PER_SECOND:
            raise ValueError(
                f"grid too large for this step_interval: rows x cols / step_interval "
                f"must stay under {MAX_CELLS_PER_SECOND}"
            )
        return self
