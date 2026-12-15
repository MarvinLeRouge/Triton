import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'

export interface Position {
  row: number
  col: number
}

export type DetectionState = 'searching' | 'signaling' | 'confirming' | 'tracking'

export interface DroneState {
  row: number
  col: number
  heading: [number, number]
  detection_state: DetectionState
  strategy: string
}

export interface DetectionEvent {
  drone_idx: number
  pod: number
}

export interface GameState {
  turn: number
  result: 'in_progress' | 'blue_wins' | 'red_wins'
  mothership: Position
  drones: DroneState[]
  vessel: Position
  detection_events: DetectionEvent[]
  probability_map: number[][]
  /** Only on the first frame: the full scenario and the seed that replays the game. */
  scenario?: Required<ScenarioParams>
}

/** Scenario parameters accepted by the backend (api/scenario.py), all optional. */
export interface ScenarioParams {
  grid_rows?: number
  grid_cols?: number
  drone_count?: number
  max_turns?: number
  drone_speed?: number
  vessel_speed?: number
  mothership_range?: number
  sync_interval?: number
  step_interval?: number
  seed?: number
}

export interface ScenarioErrorDetail {
  field: string
  message: string
}

interface ScenarioErrorMessage {
  error: 'invalid_scenario'
  details: ScenarioErrorDetail[]
}

/** Appends the scenario as query parameters, the way the backend reads it. */
export function withScenario(url: string, scenario: ScenarioParams = {}): string {
  const query = new URLSearchParams(
    Object.entries(scenario).map(([key, value]) => [key, String(value)]),
  ).toString()
  if (!query) return url
  return `${url}${url.includes('?') ? '&' : '?'}${query}`
}

function buildWsUrl(): string {
  const envUrl = import.meta.env.VITE_WS_URL as string | undefined
  if (envUrl) return envUrl
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws/game`
}

export const useGameStore = defineStore('game', () => {
  const status = ref<ConnectionStatus>('idle')
  const gameState = ref<GameState | null>(null)
  const scenarioErrors = ref<ScenarioErrorDetail[]>([])
  /** Scenario of the current (or last) game, seed included: replaying it gives the same game. */
  const currentScenario = ref<Required<ScenarioParams> | null>(null)
  let ws: WebSocket | null = null

  const isConnected = computed(() => status.value === 'connected')

  function connect(url?: string, scenario?: ScenarioParams) {
    // A new game replaces the current one: silence the old socket before closing it
    if (ws) {
      ws.onopen = ws.onclose = ws.onmessage = null
      ws.close()
    }
    status.value = 'connecting'
    scenarioErrors.value = []
    gameState.value = null
    currentScenario.value = null
    const socket = new WebSocket(withScenario(url ?? buildWsUrl(), scenario))
    ws = socket

    socket.onopen = () => {
      status.value = 'connected'
    }

    // The last frame (and its result) stays on screen after the server ends the game
    socket.onclose = () => {
      if (status.value !== 'error') status.value = 'disconnected'
      ws = null
    }

    socket.onmessage = (event: MessageEvent) => {
      const message = JSON.parse(event.data as string) as GameState | ScenarioErrorMessage
      if ('error' in message) {
        status.value = 'error'
        scenarioErrors.value = message.details
        return
      }
      if (message.scenario) currentScenario.value = message.scenario
      gameState.value = message
    }
  }

  function disconnect() {
    ws?.close()
  }

  return {
    status,
    gameState,
    scenario: currentScenario,
    scenarioErrors,
    isConnected,
    connect,
    disconnect,
  }
})
