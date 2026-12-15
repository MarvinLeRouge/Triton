<template>
  <main>
    <ScenarioForm :disabled="isBusy" :errors="store.scenarioErrors" @start="start" />
    <p v-if="store.scenario" class="replay">
      Seed {{ store.scenario.seed }}
      <button type="button" :disabled="isBusy" @click="start(store.scenario)">Replay</button>
    </p>
    <GameCanvas />
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import GameCanvas from '@/components/GameCanvas.vue'
import ScenarioForm from '@/components/ScenarioForm.vue'
import { type ScenarioParams, useGameStore } from '@/stores/game'

const store = useGameStore()
const isBusy = computed(() => store.status === 'connecting' || store.isConnected)

function start(scenario: ScenarioParams): void {
  store.connect(undefined, scenario)
}
</script>
