
import { db } from '../db';
import { gameActivitiesTable, gameLevelsTable } from '../db/schema';
import { type CreateGameActivityInput, type GameActivity } from '../schema';
import { eq } from 'drizzle-orm';

export const createGameActivity = async (input: CreateGameActivityInput): Promise<GameActivity> => {
  try {
    // Verify that the referenced level exists
    const level = await db.select()
      .from(gameLevelsTable)
      .where(eq(gameLevelsTable.id, input.level_id))
      .execute();

    if (level.length === 0) {
      throw new Error(`Game level with id ${input.level_id} not found`);
    }

    // Insert game activity record
    const result = await db.insert(gameActivitiesTable)
      .values({
        level_id: input.level_id,
        activity_type: input.activity_type,
        question_text: input.question_text,
        correct_answer: input.correct_answer,
        options: input.options, // JSONB column - no conversion needed
        points: input.points,
        difficulty: input.difficulty
      })
      .returning()
      .execute();

    const activity = result[0];
    return {
      ...activity,
      options: activity.options as string[] | null // Type assertion for JSONB
    };
  } catch (error) {
    console.error('Game activity creation failed:', error);
    throw error;
  }
};
