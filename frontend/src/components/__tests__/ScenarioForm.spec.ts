import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import ScenarioForm from '../ScenarioForm.vue'

const DEFAULTS = {
  grid_rows: 50,
  grid_cols: 50,
  drone_count: 2,
  max_turns: 200,
  drone_speed: 2,
  vessel_speed: 1,
  mothership_range: 5,
  sync_interval: 10,
  step_interval: 0.2,
}

describe('ScenarioForm', () => {
  it('starts with the default scenario', async () => {
    const wrapper = mount(ScenarioForm, { props: { errors: [] } })

    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('start')).toEqual([[DEFAULTS]])
  })

  it('emits the edited values as numbers', async () => {
    const wrapper = mount(ScenarioForm, { props: { errors: [] } })

    await wrapper.find('input[name="drone_count"]').setValue('4')
    await wrapper.find('input[name="step_interval"]').setValue('0.5')
    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('start')?.[0]?.[0]).toMatchObject({ drone_count: 4, step_interval: 0.5 })
  })

  it('carries the bounds of the backend on each input', () => {
    const wrapper = mount(ScenarioForm, { props: { errors: [] } })
    const drones = wrapper.find('input[name="drone_count"]').element as HTMLInputElement

    expect([drones.min, drones.max]).toEqual(['1', '6'])
  })

  it('disables the fields while a game runs', () => {
    const wrapper = mount(ScenarioForm, { props: { errors: [], disabled: true } })

    expect((wrapper.find('fieldset').element as HTMLFieldSetElement).disabled).toBe(true)
  })

  it('lists the errors returned by the backend', () => {
    const errors = [{ field: 'drone_count', message: 'too many' }]
    const wrapper = mount(ScenarioForm, { props: { errors } })

    expect(wrapper.find('[role="alert"]').text()).toBe('drone_count: too many')
  })
})
