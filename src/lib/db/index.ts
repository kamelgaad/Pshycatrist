import "server-only";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

const store = globalThis as unknown as { __db?: Db };

function connect(): Db {
  const url = process.env.DATABASE_URL;
  if (url) {
    return drizzle(postgres(url, { max: Number(process.env.DATABASE_POOL ?? 10), idle_timeout: 30 }), { schema });
  }
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is required in production");
  // Local development needs no install: Postgres runs in-process and saves to .data/
  const client = new PGlite({ dataDir: process.env.PGLITE_DIR ?? ".data/pg", extensions: { btree_gist } });
  return drizzlePglite(client, { schema }) as unknown as Db;
}

/** Connects on first use, so `next build` never needs a database. */
export const db = new Proxy({} as Db, {
  get(_, prop) {
    const real = (store.__db ??= connect());
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
export { schema };
