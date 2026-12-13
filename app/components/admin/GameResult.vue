<!-- How a game ended: Saw's escape and the survivors' escapes, or the kills as killer. -->
<template>
  <div class="flex items-center gap-2 whitespace-nowrap">
    <template v-if="game.mode === '2v8_killer'">
      {{ survivorCount(game.mode) - game.escapes }} tués
    </template>
    <template v-else>
      <UBadge
        :label="game.sawEscaped ? (game.hatchEscape ? 'Sorti (trappe)' : 'Sorti') : 'Mort'"
        :color="game.sawEscaped ? 'success' : 'error'"
        variant="subtle"
      />
      <span class="text-muted text-xs">{{ game.escapes }}/{{ survivorCount(game.mode) }} sorties</span>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { GameMode } from '#shared/enums'
import { survivorCount } from '#shared/game'

defineProps<{
  game: { mode: GameMode; escapes: number; sawEscaped: boolean | null; hatchEscape: boolean | null }
}>()
</script>
