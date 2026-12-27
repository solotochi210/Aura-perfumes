import { Prisma, PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaUrl?: string;
};

const DATABASE_READ_TIMEOUT_MS = 6_000;
const BUILD_READ_TIMEOUT_MS = 30_000;

const inFlight = new Map<string, Promise<unknown>>();

/** Shares one pending read between concurrent callers, such as pages rendered together during a build. */
export function shareInFlight<T>(key: string, query: () => Promise<T>): Promise<T> {
  const pending = inFlight.get(key) as Promise<T> | undefined;
  if (pending) return pending;
  const next = query().finally(() => inFlight.delete(key));
  inFlight.set(key, next);
  return next;
}

function databaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  const extras: [string, string][] = [
    ["connect_timeout", "5"],
    ["pool_timeout", "15"],
    ["connection_limit", "5"],
  ];
  if (raw.includes("-pooler") && !raw.includes("pgbouncer=")) {
    extras.unshift(["pgbouncer", "true"]);
  }
  return extras.reduce((current, [key, value]) => {
    if (current.includes(`${key}=`)) return current;
    return `${current}${current.includes("?") ? "&" : "?"}${key}=${value}`;
  }, raw);
}

const url = databaseUrl();

if (globalForPrisma.prisma && globalForPrisma.prismaUrl !== url) {
  void globalForPrisma.prisma.$disconnect();
  globalForPrisma.prisma = undefined;
}

export const db =
  globalForPrisma.prisma ??
  (url ? new PrismaClient({ datasources: { db: { url } } }) : new PrismaClient());

export const DB_TRANSACTION = { maxWait: 15_000, timeout: 20_000 } as const;

export function dbTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
  return db.$transaction(fn, DB_TRANSACTION);
}

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
  globalForPrisma.prismaUrl = url;
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function isDatabaseUnavailable(error: unknown) {
  if (!(error instanceof Error)) return false;
  const code = "code" in error ? String(error.code) : "";
  return (
    error.name === "PrismaClientInitializationError" ||
    code === "P1001" ||
    code === "P1017" ||
    error.message.includes("Can't reach database server") ||
    error.message.includes("ECONNREFUSED") ||
    error.message.toLowerCase().includes("timed out")
  );
}

export async function withDatabase<T>(fallback: T, query: () => Promise<T>): Promise<T> {
  if (!isDatabaseConfigured()) return fallback;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      query(),
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          reject(Object.assign(new Error("Database query timed out"), { code: "P1001" }));
        }, process.env.NEXT_PHASE === "phase-production-build" ? BUILD_READ_TIMEOUT_MS : DATABASE_READ_TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    if (!isDatabaseUnavailable(error)) throw error;
    console.warn("Database is unreachable. Continuing without live data.");
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
