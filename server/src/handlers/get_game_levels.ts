
import { db } from '../db';
import { gameLevelsTable } from '../db/schema';
import { type GameLevel } from '../schema';
import { eq, asc } from 'drizzle-orm';

export async function getGameLevels(): Promise<GameLevel[]> {
  try {
    const results = await db.select()
      .from(gameLevelsTable)
      .where(eq(gameLevelsTable.is_active, true))
      .orderBy(asc(gameLevelsTable.level_number))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch game levels:', error);
    throw error;
  }
}
