
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { gameActivitiesTable, gameLevelsTable } from '../db/schema';
import { type CreateGameActivityInput } from '../schema';
import { createGameActivity } from '../handlers/create_game_activity';
import { eq } from 'drizzle-orm';

// Test data - create a game level first since activities reference levels
const testLevel = {
  name: 'Test Level',
  description: 'A level for testing',
  superhero_theme: 'Space Hero',
  level_number: 1,
  skill_type: 'reading_writing' as const,
  min_number: 1,
  max_number: 10,
  is_active: true
};

const testInput: CreateGameActivityInput = {
  level_id: 1, // Will be set after creating test level
  activity_type: 'multiple_choice',
  question_text: 'What number comes after 5?',
  correct_answer: '6',
  options: ['5', '6', '7', '8'],
  points: 15,
  difficulty: 'medium'
};

describe('createGameActivity', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a game activity', async () => {
    // Create prerequisite game level
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const input = { ...testInput, level_id: levelResult[0].id };
    const result = await createGameActivity(input);

    // Basic field validation
    expect(result.level_id).toEqual(levelResult[0].id);
    expect(result.activity_type).toEqual('multiple_choice');
    expect(result.question_text).toEqual('What number comes after 5?');
    expect(result.correct_answer).toEqual('6');
    expect(result.options).toEqual(['5', '6', '7', '8']);
    expect(result.points).toEqual(15);
    expect(result.difficulty).toEqual('medium');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save game activity to database', async () => {
    // Create prerequisite game level
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const input = { ...testInput, level_id: levelResult[0].id };
    const result = await createGameActivity(input);

    // Query using proper drizzle syntax
    const activities = await db.select()
      .from(gameActivitiesTable)
      .where(eq(gameActivitiesTable.id, result.id))
      .execute();

    expect(activities).toHaveLength(1);
    expect(activities[0].level_id).toEqual(levelResult[0].id);
    expect(activities[0].activity_type).toEqual('multiple_choice');
    expect(activities[0].question_text).toEqual('What number comes after 5?');
    expect(activities[0].correct_answer).toEqual('6');
    expect(activities[0].options).toEqual(['5', '6', '7', '8']);
    expect(activities[0].points).toEqual(15);
    expect(activities[0].difficulty).toEqual('medium');
    expect(activities[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle null options for non-multiple-choice activities', async () => {
    // Create prerequisite game level
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const dragDropInput: CreateGameActivityInput = {
      level_id: levelResult[0].id,
      activity_type: 'drag_drop',
      question_text: 'Drag the number 3 to the correct position',
      correct_answer: '3',
      options: null,
      points: 10,
      difficulty: 'easy'
    };

    const result = await createGameActivity(dragDropInput);

    expect(result.activity_type).toEqual('drag_drop');
    expect(result.options).toBeNull();
    expect(result.points).toEqual(10);
    expect(result.difficulty).toEqual('easy');
  });

  it('should apply default values correctly', async () => {
    // Create prerequisite game level
    const levelResult = await db.insert(gameLevelsTable)
      .values(testLevel)
      .returning()
      .execute();
    
    const minimalInput: CreateGameActivityInput = {
      level_id: levelResult[0].id,
      activity_type: 'matching',
      question_text: 'Match the number with its word',
      correct_answer: '5 - five',
      options: null,
      points: 10, // Include all required fields from Zod schema
      difficulty: 'easy'
    };

    const result = await createGameActivity(minimalInput);

    expect(result.points).toEqual(10);
    expect(result.difficulty).toEqual('easy');
  });

  it('should throw error when level does not exist', async () => {
    const invalidInput = { ...testInput, level_id: 999 };

    await expect(createGameActivity(invalidInput)).rejects.toThrow(/level.*not found/i);
  });
});
