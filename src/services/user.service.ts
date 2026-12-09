import { getDataSource } from "@/db/data-source";
import { Gebruiker } from "@/db/entities/Gebruiker";
import type { CreateUserInput } from "@/lib/validation";

async function getUserRepository() {
  const ds = await getDataSource();
  return ds.getRepository(Gebruiker);
}

export async function listUsers(limit = 50, offset = 0): Promise<Gebruiker[]> {
  const repo = await getUserRepository();
  return repo.find({
    order: { naam: "ASC", gebruiker_id: "ASC" },
    take: limit,
    skip: offset,
  });
}


export async function createUser(input: CreateUserInput): Promise<Gebruiker> {
  const repo = await getUserRepository();
  const nieuw = repo.create({ naam: input.naam });
  return repo.save(nieuw);
}
