// src/lib/db.ts
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const db = pool;

// A small helper to execute parameterized queries consistently across the app
// It returns either the result rows (for SELECT) or the result header (for INSERT/UPDATE/DELETE)
export async function executeQuery<T = any>(query: string, params: any[] = []): Promise<T> {
  const [result] = await db.execute(query, params);
  return result as T;
}

// Test the database connection
(async () => {
  try {
    await db.execute('SELECT 1');
    console.log('Database connection successful');
  } catch (error) {
    console.error('Failed to connect to database:', error);
  }
})();