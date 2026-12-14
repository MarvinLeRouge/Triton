<template>
  <form class="scenario-form" @submit.prevent="emit('start', { ...values })">
    <fieldset :disabled="disabled">
      <legend>Scenario</legend>
      <label v-for="field in FIELDS" :key="field.key">
        {{ field.label }}
        <input
          v-model.number="values[field.key]"
          type="number"
          :name="field.key"
          :min="field.min"
          :max="field.max"
          :step="field.step ?? 1"
          required
        />
      </label>
      <button type="submit">Start</button>
    </fieldset>
    <ul v-if="errors.length" class="scenario-errors" role="alert">
      <li v-for="error in errors" :key="error.field">{{ error.field }}: {{ error.message }}</li>
    </ul>
  </form>
</template>

<script setup lang="ts">
/**
 * Scenario settings shown before a game starts. Defaults and bounds mirror api/scenario.py,
 * which stays the authority: values it rejects come back as `errors`.
 */
import { reactive } from 'vue'

import type { ScenarioErrorDetail, ScenarioParams } from '@/stores/game'

type ScenarioKey = keyof ScenarioParams

interface FieldSpec {
  key: ScenarioKey
  label: string
  value: number
  min: number
  max: number
  step?: number
}

const FIELDS: FieldSpec[] = [
  { key: 'grid_rows', label: 'Grid rows', value: 50, min: 20, max: 100 },
  { key: 'grid_cols', label: 'Grid columns', value: 50, min: 20, max: 100 },
  { key: 'drone_count', label: 'Drones', value: 2, min: 1, max: 6 },
  { key: 'max_turns', label: 'Turn limit', value: 200, min: 10, max: 1000 },
  { key: 'drone_speed', label: 'Drone speed', value: 2, min: 1, max: 5 },
  { key: 'vessel_speed', label: 'Vessel speed', value: 1, min: 1, max: 3 },
  { key: 'mothership_range', label: 'Mothership range', value: 5, min: 1, max: 20 },
  { key: 'sync_interval', label: 'Map sync interval (turns)', value: 10, min: 1, max: 50 },
  { key: 'step_interval', label: 'Seconds per turn', value: 0.2, min: 0.05, max: 2, step: 0.05 },
]

defineProps<{ disabled?: boolean; errors: ScenarioErrorDetail[] }>()
const emit = defineEmits<{ start: [scenario: Required<ScenarioParams>] }>()

const values = reactive(
  Object.fromEntries(FIELDS.map((field) => [field.key, field.value])) as Required<ScenarioParams>,
)
</script>

<style scoped>
.scenario-form fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: end;
}

.scenario-form label {
  display: flex;
  flex-direction: column;
  font-size: 0.85rem;
}

.scenario-form input {
  width: 7rem;
}

.scenario-errors {
  color: #cc0000;
}
</style>
