import type { Game } from "@/types/game";
import { prisma } from "@/lib/db/prisma";
import { createGamesRepository } from "@/lib/data/json/games.json.repository";

/**
 * The only way the app is allowed to reach catalog data.
 * Swap the implementation here when the catalog moves out of JSON.
 */
export interface GamesRepository {
  getAll(): Promise<Game[]>;
  findByName(name: string): Promise<Game | null>;
  findFirstInText(text: string): Promise<Game | null>;

  /** Every game named in `text` (a query can name more than one). */
  findAllInText(text: string): Promise<Game[]>;
}

const globalForCatalog = globalThis as typeof globalThis & {
  gamesPromise?: Promise<Game[]>;
  gamesSearchRepository?: Promise<ReturnType<typeof createGamesRepository>>;
};

async function getCachedGames(): Promise<Game[]> {
  const gamesPromise = (globalForCatalog.gamesPromise ??= prisma.game
    .findMany()
    .then((games) =>
      games.map((game) => ({
        ...game,
        requirements: game.requirements as unknown as Game["requirements"],
      })),
    )
    .catch((error: unknown) => {
      delete globalForCatalog.gamesPromise;
      delete globalForCatalog.gamesSearchRepository;
      throw error;
    }));
  return gamesPromise;
}

async function getSearchRepository() {
  const repositoryPromise = (globalForCatalog.gamesSearchRepository ??= getCachedGames()
    .then(createGamesRepository)
    .catch((error: unknown) => {
      delete globalForCatalog.gamesSearchRepository;
      throw error;
    }));
  return repositoryPromise;
}

export const gamesRepository: GamesRepository = {
  async getAll() {
    return getCachedGames();
  },

  async findByName(name) {
    return (await getSearchRepository()).findByName(name);
  },

  async findFirstInText(text) {
    return (await getSearchRepository()).findFirstInText(text);
  },

  async findAllInText(text) {
    return (await getSearchRepository()).findAllInText(text);
  },
};

export function getGamesRepository(): GamesRepository {
  return gamesRepository;
}