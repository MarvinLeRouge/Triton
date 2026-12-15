import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'

import App from '../App.vue'

class WsMock {
  static urls: string[] = []
  onopen: (() => void) | null = null
  onclose: (() => void) | null = null
  onmessage: ((e: { data: string }) => void) | null = null
  constructor(url: string) {
    WsMock.urls.push(url)
  }
  close() {
    this.onclose?.()
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  WsMock.urls = []
})

describe('App', () => {
  it('opens a game with the scenario chosen in the form', async () => {
    vi.stubGlobal('WebSocket', WsMock)
    const wrapper = mount(App, { global: { plugins: [createPinia()] } })

    await wrapper.find('input[name="drone_count"]').setValue('3')
    await wrapper.find('form').trigger('submit')

    expect(WsMock.urls).toHaveLength(1)
    expect(WsMock.urls[0]).toContain('drone_count=3')
  })
})
