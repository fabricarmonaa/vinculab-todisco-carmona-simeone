import { getPool } from '../../config/db.js';

export const findUserByEmail = async (email) => {
  const [rows] = await getPool().query(
    `SELECT u.id, u.email, u.password_hash, u.role,
            CASE
              WHEN u.role = 'STUDENT' THEN s.id
              WHEN u.role = 'COMPANY' THEN c.id
              WHEN u.role = 'SCHOOL' THEN sc.id
            END AS owner_id
     FROM users u
     LEFT JOIN students s ON s.user_id = u.id
     LEFT JOIN companies c ON c.user_id = u.id
     LEFT JOIN schools sc ON sc.user_id = u.id
     WHERE u.email = ?
     LIMIT 1`,
    [email],
  );
  return rows[0] || null;
};

export const insertUser = async (conn, { email, passwordHash, role }) => {
  const [result] = await conn.execute(
    'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
    [email, passwordHash, role],
  );
  return result.insertId;
};
