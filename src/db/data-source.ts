import "reflect-metadata";
import fs from "node:fs";
import path from "node:path";
import { DataSource } from "typeorm";
import { Gebruiker } from "./entities/Gebruiker";
import { Restaurant } from "./entities/Restaurant";
import { Bezoek } from "./entities/Bezoek";
import { IntresseRestaurant } from "./entities/IntresseRestaurant";
import { Rating } from "./entities/Rating";

const databasePath = path.resolve(
  process.cwd(),
  process.env.DATABASE_PATH ?? "./database/platecheck.sqlite",
);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });


export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: databasePath,
  synchronize: true,
  logging: process.env.NODE_ENV === "development",
  entities: [Gebruiker, Restaurant, Bezoek, IntresseRestaurant, Rating],
});

const globalForDb = globalThis as typeof globalThis & {
  __platecheckDataSourcePromise?: Promise<DataSource>;
};


export async function getDataSource(): Promise<DataSource> {
  if (AppDataSource.isInitialized) {
    return AppDataSource;
  }

  if (!globalForDb.__platecheckDataSourcePromise) {
    globalForDb.__platecheckDataSourcePromise = AppDataSource.initialize()
      .then(async (ds) => {
        await ds.query("PRAGMA foreign_keys = ON;");
        return ds;
      })
      .catch((err) => {
        globalForDb.__platecheckDataSourcePromise = undefined;
        throw err;
      });
  }

  return globalForDb.__platecheckDataSourcePromise;
}
