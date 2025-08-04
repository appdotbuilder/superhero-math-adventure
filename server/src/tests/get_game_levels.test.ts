
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { gameLevelsTable } from '../db/schema';
import { type CreateGameLevelInput } from '../schema';
import { getGameLevels } from '../handlers/get_game_levels';

// Test game level inputs
const level1Input: CreateGameLevelInput = {
  name: 'Number Recognition',
  description: 'Learn to recognize numbers 1-10',
  superhero_theme: 'Super Counter',
  level_number: 1,
  skill_type: 'reading_writing',
  min_number: 1,
  max_number: 10,
  is_active: true
};

const level2Input: CreateGameLevelInput = {
  name: 'Place Value Basics',
  description: 'Understanding tens and ones',
  superhero_theme: 'Place Value Hero',
  level_number: 2,
  skill_type: 'place_value',
  min_number: 10,
  max_number: 99,
  is_active: true
};

const inactiveLevel: CreateGameLevelInput = {
  name: 'Inactive Level',
  description: 'This level is not active',
  superhero_theme: 'Hidden Hero',
  level_number: 3,
  skill_type: 'comparing_ordering',
  min_number: 1,
  max_number: 100,
  is_active: false
};

describe('getGameLevels', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no game levels exist', async () => {
    const result = await getGameLevels();
    expect(result).toEqual([]);
  });

  it('should return active game levels ordered by level number', async () => {
    // Create test levels in random order
    await db.insert(gameLevelsTable).values([
      level2Input,
      level1Input,
      inactiveLevel
    ]).execute();

    const result = await getGameLevels();

    // Should return only active levels, ordered by level_number
    expect(result).toHaveLength(2);
    expect(result[0].level_number).toBe(1);
    expect(result[0].name).toBe('Number Recognition');
    expect(result[1].level_number).toBe(2);
    expect(result[1].name).toBe('Place Value Basics');
  });

  it('should not return inactive game levels', async () => {
    // Create only inactive level
    await db.insert(gameLevelsTable).values([inactiveLevel]).execute();

    const result = await getGameLevels();
    expect(result).toHaveLength(0);
  });

  it('should return all required fields for each game level', async () => {
    await db.insert(gameLevelsTable).values([level1Input]).execute();

    const result = await getGameLevels();

    expect(result).toHaveLength(1);
    const level = result[0];
    
    expect(level.id).toBeDefined();
    expect(level.name).toBe('Number Recognition');
    expect(level.description).toBe('Learn to recognize numbers 1-10');
    expect(level.superhero_theme).toBe('Super Counter');
    expect(level.level_number).toBe(1);
    expect(level.skill_type).toBe('reading_writing');
    expect(level.min_number).toBe(1);
    expect(level.max_number).toBe(10);
    expect(level.is_active).toBe(true);
    expect(level.created_at).toBeInstanceOf(Date);
  });

  it('should handle multiple active levels with correct ordering', async () => {
    // Create levels with non-sequential level numbers
    const level5: CreateGameLevelInput = {
      name: 'Advanced Math',
      description: 'Complex calculations',
      superhero_theme: 'Math Master',
      level_number: 5,
      skill_type: 'comparing_ordering',
      min_number: 100,
      max_number: 1000,
      is_active: true
    };

    const level3: CreateGameLevelInput = {
      name: 'Intermediate Math',
      description: 'Medium difficulty',
      superhero_theme: 'Number Ninja',
      level_number: 3,
      skill_type: 'place_value',
      min_number: 50,
      max_number: 150,
      is_active: true
    };

    // Insert in random order
    await db.insert(gameLevelsTable).values([
      level5,
      level1Input,
      level3
    ]).execute();

    const result = await getGameLevels();

    expect(result).toHaveLength(3);
    expect(result[0].level_number).toBe(1);
    expect(result[1].level_number).toBe(3);
    expect(result[2].level_number).toBe(5);
  });
});
