
import { serial, text, pgTable, timestamp, integer, boolean, jsonb, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const skillTypeEnum = pgEnum('skill_type', ['reading_writing', 'place_value', 'comparing_ordering']);
export const activityTypeEnum = pgEnum('activity_type', ['matching', 'drag_drop', 'multiple_choice']);
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);

// Superhero themes table
export const superheroThemesTable = pgTable('superhero_themes', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  primary_color: text('primary_color').notNull(),
  secondary_color: text('secondary_color').notNull(),
  icon_url: text('icon_url'),
  background_url: text('background_url'),
  power_description: text('power_description').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Game levels table
export const gameLevelsTable = pgTable('game_levels', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  superhero_theme: text('superhero_theme').notNull(),
  level_number: integer('level_number').notNull(),
  skill_type: skillTypeEnum('skill_type').notNull(),
  min_number: integer('min_number').notNull(),
  max_number: integer('max_number').notNull(),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Game activities table
export const gameActivitiesTable = pgTable('game_activities', {
  id: serial('id').primaryKey(),
  level_id: integer('level_id').notNull(),
  activity_type: activityTypeEnum('activity_type').notNull(),
  question_text: text('question_text').notNull(),
  correct_answer: text('correct_answer').notNull(),
  options: jsonb('options'), // Array of strings stored as JSON
  points: integer('points').notNull().default(10),
  difficulty: difficultyEnum('difficulty').notNull().default('easy'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Player progress table
export const playerProgressTable = pgTable('player_progress', {
  id: serial('id').primaryKey(),
  player_name: text('player_name').notNull(),
  level_id: integer('level_id').notNull(),
  activity_id: integer('activity_id').notNull(),
  is_completed: boolean('is_completed').notNull().default(false),
  score: integer('score').notNull().default(0),
  attempts: integer('attempts').notNull().default(1),
  time_spent_seconds: integer('time_spent_seconds').notNull().default(0),
  completed_at: timestamp('completed_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// Relations
export const gameLevelsRelations = relations(gameLevelsTable, ({ many }) => ({
  activities: many(gameActivitiesTable),
  playerProgress: many(playerProgressTable),
}));

export const gameActivitiesRelations = relations(gameActivitiesTable, ({ one, many }) => ({
  level: one(gameLevelsTable, {
    fields: [gameActivitiesTable.level_id],
    references: [gameLevelsTable.id],
  }),
  playerProgress: many(playerProgressTable),
}));

export const playerProgressRelations = relations(playerProgressTable, ({ one }) => ({
  level: one(gameLevelsTable, {
    fields: [playerProgressTable.level_id],
    references: [gameLevelsTable.id],
  }),
  activity: one(gameActivitiesTable, {
    fields: [playerProgressTable.activity_id],
    references: [gameActivitiesTable.id],
  }),
}));

export const superheroThemesRelations = relations(superheroThemesTable, ({ many }) => ({
  // No direct foreign key, but themes are referenced by name in game levels
}));

// TypeScript types for the table schemas
export type GameLevel = typeof gameLevelsTable.$inferSelect;
export type NewGameLevel = typeof gameLevelsTable.$inferInsert;
export type GameActivity = typeof gameActivitiesTable.$inferSelect;
export type NewGameActivity = typeof gameActivitiesTable.$inferInsert;
export type PlayerProgress = typeof playerProgressTable.$inferSelect;
export type NewPlayerProgress = typeof playerProgressTable.$inferInsert;
export type SuperheroTheme = typeof superheroThemesTable.$inferSelect;
export type NewSuperheroTheme = typeof superheroThemesTable.$inferInsert;

// Export all tables for proper query building
export const tables = {
  gameLevels: gameLevelsTable,
  gameActivities: gameActivitiesTable,
  playerProgress: playerProgressTable,
  superheroThemes: superheroThemesTable,
};
