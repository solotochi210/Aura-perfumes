import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const env = { ...process.env };

if (!env.DIRECT_URL) {
  try {
    process.loadEnvFile(".env");
    if (process.env.DIRECT_URL) env.DIRECT_URL = process.env.DIRECT_URL;
  } catch {
    // Prisma reports a missing connection string itself.
  }
}

// Prisma's migration lock is session-scoped, so run migrations over Neon's direct connection.
if (env.DIRECT_URL) {
  try {
    const url = new URL(env.DIRECT_URL);
    if (url.hostname.endsWith(".neon.tech") && url.hostname.includes("-pooler.")) {
      url.hostname = url.hostname.replace("-pooler.", ".");
      url.searchParams.delete("pgbouncer");
      env.DIRECT_URL = url.toString();
    }
  } catch {
    // Leave unusual connection strings untouched.
  }
}

const result = spawnSync(process.execPath, [require.resolve("prisma/build/index.js"), "migrate", "deploy"], {
  env,
  stdio: "inherit",
});
process.exit(result.status ?? 1);
