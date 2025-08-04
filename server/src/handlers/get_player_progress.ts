
import { db } from '../db';
import { playerProgressTable } from '../db/schema';
import { type GetPlayerProgressInput, type PlayerProgress } from '../schema';
import { eq, and, type SQL } from 'drizzle-orm';

export async function getPlayerProgress(input: GetPlayerProgressInput): Promise<PlayerProgress[]> {
  try {
    // Build conditions array for filtering
    const conditions: SQL<unknown>[] = [];
    
    // Always filter by player name
    conditions.push(eq(playerProgressTable.player_name, input.player_name));
    
    // Optionally filter by level
    if (input.level_id !== undefined) {
      conditions.push(eq(playerProgressTable.level_id, input.level_id));
    }

    // Build and execute query with all conditions
    const whereClause = conditions.length === 1 ? conditions[0] : and(...conditions);
    
    const results = await db.select()
      .from(playerProgressTable)
      .where(whereClause)
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to get player progress:', error);
    throw error;
  }
}
