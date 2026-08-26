import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

// Next.js loads .env.local automatically, drizzle-kit does not.
// process.loadEnvFile is built into Node, so no dotenv dependency is needed.
for (const envFile of ['.env.local', '.env']) {
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
    break;
  }
}

if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.'
  );
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
  verbose: true,
  strict: true,
});
