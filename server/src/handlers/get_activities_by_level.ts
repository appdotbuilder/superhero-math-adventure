
import { db } from '../db';
import { gameActivitiesTable } from '../db/schema';
import { eq, asc } from 'drizzle-orm';
import { type GetActivitiesByLevelInput, type GameActivity } from '../schema';

export const getActivitiesByLevel = async (input: GetActivitiesByLevelInput): Promise<GameActivity[]> => {
  try {
    const results = await db.select()
      .from(gameActivitiesTable)
      .where(eq(gameActivitiesTable.level_id, input.level_id))
      .orderBy(
        asc(gameActivitiesTable.difficulty),
        asc(gameActivitiesTable.created_at)
      )
      .execute();

    return results.map(activity => ({
      ...activity,
      options: activity.options as string[] | null // Cast JSONB to proper type
    }));
  } catch (error) {
    console.error('Failed to get activities by level:', error);
    throw error;
  }
};
