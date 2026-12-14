import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import GameCanvas from '../GameCanvas.vue'
import { type GameState, useGameStore } from '@/stores/game'

class WsMock {
  static OPEN = 1
  readyState = WsMock.OPEN
  onopen: (() => void) | null = null
  onclose: (() => void) | null = null
  onmessage: ((e: { data: string }) => void) | null = null
  close() {
    this.onclose?.()
  }
  send() {}
}

beforeEach(() => {
  vi.stubGlobal('WebSocket', WsMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Mounts the canvas and starts a game, as the scenario form does in App.vue. */
function mountCanvas({ connect = true } = {}) {
  const pinia = createPinia()
  const wrapper = mount(GameCanvas, { global: { plugins: [pinia] } })
  if (connect) useGameStore(pinia).connect('ws://test/ws/game')
  return wrapper
}

/** The canvas draws after the DOM update that follows a new game state. */
async function flushRender() {
  await nextTick()
  await nextTick()
}

const DETECTION_GAME_STATE: GameState = {
  turn: 1,
  result: 'in_progress',
  mothership: { row: 2, col: 3 },
  drones: [
    {
      row: 5,
      col: 5,
      heading: [0, 1],
      detection_state: 'searching',
      strategy: 'greedy_max_probability',
    },
    { row: 7, col: 7, heading: [1, 0], detection_state: 'tracking', strategy: 'frontier_coverage' },
  ],
  vessel: { row: 20, col: 30 },
  detection_events: [{ drone_idx: 0, pod: 0.74 }],
  probability_map: [
    [0.5, 0.5],
    [0.5, 0.5],
  ],
}

describe('GameCanvas', () => {
  it('renders a canvas element', () => {
    const wrapper = mountCanvas()
    expect(wrapper.find('canvas').exists()).toBe(true)
  })

  it('canvas has the default 50x50 grid size before any game state', () => {
    const wrapper = mountCanvas({ connect: false })
    const canvas = wrapper.find('canvas').element as HTMLCanvasElement
    expect(canvas.width).toBe(500)
    expect(canvas.height).toBe(500)
  })

  it('shows status when no game state', () => {
    const wrapper = mountCanvas()
    expect(wrapper.find('.status').exists()).toBe(true)
  })

  it('does not open a game by itself', () => {
    const constructed = vi.fn<() => void>()
    class TrackingConnectMock extends WsMock {
      constructor() {
        super()
        constructed()
      }
    }
    vi.stubGlobal('WebSocket', TrackingConnectMock)
    mountCanvas({ connect: false })
    expect(constructed).not.toHaveBeenCalled()
  })

  it('sizes the canvas to the grid of the game state', async () => {
    class CapturingMock extends WsMock {
      static instances: CapturingMock[] = []
      constructor() {
        super()
        CapturingMock.instances.push(this)
      }
    }
    CapturingMock.instances = []
    vi.stubGlobal('WebSocket', CapturingMock)
    const wrapper = mountCanvas()
    const state = {
      ...DETECTION_GAME_STATE,
      probability_map: [
        [0.1, 0.2, 0.3],
        [0.4, 0.5, 0.6],
      ],
    }

    CapturingMock.instances[0]?.onmessage?.({ data: JSON.stringify(state) })
    await flushRender()

    const canvas = wrapper.find('canvas').element as HTMLCanvasElement
    expect(canvas.width).toBe(30)
    expect(canvas.height).toBe(20)
  })

  it('calls disconnect on unmount', () => {
    let closeCalled = false
    class TrackingWsMock extends WsMock {
      close() {
        closeCalled = true
        super.close()
      }
    }
    vi.stubGlobal('WebSocket', TrackingWsMock)
    const wrapper = mountCanvas()
    wrapper.unmount()
    expect(closeCalled).toBe(true)
  })

  it('draws entities on the canvas when game state arrives', async () => {
    class CapturingMock extends WsMock {
      static instances: CapturingMock[] = []
      constructor() {
        super()
        CapturingMock.instances.push(this)
      }
    }
    CapturingMock.instances = []
    vi.stubGlobal('WebSocket', CapturingMock)
    const wrapper = mountCanvas()
    const canvas = wrapper.find('canvas').element as HTMLCanvasElement
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
    const fillRectSpy = vi.spyOn(ctx, 'fillRect')
    const arcSpy = vi.spyOn(ctx, 'arc')

    CapturingMock.instances[0]?.onmessage?.({ data: JSON.stringify(DETECTION_GAME_STATE) })
    await flushRender()

    // fillRect: heatmap cells + BlueMothership marker; arc: drone circles + cones + detection ring
    expect(fillRectSpy).toHaveBeenCalled()
    expect(arcSpy).toHaveBeenCalled()
  })

  it('flashes the detecting drone orange in its cone color', async () => {
    class CapturingMock extends WsMock {
      static instances: CapturingMock[] = []
      constructor() {
        super()
        CapturingMock.instances.push(this)
      }
    }
    CapturingMock.instances = []
    vi.stubGlobal('WebSocket', CapturingMock)
    const wrapper = mountCanvas()
    const canvas = wrapper.find('canvas').element as HTMLCanvasElement
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
    const fillStyles: unknown[] = []
    Object.defineProperty(ctx, 'fillStyle', {
      configurable: true,
      get: () => fillStyles[fillStyles.length - 1],
      set: (value: unknown) => {
        fillStyles.push(value)
      },
    })

    CapturingMock.instances[0]?.onmessage?.({ data: JSON.stringify(DETECTION_GAME_STATE) })
    await flushRender()

    // drone_idx 0 is in detection_events → its cone must use the orange flash color
    expect(fillStyles).toContain('rgba(255, 140, 0, 0.4)')
  })

  it('keeps the last frame when the game ends', async () => {
    class CapturingMock extends WsMock {
      static instances: CapturingMock[] = []
      constructor() {
        super()
        CapturingMock.instances.push(this)
      }
    }
    CapturingMock.instances = []
    vi.stubGlobal('WebSocket', CapturingMock)
    const wrapper = mountCanvas()
    const canvas = wrapper.find('canvas').element as HTMLCanvasElement
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
    const clearRectSpy = vi.spyOn(ctx, 'clearRect')

    CapturingMock.instances[0]?.onmessage?.({ data: JSON.stringify(DETECTION_GAME_STATE) })
    await flushRender()
    expect(clearRectSpy).toHaveBeenCalledTimes(1)

    CapturingMock.instances[0]?.close()
    await nextTick()

    // The final state stays in the store: no redraw, no status overlay over the result
    expect(clearRectSpy).toHaveBeenCalledTimes(1)
    expect(wrapper.find('.status').exists()).toBe(false)
  })

  it('renders without error when no 2d context is available', async () => {
    class CapturingMock extends WsMock {
      static instances: CapturingMock[] = []
      constructor() {
        super()
        CapturingMock.instances.push(this)
      }
    }
    CapturingMock.instances = []
    vi.stubGlobal('WebSocket', CapturingMock)
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    // Vue reports errors thrown in watcher callbacks through console.warn / console.error
    const errorSpy = vi.spyOn(console, 'error')
    const warnSpy = vi.spyOn(console, 'warn')
    mountCanvas()

    CapturingMock.instances[0]?.onmessage?.({ data: JSON.stringify(DETECTION_GAME_STATE) })
    await flushRender()

    expect(getContextSpy).toHaveBeenCalledWith('2d')
    expect(errorSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
  })
})
