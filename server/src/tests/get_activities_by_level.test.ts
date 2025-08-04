
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { gameLevelsTable, gameActivitiesTable } from '../db/schema';
import { type GetActivitiesByLevelInput, type CreateGameLevelInput, type CreateGameActivityInput } from '../schema';
import { getActivitiesByLevel } from '../handlers/get_activities_by_level';

// Test data
const testLevel: CreateGameLevelInput = {
  name: 'Test Level',
  description: 'A test level',
  superhero_theme: 'Test Hero',
  level_number: 1,
  skill_type: 'reading_writing',
  min_number: 1,
  max_number: 10,
  is_active: true
};

const testActivity1: CreateGameActivityInput = {
  level_id: 1, // Will be updated after level creation
  activity_type: 'multiple_choice',
  question_text: 'What is 2 + 2?',
  correct_answer: '4',
  options: ['2', '3', '4', '5'],
  points: 10,
  difficulty: 'easy'
};

const testActivity2: CreateGameActivityInput = {
  level_id: 1, // Will be updated after level creation
  activity_type: 'drag_drop',
  question_text: 'Arrange numbers in order',
  correct_answer: '1,2,3',
  options: null,
  points: 15,
  difficulty: 'medium'
};

const testActivity3: CreateGameActivityInput = {
  level_id: 1, // Will be updated after level creation
  activity_type: 'matching',
  question_text: 'Match the number with its word',
  correct_answer: 'five',
  options: ['three', 'four', 'five', 'six'],
  points: 20,
  difficulty: 'hard'
};

describe('getActivitiesByLevel', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return activities for a specific level', async () => {
    // Create test level first
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const levelId = levelResult[0].id;

    // Create test activities
    await db.insert(gameActivitiesTable)
      .values([
        { ...testActivity1, level_id: levelId },
        { ...testActivity2, level_id: levelId },
        { ...testActivity3, level_id: levelId }
      ])
      .execute();

    const input: GetActivitiesByLevelInput = { level_id: levelId };
    const result = await getActivitiesByLevel(input);

    expect(result).toHaveLength(3);
    expect(result[0].level_id).toEqual(levelId);
    expect(result[1].level_id).toEqual(levelId);
    expect(result[2].level_id).toEqual(levelId);
  });

  it('should return activities ordered by difficulty then creation date', async () => {
    // Create test level first
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const levelId = levelResult[0].id;

    // Create activities in reverse order to test sorting
    await db.insert(gameActivitiesTable)
      .values({ ...testActivity3, level_id: levelId }) // hard
      .execute();
    
    await db.insert(gameActivitiesTable)
      .values({ ...testActivity2, level_id: levelId }) // medium
      .execute();
    
    await db.insert(gameActivitiesTable)
      .values({ ...testActivity1, level_id: levelId }) // easy
      .execute();

    const input: GetActivitiesByLevelInput = { level_id: levelId };
    const result = await getActivitiesByLevel(input);

    expect(result).toHaveLength(3);
    // Should be ordered by difficulty: easy, medium, hard
    expect(result[0].difficulty).toEqual('easy');
    expect(result[1].difficulty).toEqual('medium');
    expect(result[2].difficulty).toEqual('hard');
  });

  it('should handle JSONB options field correctly', async () => {
    // Create test level first
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const levelId = levelResult[0].id;

    // Create activity with options array
    await db.insert(gameActivitiesTable)
      .values({ ...testActivity1, level_id: levelId })
      .execute();

    // Create activity with null options
    await db.insert(gameActivitiesTable)
      .values({ ...testActivity2, level_id: levelId })
      .execute();

    const input: GetActivitiesByLevelInput = { level_id: levelId };
    const result = await getActivitiesByLevel(input);

    expect(result).toHaveLength(2);
    
    // First activity should have options array
    const activityWithOptions = result.find(a => a.activity_type === 'multiple_choice');
    expect(activityWithOptions?.options).toEqual(['2', '3', '4', '5']);
    expect(Array.isArray(activityWithOptions?.options)).toBe(true);
    
    // Second activity should have null options
    const activityWithoutOptions = result.find(a => a.activity_type === 'drag_drop');
    expect(activityWithoutOptions?.options).toBeNull();
  });

  it('should return empty array for level with no activities', async () => {
    // Create test level but no activities
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const levelId = levelResult[0].id;

    const input: GetActivitiesByLevelInput = { level_id: levelId };
    const result = await getActivitiesByLevel(input);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it('should return empty array for non-existent level', async () => {
    const input: GetActivitiesByLevelInput = { level_id: 999 };
    const result = await getActivitiesByLevel(input);

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });
});
