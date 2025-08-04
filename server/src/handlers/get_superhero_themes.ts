
import { db } from '../db';
import { superheroThemesTable } from '../db/schema';
import { type SuperheroTheme } from '../schema';

export const getSuperheroThemes = async (): Promise<SuperheroTheme[]> => {
  try {
    const results = await db.select()
      .from(superheroThemesTable)
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch superhero themes:', error);
    throw error;
  }
};
