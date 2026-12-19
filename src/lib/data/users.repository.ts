import { prisma } from "@/lib/db/prisma";
import type { User } from "@/types/user";

export interface UpsertUserInput {
  id: string;
  name: string | null;
  email: string | null;
}

/**
 * The only way the app reaches the User table.
 * Keep it an interface so the storage can change without touching callers.
 */
export interface UsersRepository {
  upsertFromClerk(input: UpsertUserInput): Promise<User>;
  findById(id: string): Promise<User | null>;
}

export const usersRepository: UsersRepository = {
  async upsertFromClerk({ id, name, email }) {
    return prisma.user.upsert({
      where: { id },
      create: { id, name, email },
      update: { name, email },
    });
  },

  async findById(id) {
    return prisma.user.findUnique({ where: { id } });
  },
};

export function getUsersRepository(): UsersRepository {
  return usersRepository;
}