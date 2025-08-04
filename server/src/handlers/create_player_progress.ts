
import { db } from '../db';
import { playerProgressTable, gameLevelsTable, gameActivitiesTable } from '../db/schema';
import { type CreatePlayerProgressInput, type PlayerProgress } from '../schema';
import { eq } from 'drizzle-orm';

export const createPlayerProgress = async (input: CreatePlayerProgressInput): Promise<PlayerProgress> => {
  try {
    // Verify level exists
    const level = await db.select()
      .from(gameLevelsTable)
      .where(eq(gameLevelsTable.id, input.level_id))
      .execute();

    if (level.length === 0) {
      throw new Error(`Level with id ${input.level_id} does not exist`);
    }

    // Verify activity exists
    const activity = await db.select()
      .from(gameActivitiesTable)
      .where(eq(gameActivitiesTable.id, input.activity_id))
      .execute();

    if (activity.length === 0) {
      throw new Error(`Activity with id ${input.activity_id} does not exist`);
    }

    // Set completed_at timestamp if the activity is completed
    const completedAt = input.is_completed ? new Date() : null;

    // Insert player progress record
    const result = await db.insert(playerProgressTable)
      .values({
        player_name: input.player_name,
        level_id: input.level_id,
        activity_id: input.activity_id,
        is_completed: input.is_completed,
        score: input.score,
        attempts: input.attempts,
        time_spent_seconds: input.time_spent_seconds,
        completed_at: completedAt
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Player progress creation failed:', error);
    throw error;
  }
};
