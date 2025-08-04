
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { playerProgressTable, gameLevelsTable, gameActivitiesTable } from '../db/schema';
import { type CreatePlayerProgressInput } from '../schema';
import { createPlayerProgress } from '../handlers/create_player_progress';
import { eq } from 'drizzle-orm';

describe('createPlayerProgress', () => {
  let testLevelId: number;
  let testActivityId: number;

  beforeEach(async () => {
    await createDB();

    // Create a test level
    const levelResult = await db.insert(gameLevelsTable)
      .values({
        name: 'Test Level',
        description: 'A test level',
        superhero_theme: 'Test Hero',
        level_number: 1,
        skill_type: 'reading_writing',
        min_number: 1,
        max_number: 10,
        is_active: true
      })
      .returning()
      .execute();
    testLevelId = levelResult[0].id;

    // Create a test activity
    const activityResult = await db.insert(gameActivitiesTable)
      .values({
        level_id: testLevelId,
        activity_type: 'multiple_choice',
        question_text: 'Test question?',
        correct_answer: 'Test answer',
        options: ['Option 1', 'Option 2'],
        points: 10,
        difficulty: 'easy'
      })
      .returning()
      .execute();
    testActivityId = activityResult[0].id;
  });

  afterEach(resetDB);

  it('should create player progress with completed status', async () => {
    const testInput: CreatePlayerProgressInput = {
      player_name: 'TestPlayer',
      level_id: testLevelId,
      activity_id: testActivityId,
      is_completed: true,
      score: 100,
      attempts: 1,
      time_spent_seconds: 120
    };

    const result = await createPlayerProgress(testInput);

    // Verify returned data
    expect(result.player_name).toEqual('TestPlayer');
    expect(result.level_id).toEqual(testLevelId);
    expect(result.activity_id).toEqual(testActivityId);
    expect(result.is_completed).toEqual(true);
    expect(result.score).toEqual(100);
    expect(result.attempts).toEqual(1);
    expect(result.time_spent_seconds).toEqual(120);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.completed_at).toBeInstanceOf(Date);
  });

  it('should create player progress with incomplete status', async () => {
    const testInput: CreatePlayerProgressInput = {
      player_name: 'TestPlayer',
      level_id: testLevelId,
      activity_id: testActivityId,
      is_completed: false,
      score: 50,
      attempts: 2,
      time_spent_seconds: 60
    };

    const result = await createPlayerProgress(testInput);

    expect(result.is_completed).toEqual(false);
    expect(result.completed_at).toBeNull();
    expect(result.score).toEqual(50);
    expect(result.attempts).toEqual(2);
  });

  it('should save player progress to database', async () => {
    const testInput: CreatePlayerProgressInput = {
      player_name: 'TestPlayer',
      level_id: testLevelId,
      activity_id: testActivityId,
      is_completed: true,
      score: 85,
      attempts: 1,
      time_spent_seconds: 90
    };

    const result = await createPlayerProgress(testInput);

    // Query database to verify record was saved
    const savedProgress = await db.select()
      .from(playerProgressTable)
      .where(eq(playerProgressTable.id, result.id))
      .execute();

    expect(savedProgress).toHaveLength(1);
    expect(savedProgress[0].player_name).toEqual('TestPlayer');
    expect(savedProgress[0].level_id).toEqual(testLevelId);
    expect(savedProgress[0].activity_id).toEqual(testActivityId);
    expect(savedProgress[0].is_completed).toEqual(true);
    expect(savedProgress[0].score).toEqual(85);
    expect(savedProgress[0].attempts).toEqual(1);
    expect(savedProgress[0].time_spent_seconds).toEqual(90);
    expect(savedProgress[0].completed_at).toBeInstanceOf(Date);
  });

  it('should apply default values from Zod schema', async () => {
    const testInput: CreatePlayerProgressInput = {
      player_name: 'TestPlayer',
      level_id: testLevelId,
      activity_id: testActivityId,
      is_completed: false,
      score: 0,
      attempts: 1,
      time_spent_seconds: 0
    };

    const result = await createPlayerProgress(testInput);

    expect(result.is_completed).toEqual(false);
    expect(result.score).toEqual(0);
    expect(result.attempts).toEqual(1);
    expect(result.time_spent_seconds).toEqual(0);
    expect(result.completed_at).toBeNull();
  });

  it('should throw error when level does not exist', async () => {
    const testInput: CreatePlayerProgressInput = {
      player_name: 'TestPlayer',
      level_id: 99999, // Non-existent level
      activity_id: testActivityId,
      is_completed: false,
      score: 0,
      attempts: 1,
      time_spent_seconds: 0
    };

    expect(createPlayerProgress(testInput)).rejects.toThrow(/level.*does not exist/i);
  });

  it('should throw error when activity does not exist', async () => {
    const testInput: CreatePlayerProgressInput = {
      player_name: 'TestPlayer',
      level_id: testLevelId,
      activity_id: 99999, // Non-existent activity
      is_completed: false,
      score: 0,
      attempts: 1,
      time_spent_seconds: 0
    };

    expect(createPlayerProgress(testInput)).rejects.toThrow(/activity.*does not exist/i);
  });
});
