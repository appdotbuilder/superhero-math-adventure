
import { db } from '../db';
import { playerProgressTable } from '../db/schema';
import { type UpdatePlayerProgressInput, type PlayerProgress } from '../schema';
import { eq } from 'drizzle-orm';

export const updatePlayerProgress = async (input: UpdatePlayerProgressInput): Promise<PlayerProgress> => {
  try {
    // First, check if the record exists
    const existingRecord = await db.select()
      .from(playerProgressTable)
      .where(eq(playerProgressTable.id, input.id))
      .execute();

    if (existingRecord.length === 0) {
      throw new Error(`Player progress record with id ${input.id} not found`);
    }

    // Build update object with only provided fields
    const updateData: any = {};
    
    if (input.is_completed !== undefined) {
      updateData.is_completed = input.is_completed;
      // Set completed_at when marking as completed
      if (input.is_completed) {
        updateData.completed_at = new Date();
      }
    }
    
    if (input.score !== undefined) {
      updateData.score = input.score;
    }
    
    if (input.attempts !== undefined) {
      updateData.attempts = input.attempts;
    }
    
    if (input.time_spent_seconds !== undefined) {
      updateData.time_spent_seconds = input.time_spent_seconds;
    }

    // Update the record
    const result = await db.update(playerProgressTable)
      .set(updateData)
      .where(eq(playerProgressTable.id, input.id))
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Player progress update failed:', error);
    throw error;
  }
};
