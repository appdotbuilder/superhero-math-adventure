
import { z } from 'zod';

// Game level schema
export const gameLevelSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  superhero_theme: z.string(),
  level_number: z.number().int(),
  skill_type: z.enum(['reading_writing', 'place_value', 'comparing_ordering']),
  min_number: z.number().int(),
  max_number: z.number().int(),
  is_active: z.boolean(),
  created_at: z.coerce.date()
});

export type GameLevel = z.infer<typeof gameLevelSchema>;

// Game activity schema
export const gameActivitySchema = z.object({
  id: z.number(),
  level_id: z.number(),
  activity_type: z.enum(['matching', 'drag_drop', 'multiple_choice']),
  question_text: z.string(),
  correct_answer: z.string(),
  options: z.array(z.string()).nullable(),
  points: z.number().int(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  created_at: z.coerce.date()
});

export type GameActivity = z.infer<typeof gameActivitySchema>;

// Player progress schema
export const playerProgressSchema = z.object({
  id: z.number(),
  player_name: z.string(),
  level_id: z.number(),
  activity_id: z.number(),
  is_completed: z.boolean(),
  score: z.number().int(),
  attempts: z.number().int(),
  time_spent_seconds: z.number().int(),
  completed_at: z.coerce.date().nullable(),
  created_at: z.coerce.date()
});

export type PlayerProgress = z.infer<typeof playerProgressSchema>;

// Superhero theme schema
export const superheroThemeSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  primary_color: z.string(),
  secondary_color: z.string(),
  icon_url: z.string().nullable(),
  background_url: z.string().nullable(),
  power_description: z.string(),
  created_at: z.coerce.date()
});

export type SuperheroTheme = z.infer<typeof superheroThemeSchema>;

// Input schemas for creating records
export const createGameLevelInputSchema = z.object({
  name: z.string(),
  description: z.string(),
  superhero_theme: z.string(),
  level_number: z.number().int().positive(),
  skill_type: z.enum(['reading_writing', 'place_value', 'comparing_ordering']),
  min_number: z.number().int().min(0).max(1000),
  max_number: z.number().int().min(0).max(1000),
  is_active: z.boolean().default(true)
});

export type CreateGameLevelInput = z.infer<typeof createGameLevelInputSchema>;

export const createGameActivityInputSchema = z.object({
  level_id: z.number().int().positive(),
  activity_type: z.enum(['matching', 'drag_drop', 'multiple_choice']),
  question_text: z.string(),
  correct_answer: z.string(),
  options: z.array(z.string()).nullable(),
  points: z.number().int().positive().default(10),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('easy')
});

export type CreateGameActivityInput = z.infer<typeof createGameActivityInputSchema>;

export const createPlayerProgressInputSchema = z.object({
  player_name: z.string(),
  level_id: z.number().int().positive(),
  activity_id: z.number().int().positive(),
  is_completed: z.boolean().default(false),
  score: z.number().int().nonnegative().default(0),
  attempts: z.number().int().positive().default(1),
  time_spent_seconds: z.number().int().nonnegative().default(0)
});

export type CreatePlayerProgressInput = z.infer<typeof createPlayerProgressInputSchema>;

export const createSuperheroThemeInputSchema = z.object({
  name: z.string(),
  description: z.string(),
  primary_color: z.string(),
  secondary_color: z.string(),
  icon_url: z.string().nullable(),
  background_url: z.string().nullable(),
  power_description: z.string()
});

export type CreateSuperheroThemeInput = z.infer<typeof createSuperheroThemeInputSchema>;

// Query input schemas
export const getActivitiesByLevelInputSchema = z.object({
  level_id: z.number().int().positive()
});

export type GetActivitiesByLevelInput = z.infer<typeof getActivitiesByLevelInputSchema>;

export const getPlayerProgressInputSchema = z.object({
  player_name: z.string(),
  level_id: z.number().int().positive().optional()
});

export type GetPlayerProgressInput = z.infer<typeof getPlayerProgressInputSchema>;

export const updatePlayerProgressInputSchema = z.object({
  id: z.number().int().positive(),
  is_completed: z.boolean().optional(),
  score: z.number().int().nonnegative().optional(),
  attempts: z.number().int().positive().optional(),
  time_spent_seconds: z.number().int().nonnegative().optional()
});

export type UpdatePlayerProgressInput = z.infer<typeof updatePlayerProgressInputSchema>;
