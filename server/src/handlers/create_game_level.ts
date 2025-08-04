
import { db } from '../db';
import { gameLevelsTable } from '../db/schema';
import { type CreateGameLevelInput, type GameLevel } from '../schema';

export const createGameLevel = async (input: CreateGameLevelInput): Promise<GameLevel> => {
  try {
    // Insert game level record
    const result = await db.insert(gameLevelsTable)
      .values({
        name: input.name,
        description: input.description,
        superhero_theme: input.superhero_theme,
        level_number: input.level_number,
        skill_type: input.skill_type,
        min_number: input.min_number,
        max_number: input.max_number,
        is_active: input.is_active
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Game level creation failed:', error);
    throw error;
  }
};
