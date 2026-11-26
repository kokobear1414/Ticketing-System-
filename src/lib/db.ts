import mysql from "mysql2/promise";
import type { Pool, PoolConnection, ResultSetHeader } from "mysql2/promise";
import { connection } from "next/server";

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { pool?: Pool };

function createPool() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    // Return DATETIME columns as "YYYY-MM-DD HH:mm:ss" strings (no timezone conversion).
    dateStrings: true,
  });
  pool.pool.on("connection", (conn) => {
    conn.query(`SET time_zone = '${process.env.DB_TIMEZONE ?? "+08:00"}'`);
  });
  return pool;
}

const pool = globalForDb.pool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;

type Params = (string | number | boolean | null)[];

// connection() marks DB access as request-time so it is never run during prerendering.
export async function query<T>(sql: string, params: Params = []): Promise<T[]> {
  await connection();
  const [rows] = await pool.query(sql, params);
  return rows as T[];
}

export async function queryOne<T>(sql: string, params: Params = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(sql: string, params: Params = []): Promise<ResultSetHeader> {
  await connection();
  const [result] = await pool.query<ResultSetHeader>(sql, params);
  return result;
}

// Runs fn inside a transaction; rolls back if it throws.
export async function transaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  await connection();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export default pool;
