<template>
  <main>
    <ScenarioForm
      :disabled="store.status === 'connecting' || store.isConnected"
      :errors="store.scenarioErrors"
      @start="start"
    />
    <GameCanvas />
  </main>
</template>

<script setup lang="ts">
import GameCanvas from '@/components/GameCanvas.vue'
import ScenarioForm from '@/components/ScenarioForm.vue'
import { type ScenarioParams, useGameStore } from '@/stores/game'

const store = useGameStore()

function start(scenario: ScenarioParams): void {
  store.connect(undefined, scenario)
}
</script>
