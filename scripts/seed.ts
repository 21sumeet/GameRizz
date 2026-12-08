import { PrismaClient } from "@prisma/client";
import games from "../src/data/games.json";
import cpuTiers from "../src/data/cpu-tiers.json";
import gpuTiers from "../src/data/gpu-tiers.json";

const prisma = new PrismaClient();

async function main() {
  const gameWrites = games.map((game) =>
    prisma.game.upsert({
      where: { id: game.id },
      create: { ...game, steamAppId: game.steamAppId ?? null },
      update: { ...game, steamAppId: game.steamAppId ?? null },
    }),
  );
  await prisma.$transaction(gameWrites);

  const tierTables: [string, Record<string, unknown>][] = [
    ["cpu", cpuTiers],
    ["gpu", gpuTiers],
  ];

  const tiers = tierTables.flatMap(([field, table]) =>
    Object.entries(table)
      .filter(([name, tier]) => !name.startsWith("_") && typeof tier === "number")
      .map(([name, tier]) => ({ field, name, tier: tier as number })),
  );

  await prisma.$transaction(
    tiers.map(({ field, name, tier }) =>
      prisma.hardwareTier.upsert({
        where: { field_name: { field, name } },
        create: { field, name, tier },
        update: { tier },
      }),
    ),
  );

  console.log(`Seeded ${games.length} games and CPU/GPU tier data.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
