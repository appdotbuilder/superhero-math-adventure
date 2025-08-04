
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';

// Import schemas
import {
  createGameLevelInputSchema,
  createGameActivityInputSchema,
  createPlayerProgressInputSchema,
  createSuperheroThemeInputSchema,
  getActivitiesByLevelInputSchema,
  getPlayerProgressInputSchema,
  updatePlayerProgressInputSchema
} from './schema';

// Import handlers
import { createGameLevel } from './handlers/create_game_level';
import { getGameLevels } from './handlers/get_game_levels';
import { createGameActivity } from './handlers/create_game_activity';
import { getActivitiesByLevel } from './handlers/get_activities_by_level';
import { createPlayerProgress } from './handlers/create_player_progress';
import { getPlayerProgress } from './handlers/get_player_progress';
import { updatePlayerProgress } from './handlers/update_player_progress';
import { createSuperheroTheme } from './handlers/create_superhero_theme';
import { getSuperheroThemes } from './handlers/get_superhero_themes';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Game Level routes
  createGameLevel: publicProcedure
    .input(createGameLevelInputSchema)
    .mutation(({ input }) => createGameLevel(input)),
  
  getGameLevels: publicProcedure
    .query(() => getGameLevels()),

  // Game Activity routes
  createGameActivity: publicProcedure
    .input(createGameActivityInputSchema)
    .mutation(({ input }) => createGameActivity(input)),
  
  getActivitiesByLevel: publicProcedure
    .input(getActivitiesByLevelInputSchema)
    .query(({ input }) => getActivitiesByLevel(input)),

  // Player Progress routes
  createPlayerProgress: publicProcedure
    .input(createPlayerProgressInputSchema)
    .mutation(({ input }) => createPlayerProgress(input)),
  
  getPlayerProgress: publicProcedure
    .input(getPlayerProgressInputSchema)
    .query(({ input }) => getPlayerProgress(input)),
  
  updatePlayerProgress: publicProcedure
    .input(updatePlayerProgressInputSchema)
    .mutation(({ input }) => updatePlayerProgress(input)),

  // Superhero Theme routes
  createSuperheroTheme: publicProcedure
    .input(createSuperheroThemeInputSchema)
    .mutation(({ input }) => createSuperheroTheme(input)),
  
  getSuperheroThemes: publicProcedure
    .query(() => getSuperheroThemes()),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();
