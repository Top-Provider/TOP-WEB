export function databaseConfig(env: NodeJS.ProcessEnv = process.env) {
  const common = {
    max: 10, idleTimeoutMillis: 10000, connectionTimeoutMillis: 5000,
    // Pooled connections can die silently (tunnels, NAT, DB restarts). Keep-alives detect that, and the timeouts make a stuck
    // query fail in seconds (the page shows an error) instead of spinning until the browser is refreshed.
    keepAlive: true, keepAliveInitialDelayMillis: 10000, query_timeout: 20000, statement_timeout: 20000,
    ssl: env.DB_SSL === "true" ? { rejectUnauthorized: true } : false as const,
  };
  if (env.DB_PASSWORD !== undefined && env.DB_NAME) return {
    ...common, host: env.DB_HOST || "localhost", port: Number(env.DB_PORT || 15432),
    user: env.DB_USER || "claim", password: env.DB_PASSWORD, database: env.DB_NAME,
  };
  if (env.DATABASE_URL) return { ...common, connectionString: env.DATABASE_URL };
  throw new Error("Configure DATABASE_URL or DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME");
}
