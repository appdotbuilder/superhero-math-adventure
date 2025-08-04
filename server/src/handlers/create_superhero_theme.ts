
import { db } from '../db';
import { superheroThemesTable } from '../db/schema';
import { type CreateSuperheroThemeInput, type SuperheroTheme } from '../schema';

export const createSuperheroTheme = async (input: CreateSuperheroThemeInput): Promise<SuperheroTheme> => {
  try {
    // Insert superhero theme record
    const result = await db.insert(superheroThemesTable)
      .values({
        name: input.name,
        description: input.description,
        primary_color: input.primary_color,
        secondary_color: input.secondary_color,
        icon_url: input.icon_url,
        background_url: input.background_url,
        power_description: input.power_description
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Superhero theme creation failed:', error);
    throw error;
  }
};
