require("dotenv").config();
const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("FATAL: DATABASE_URL is missing in environment variables.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  statement_timeout: 10_000,
});

pool.on("error", (err) => {
  console.error("[POSTGRES] Unexpected idle client error:", err);
  process.exit(1);
});

async function query(text, params = []) {
  const start = performance.now();
  const result = await pool.query(text, params);
  const durationMs = performance.now() - start;

  if (durationMs > 100) {
    console.warn(`[SLOW QUERY] (${durationMs.toFixed(2)}ms): ${text}`);
  }
  return result;
}

async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
