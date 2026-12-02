import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & { agrimarketSql?: ReturnType<typeof postgres> };

export function db() {
  if (!databaseUrl) throw new Error("DATABASE_URL is not configured");
  if (!globalForDb.agrimarketSql) {
    globalForDb.agrimarketSql = postgres(databaseUrl, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
      ssl: databaseUrl.includes("localhost") ? false : "require",
    });
  }
  return globalForDb.agrimarketSql;
}
