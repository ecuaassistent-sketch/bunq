import "server-only";
import { Pool } from "pg";

// Single shared pool, reused across hot-reloads in development.
const globalForPg = globalThis as unknown as { bunqPgPool?: Pool };

export const pool =
  globalForPg.bunqPgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForPg.bunqPgPool = pool;
