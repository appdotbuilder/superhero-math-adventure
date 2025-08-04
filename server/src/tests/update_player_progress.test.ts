
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { gameLevelsTable, gameActivitiesTable, playerProgressTable } from '../db/schema';
import { type UpdatePlayerProgressInput } from '../schema';
import { updatePlayerProgress } from '../handlers/update_player_progress';
import { eq } from 'drizzle-orm';

describe('updatePlayerProgress', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  // Helper to create prerequisite data
  const createTestData = async () => {
    // Create game level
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

    // Create game activity
    const activityResult = await db.insert(gameActivitiesTable)
      .values({
        level_id: levelResult[0].id,
        activity_type: 'multiple_choice',
        question_text: 'Test question',
        correct_answer: 'A',
        options: ['A', 'B', 'C'],
        points: 10,
        difficulty: 'easy'
      })
      .returning()
      .execute();

    // Create player progress record
    const progressResult = await db.insert(playerProgressTable)
      .values({
        player_name: 'Test Player',
        level_id: levelResult[0].id,
        activity_id: activityResult[0].id,
        is_completed: false,
        score: 0,
        attempts: 1,
        time_spent_seconds: 0
      })
      .returning()
      .execute();

    return {
      level: levelResult[0],
      activity: activityResult[0],
      progress: progressResult[0]
    };
  };

  it('should update player progress score', async () => {
    const testData = await createTestData();
    
    const updateInput: UpdatePlayerProgressInput = {
      id: testData.progress.id,
      score: 85
    };

    const result = await updatePlayerProgress(updateInput);

    expect(result.id).toEqual(testData.progress.id);
    expect(result.score).toEqual(85);
    expect(result.is_completed).toEqual(false); // Should remain unchanged
    expect(result.attempts).toEqual(1); // Should remain unchanged
    expect(result.player_name).toEqual('Test Player');
  });

  it('should mark progress as completed and set completed_at', async () => {
    const testData = await createTestData();
    
    const updateInput: UpdatePlayerProgressInput = {
      id: testData.progress.id,
      is_completed: true,
      score: 95
    };

    const result = await updatePlayerProgress(updateInput);

    expect(result.id).toEqual(testData.progress.id);
    expect(result.is_completed).toEqual(true);
    expect(result.score).toEqual(95);
    expect(result.completed_at).toBeInstanceOf(Date);
    expect(result.completed_at).not.toBeNull();
  });

  it('should update multiple fields at once', async () => {
    const testData = await createTestData();
    
    const updateInput: UpdatePlayerProgressInput = {
      id: testData.progress.id,
      is_completed: true,
      score: 75,
      attempts: 3,
      time_spent_seconds: 120
    };

    const result = await updatePlayerProgress(updateInput);

    expect(result.id).toEqual(testData.progress.id);
    expect(result.is_completed).toEqual(true);
    expect(result.score).toEqual(75);
    expect(result.attempts).toEqual(3);
    expect(result.time_spent_seconds).toEqual(120);
    expect(result.completed_at).toBeInstanceOf(Date);
  });

  it('should persist changes to database', async () => {
    const testData = await createTestData();
    
    const updateInput: UpdatePlayerProgressInput = {
      id: testData.progress.id,
      score: 90,
      attempts: 2
    };

    await updatePlayerProgress(updateInput);

    // Verify changes were saved to database
    const savedRecord = await db.select()
      .from(playerProgressTable)
      .where(eq(playerProgressTable.id, testData.progress.id))
      .execute();

    expect(savedRecord).toHaveLength(1);
    expect(savedRecord[0].score).toEqual(90);
    expect(savedRecord[0].attempts).toEqual(2);
    expect(savedRecord[0].player_name).toEqual('Test Player');
  });

  it('should throw error for non-existent progress record', async () => {
    const updateInput: UpdatePlayerProgressInput = {
      id: 99999,
      score: 50
    };

    expect(updatePlayerProgress(updateInput)).rejects.toThrow(/not found/i);
  });

  it('should update only time spent without affecting other fields', async () => {
    const testData = await createTestData();
    
    const updateInput: UpdatePlayerProgressInput = {
      id: testData.progress.id,
      time_spent_seconds: 300
    };

    const result = await updatePlayerProgress(updateInput);

    expect(result.id).toEqual(testData.progress.id);
    expect(result.time_spent_seconds).toEqual(300);
    expect(result.score).toEqual(0); // Should remain unchanged
    expect(result.is_completed).toEqual(false); // Should remain unchanged
    expect(result.attempts).toEqual(1); // Should remain unchanged
  });
});
