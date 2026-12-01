import { getDataSource } from "@/db/data-source";
import { gebruikers } from "@/db/entities/gebruikers";
import type { CreateUserInput } from "@/lib/validation";

async function getUserRepository() {
  const ds = await getDataSource();
  return ds.getRepository(gebruikers);
}

export async function listUsers(limit = 50, offset = 0): Promise<gebruikers[]> {
  const repo = await getUserRepository();
  return repo.find({
    order: { naam: "ASC", gebruiker_id: "ASC" },
    take: limit,
    skip: offset,
  });
}


export async function createUser(input: CreateUserInput): Promise<gebruikers> {
  const repo = await getUserRepository();
  const nieuw = repo.create({ naam: input.naam });
  return repo.save(nieuw);
}
