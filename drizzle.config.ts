import type { Config } from "drizzle-kit";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  driver: "pg",
  schema: "./app/db/schema.ts",
  out: "./app/db/migrations",
  dbCredentials: {
    connectionString: process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/fifty_flowers",
  },
} satisfies Config);
