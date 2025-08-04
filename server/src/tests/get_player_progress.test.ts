
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { gameLevelsTable, gameActivitiesTable, playerProgressTable } from '../db/schema';
import { type GetPlayerProgressInput } from '../schema';
import { getPlayerProgress } from '../handlers/get_player_progress';

describe('getPlayerProgress', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should get player progress for a specific player', async () => {
    // Create test level
    const levelResult = await db.insert(gameLevelsTable)
      .values({
        name: 'Test Level',
        description: 'A test level',
        superhero_theme: 'Spider-Man',
        level_number: 1,
        skill_type: 'reading_writing',
        min_number: 1,
        max_number: 10,
        is_active: true
      })
      .returning()
      .execute();

    const level = levelResult[0];

    // Create test activity
    const activityResult = await db.insert(gameActivitiesTable)
      .values({
        level_id: level.id,
        activity_type: 'multiple_choice',
        question_text: 'What is 2 + 2?',
        correct_answer: '4',
        options: ['3', '4', '5'],
        points: 10,
        difficulty: 'easy'
      })
      .returning()
      .execute();

    const activity = activityResult[0];

    // Create test player progress records
    await db.insert(playerProgressTable)
      .values([
        {
          player_name: 'Alice',
          level_id: level.id,
          activity_id: activity.id,
          is_completed: true,
          score: 10,
          attempts: 1,
          time_spent_seconds: 30
        },
        {
          player_name: 'Alice',
          level_id: level.id,
          activity_id: activity.id,
          is_completed: false,
          score: 5,
          attempts: 2,
          time_spent_seconds: 45
        },
        {
          player_name: 'Bob',
          level_id: level.id,
          activity_id: activity.id,
          is_completed: true,
          score: 8,
          attempts: 1,
          time_spent_seconds: 25
        }
      ])
      .execute();

    const input: GetPlayerProgressInput = {
      player_name: 'Alice'
    };

    const result = await getPlayerProgress(input);

    // Should return only Alice's progress records
    expect(result).toHaveLength(2);
    result.forEach(progress => {
      expect(progress.player_name).toEqual('Alice');
      expect(progress.level_id).toEqual(level.id);
      expect(progress.activity_id).toEqual(activity.id);
      expect(progress.id).toBeDefined();
      expect(progress.created_at).toBeInstanceOf(Date);
    });

    // Check specific records
    const completedRecord = result.find(p => p.is_completed);
    const incompleteRecord = result.find(p => !p.is_completed);

    expect(completedRecord).toBeDefined();
    expect(completedRecord!.score).toEqual(10);
    expect(completedRecord!.attempts).toEqual(1);
    expect(completedRecord!.time_spent_seconds).toEqual(30);

    expect(incompleteRecord).toBeDefined();
    expect(incompleteRecord!.score).toEqual(5);
    expect(incompleteRecord!.attempts).toEqual(2);
    expect(incompleteRecord!.time_spent_seconds).toEqual(45);
  });

  it('should filter by level when level_id is provided', async () => {
    // Create two test levels
    const level1Result = await db.insert(gameLevelsTable)
      .values({
        name: 'Level 1',
        description: 'First level',
        superhero_theme: 'Spider-Man',
        level_number: 1,
        skill_type: 'reading_writing',
        min_number: 1,
        max_number: 10,
        is_active: true
      })
      .returning()
      .execute();

    const level2Result = await db.insert(gameLevelsTable)
      .values({
        name: 'Level 2',
        description: 'Second level',
        superhero_theme: 'Batman',
        level_number: 2,
        skill_type: 'place_value',
        min_number: 11,
        max_number: 20,
        is_active: true
      })
      .returning()
      .execute();

    const level1 = level1Result[0];
    const level2 = level2Result[0];

    // Create activities for both levels
    const activity1Result = await db.insert(gameActivitiesTable)
      .values({
        level_id: level1.id,
        activity_type: 'multiple_choice',
        question_text: 'Level 1 question',
        correct_answer: 'answer1',
        options: ['answer1', 'answer2'],
        points: 10,
        difficulty: 'easy'
      })
      .returning()
      .execute();

    const activity2Result = await db.insert(gameActivitiesTable)
      .values({
        level_id: level2.id,
        activity_type: 'drag_drop',
        question_text: 'Level 2 question',
        correct_answer: 'answer2',
        options: null,
        points: 15,
        difficulty: 'medium'
      })
      .returning()
      .execute();

    const activity1 = activity1Result[0];
    const activity2 = activity2Result[0];

    // Create progress records for both levels
    await db.insert(playerProgressTable)
      .values([
        {
          player_name: 'Charlie',
          level_id: level1.id,
          activity_id: activity1.id,
          is_completed: true,
          score: 10,
          attempts: 1,
          time_spent_seconds: 20
        },
        {
          player_name: 'Charlie',
          level_id: level2.id,
          activity_id: activity2.id,
          is_completed: false,
          score: 7,
          attempts: 2,
          time_spent_seconds: 40
        }
      ])
      .execute();

    // Test filtering by level_id
    const input: GetPlayerProgressInput = {
      player_name: 'Charlie',
      level_id: level1.id
    };

    const result = await getPlayerProgress(input);

    // Should return only progress for level 1
    expect(result).toHaveLength(1);
    expect(result[0].player_name).toEqual('Charlie');
    expect(result[0].level_id).toEqual(level1.id);
    expect(result[0].activity_id).toEqual(activity1.id);
    expect(result[0].is_completed).toEqual(true);
    expect(result[0].score).toEqual(10);
  });

  it('should return empty array for non-existent player', async () => {
    const input: GetPlayerProgressInput = {
      player_name: 'NonExistentPlayer'
    };

    const result = await getPlayerProgress(input);

    expect(result).toHaveLength(0);
  });

  it('should return empty array when player exists but no progress for specified level', async () => {
    // Create test level and activity
    const levelResult = await db.insert(gameLevelsTable)
      .values({
        name: 'Test Level',
        description: 'A test level',
        superhero_theme: 'Wonder Woman',
        level_number: 1,
        skill_type: 'comparing_ordering',
        min_number: 1,
        max_number: 5,
        is_active: true
      })
      .returning()
      .execute();

    const level = levelResult[0];

    const activityResult = await db.insert(gameActivitiesTable)
      .values({
        level_id: level.id,
        activity_type: 'matching',
        question_text: 'Match the numbers',
        correct_answer: 'matched',
        options: null,
        points: 5,
        difficulty: 'easy'
      })
      .returning()
      .execute();

    const activity = activityResult[0];

    // Create progress for a different level (level.id + 999 which won't exist)
    await db.insert(playerProgressTable)
      .values({
        player_name: 'Dave',
        level_id: level.id,
        activity_id: activity.id,
        is_completed: true,
        score: 5,
        attempts: 1,
        time_spent_seconds: 15
      })
      .execute();

    // Query for progress on a non-existent level
    const input: GetPlayerProgressInput = {
      player_name: 'Dave',
      level_id: 9999 // Non-existent level
    };

    const result = await getPlayerProgress(input);

    expect(result).toHaveLength(0);
  });
});
