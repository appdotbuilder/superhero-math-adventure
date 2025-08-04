
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { superheroThemesTable } from '../db/schema';
import { type CreateSuperheroThemeInput } from '../schema';
import { createSuperheroTheme } from '../handlers/create_superhero_theme';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateSuperheroThemeInput = {
  name: 'Lightning Hero',
  description: 'A superhero with lightning powers',
  primary_color: '#FFD700',
  secondary_color: '#1E90FF',
  icon_url: 'https://example.com/lightning-icon.png',
  background_url: 'https://example.com/lightning-bg.jpg',
  power_description: 'Controls electricity and moves at lightning speed'
};

// Test input with nullable fields as null
const testInputWithNulls: CreateSuperheroThemeInput = {
  name: 'Shadow Hero',
  description: 'A mysterious superhero of the shadows',
  primary_color: '#2F2F2F',
  secondary_color: '#800080',
  icon_url: null,
  background_url: null,
  power_description: 'Can become invisible and manipulate shadows'
};

describe('createSuperheroTheme', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a superhero theme with all fields', async () => {
    const result = await createSuperheroTheme(testInput);

    // Basic field validation
    expect(result.name).toEqual('Lightning Hero');
    expect(result.description).toEqual(testInput.description);
    expect(result.primary_color).toEqual('#FFD700');
    expect(result.secondary_color).toEqual('#1E90FF');
    expect(result.icon_url).toEqual('https://example.com/lightning-icon.png');
    expect(result.background_url).toEqual('https://example.com/lightning-bg.jpg');
    expect(result.power_description).toEqual(testInput.power_description);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should create a superhero theme with null optional fields', async () => {
    const result = await createSuperheroTheme(testInputWithNulls);

    // Basic field validation
    expect(result.name).toEqual('Shadow Hero');
    expect(result.description).toEqual(testInputWithNulls.description);
    expect(result.primary_color).toEqual('#2F2F2F');
    expect(result.secondary_color).toEqual('#800080');
    expect(result.icon_url).toBeNull();
    expect(result.background_url).toBeNull();
    expect(result.power_description).toEqual(testInputWithNulls.power_description);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save superhero theme to database', async () => {
    const result = await createSuperheroTheme(testInput);

    // Query using proper drizzle syntax
    const themes = await db.select()
      .from(superheroThemesTable)
      .where(eq(superheroThemesTable.id, result.id))
      .execute();

    expect(themes).toHaveLength(1);
    expect(themes[0].name).toEqual('Lightning Hero');
    expect(themes[0].description).toEqual(testInput.description);
    expect(themes[0].primary_color).toEqual('#FFD700');
    expect(themes[0].secondary_color).toEqual('#1E90FF');
    expect(themes[0].icon_url).toEqual('https://example.com/lightning-icon.png');
    expect(themes[0].background_url).toEqual('https://example.com/lightning-bg.jpg');
    expect(themes[0].power_description).toEqual(testInput.power_description);
    expect(themes[0].created_at).toBeInstanceOf(Date);
  });

  it('should create multiple superhero themes with unique IDs', async () => {
    const result1 = await createSuperheroTheme(testInput);
    const result2 = await createSuperheroTheme(testInputWithNulls);

    // Verify both themes have unique IDs
    expect(result1.id).not.toEqual(result2.id);
    expect(result1.name).toEqual('Lightning Hero');
    expect(result2.name).toEqual('Shadow Hero');

    // Verify both are saved in database
    const allThemes = await db.select()
      .from(superheroThemesTable)
      .execute();

    expect(allThemes).toHaveLength(2);
    const themeNames = allThemes.map(theme => theme.name).sort();
    expect(themeNames).toEqual(['Lightning Hero', 'Shadow Hero']);
  });
});
