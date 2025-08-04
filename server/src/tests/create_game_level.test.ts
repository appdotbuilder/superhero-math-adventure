
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { gameLevelsTable } from '../db/schema';
import { type CreateGameLevelInput } from '../schema';
import { createGameLevel } from '../handlers/create_game_level';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateGameLevelInput = {
  name: 'Number Heroes Level 1',
  description: 'Learn to read and write numbers with superhero friends',
  superhero_theme: 'Fire Hero',
  level_number: 1,
  skill_type: 'reading_writing',
  min_number: 1,
  max_number: 100,
  is_active: true
};

describe('createGameLevel', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a game level', async () => {
    const result = await createGameLevel(testInput);

    // Basic field validation
    expect(result.name).toEqual('Number Heroes Level 1');
    expect(result.description).toEqual(testInput.description);
    expect(result.superhero_theme).toEqual('Fire Hero');
    expect(result.level_number).toEqual(1);
    expect(result.skill_type).toEqual('reading_writing');
    expect(result.min_number).toEqual(1);
    expect(result.max_number).toEqual(100);
    expect(result.is_active).toEqual(true);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save game level to database', async () => {
    const result = await createGameLevel(testInput);

    // Query database to verify persistence
    const gameLevels = await db.select()
      .from(gameLevelsTable)
      .where(eq(gameLevelsTable.id, result.id))
      .execute();

    expect(gameLevels).toHaveLength(1);
    expect(gameLevels[0].name).toEqual('Number Heroes Level 1');
    expect(gameLevels[0].description).toEqual(testInput.description);
    expect(gameLevels[0].superhero_theme).toEqual('Fire Hero');
    expect(gameLevels[0].level_number).toEqual(1);
    expect(gameLevels[0].skill_type).toEqual('reading_writing');
    expect(gameLevels[0].min_number).toEqual(1);
    expect(gameLevels[0].max_number).toEqual(100);
    expect(gameLevels[0].is_active).toEqual(true);
    expect(gameLevels[0].created_at).toBeInstanceOf(Date);
  });

  it('should create game level with different skill types', async () => {
    const placeValueInput: CreateGameLevelInput = {
      name: 'Place Value Quest',
      description: 'Master place value with superhero powers',
      superhero_theme: 'Lightning Hero',
      level_number: 2,
      skill_type: 'place_value',
      min_number: 100,
      max_number: 999,
      is_active: true
    };

    const result = await createGameLevel(placeValueInput);

    expect(result.skill_type).toEqual('place_value');
    expect(result.min_number).toEqual(100);
    expect(result.max_number).toEqual(999);
    expect(result.superhero_theme).toEqual('Lightning Hero');
  });

  it('should create inactive game level', async () => {
    const inactiveInput: CreateGameLevelInput = {
      name: 'Inactive Level',
      description: 'A level that is not active',
      superhero_theme: 'Ice Hero',
      level_number: 3,
      skill_type: 'comparing_ordering',
      min_number: 1,
      max_number: 50,
      is_active: false
    };

    const result = await createGameLevel(inactiveInput);

    expect(result.is_active).toEqual(false);
    expect(result.skill_type).toEqual('comparing_ordering');
  });
});
