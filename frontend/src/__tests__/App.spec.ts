import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import App from '../App.vue'

class WsMock {
  static sockets: WsMock[] = []
  onopen: (() => void) | null = null
  onclose: (() => void) | null = null
  onmessage: ((e: { data: string }) => void) | null = null
  constructor(public url: string) {
    WsMock.sockets.push(this)
  }
  close() {
    this.onclose?.()
  }
}

const SCENARIO = {
  grid_rows: 20,
  grid_cols: 20,
  drone_count: 1,
  max_turns: 10,
  drone_speed: 2,
  vessel_speed: 1,
  mothership_range: 5,
  sync_interval: 10,
  step_interval: 0.2,
  seed: 4242,
}

const FIRST_FRAME = {
  turn: 0,
  result: 'in_progress',
  mothership: { row: 1, col: 1 },
  drones: [],
  vessel: { row: 5, col: 5 },
  detection_events: [],
  probability_map: [[0.5]],
  scenario: SCENARIO,
}

afterEach(() => {
  vi.unstubAllGlobals()
  WsMock.sockets = []
})

function mountApp() {
  vi.stubGlobal('WebSocket', WsMock)
  return mount(App, { global: { plugins: [createPinia()] } })
}

describe('App', () => {
  it('opens a game with the scenario chosen in the form', async () => {
    const wrapper = mountApp()

    await wrapper.find('input[name="drone_count"]').setValue('3')
    await wrapper.find('form').trigger('submit')

    expect(WsMock.sockets).toHaveLength(1)
    expect(WsMock.sockets[0]?.url).toContain('drone_count=3')
    expect(WsMock.sockets[0]?.url).not.toContain('seed=')
  })

  it('sends the seed typed in the form', async () => {
    const wrapper = mountApp()

    await wrapper.find('input[name="seed"]').setValue('99')
    await wrapper.find('form').trigger('submit')

    expect(WsMock.sockets[0]?.url).toContain('seed=99')
  })

  it('shows the seed of the game and replays it with the same scenario', async () => {
    const wrapper = mountApp()
    await wrapper.find('form').trigger('submit')
    WsMock.sockets[0]?.onmessage?.({ data: JSON.stringify(FIRST_FRAME) })
    WsMock.sockets[0]?.close()
    await nextTick()

    expect(wrapper.find('.replay').text()).toContain('Seed 4242')
    await wrapper.find('.replay button').trigger('click')

    const replayUrl = new URL(WsMock.sockets[1]?.url ?? '')
    expect(Object.fromEntries(replayUrl.searchParams)).toEqual(
      Object.fromEntries(Object.entries(SCENARIO).map(([key, value]) => [key, String(value)])),
    )
  })
})
