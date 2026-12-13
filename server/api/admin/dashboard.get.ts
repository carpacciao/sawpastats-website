import { sql } from 'drizzle-orm'
import { todayInParis } from '../../../shared/dates'
import { schema, useDb } from '../../db/client'

const AS_KILLER = sql`${schema.games.mode} = '2v8_killer'`

// Today's session (the current day in Paris) and the last games logged.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { games } = schema
  const today = todayInParis()

  const [[session], lastGames] = await useDb().batch([
    useDb()
      .select({
        games: sql<number>`count(*)`.mapWith(Number),
        survivorGames: sql<number>`count(*) filter (where not ${AS_KILLER})`.mapWith(Number),
        sawEscapes: sql<number>`count(*) filter (where ${games.sawEscaped})`.mapWith(Number),
        killerGames: sql<number>`count(*) filter (where ${AS_KILLER})`.mapWith(Number),
        kills: sql<number>`coalesce(sum(8 - ${games.escapes}) filter (where ${AS_KILLER}), 0)`.mapWith(Number),
      })
      .from(games)
      .where(gameFilterWhere({ from: today, to: today })),
    selectGamesWithNames()
      .orderBy(...GAME_ORDER)
      .limit(5),
  ])

  return { today, session: session!, lastGames: lastGames as GameWithNames[] }
})
