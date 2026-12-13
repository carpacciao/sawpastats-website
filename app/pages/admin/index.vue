<template>
  <AdminPage title="Tableau de bord">
    <div class="flex flex-col gap-8 max-w-4xl">
      <UButton to="/admin/games/new" icon="i-lucide-plus" label="Nouvelle partie" size="xl" class="self-start" />

      <section v-if="data" class="flex flex-col gap-3">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="font-semibold">Aujourd'hui · {{ formatDay(data.today) }}</h2>
          <ULink
            v-if="data.session.games > 0"
            :to="{ path: '/admin/games', query: { from: data.today, to: data.today } }"
            class="text-sm"
          >
            Voir les parties du jour
          </ULink>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <UCard v-for="tile in tiles" :key="tile.label">
            <p class="text-sm text-muted">{{ tile.label }}</p>
            <p class="text-2xl font-semibold">{{ tile.value }}</p>
            <p v-if="tile.detail" class="text-xs text-muted">{{ tile.detail }}</p>
          </UCard>
        </div>
      </section>

      <section v-if="data" class="flex flex-col gap-3">
        <h2 class="font-semibold">Dernières parties</h2>

        <UEmpty v-if="data.lastGames.length === 0" icon="i-lucide-gamepad-2" title="Aucune partie" />

        <ul v-else class="divide-y divide-default border border-default rounded-md">
          <li v-for="game in data.lastGames" :key="game.id">
            <NuxtLink
              :to="`/admin/games/${game.id}`"
              class="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-elevated/50"
            >
              <div class="flex-1 min-w-48">
                <div>
                  {{ game.killer }}<template v-if="game.killer2"> + {{ game.killer2 }}</template>
                  <span class="text-muted"> · {{ game.map }}</span>
                </div>
                <div class="text-xs text-muted">
                  {{ GAME_MODE_LABELS[game.mode] }} · {{ game.playedAt ? formatDateTime(game.playedAt) : 'Sans date' }}
                </div>
              </div>
              <AdminGameResult :game="game" />
              <UIcon name="i-lucide-pencil" class="size-4 text-muted" aria-label="Modifier" />
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </AdminPage>
</template>

<script setup lang="ts">
import { formatDateTime, formatDay } from '#shared/dates'
import { GAME_MODE_LABELS } from '#shared/labels'

const { data } = await useFetch('/api/admin/dashboard')

function plural(count: number, word: string) {
  return `${count.toLocaleString('fr-FR')} ${word}${count > 1 ? 's' : ''}`
}

// Saw's escapes only count in survivor games, the kills only as killer.
const tiles = computed(() => {
  const session = data.value?.session
  if (!session) return []
  const { survivorGames, sawEscapes, killerGames, kills } = session
  return [
    { label: 'Parties', value: session.games.toLocaleString('fr-FR'), detail: '' },
    {
      label: 'Sorties de Saw',
      value: survivorGames > 0 ? `${sawEscapes} / ${survivorGames}` : '—',
      detail: survivorGames > 0 ? `${Math.round((sawEscapes / survivorGames) * 100)} % des parties en survivant` : '',
    },
    {
      label: 'Kills en tueur',
      value: killerGames > 0 ? kills.toLocaleString('fr-FR') : '—',
      detail: killerGames > 0 ? `en ${plural(killerGames, 'partie')}` : '',
    },
  ]
})
</script>
