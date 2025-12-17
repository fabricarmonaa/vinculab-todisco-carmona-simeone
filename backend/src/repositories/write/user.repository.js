import { getPool } from '../../config/db.js';

export const findUserByEmail = async (email) => {
  const [rows] = await getPool().query(
    'SELECT id, email, password_hash, role, owner_id FROM users WHERE email = ? LIMIT 1',
    [email],
  );
  return rows[0] || null;
};

export const insertUser = async (conn, { email, passwordHash, role, ownerId }) => {
  const [result] = await conn.execute(
    'INSERT INTO users (email, password_hash, role, owner_id) VALUES (?, ?, ?, ?)',
    [email, passwordHash, role, ownerId],
  );
  return result.insertId;
};
