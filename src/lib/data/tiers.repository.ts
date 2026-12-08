import type { TieredField } from "@/types/tier";
import { prisma } from "@/lib/db/prisma";
import { createTiersRepository } from "@/lib/data/json/tiers.json.repository";

/**
 * The only way the app reaches CPU/GPU rank data.
 * Swap the implementation here when the tables move out of JSON.
 */
export interface TiersRepository {
  tierOf(field: TieredField, chipName: string): Promise<number | null>;
  requiredTierOf(field: TieredField, requirement: string): Promise<number | null>;
}

const globalForTierIndexes = globalThis as typeof globalThis & {
  tierRepository?: Promise<ReturnType<typeof createTiersRepository>>;
};

async function getCachedRepository() {
  const repositoryPromise = (globalForTierIndexes.tierRepository ??= prisma.hardwareTier
    .findMany()
    .then((rows) => {
      const tables: Record<TieredField, Record<string, number>> = { cpu: {}, gpu: {} };
      for (const row of rows) {
        if (row.field === "cpu" || row.field === "gpu") tables[row.field][row.name] = row.tier;
      }
      return createTiersRepository(tables);
    })
    .catch((error: unknown) => {
      delete globalForTierIndexes.tierRepository;
      throw error;
    }));
  return repositoryPromise;
}

export const tiersRepository: TiersRepository = {
  async tierOf(field, chipName) {
    return (await getCachedRepository()).tierOf(field, chipName);
  },

  async requiredTierOf(field, requirement) {
    return (await getCachedRepository()).requiredTierOf(field, requirement);
  },
};

export function getTiersRepository(): TiersRepository {
  return tiersRepository;
}