import { getPool } from '../../config/db.js';

// Retrieves a user with role and owner context by primary email
export const findUserByEmail = async (email) => {
  const [rows] = await getPool().query(
    `SELECT u.user_id, u.password_hash, r.role_name,
            CASE
              WHEN r.role_name = 'STUDENT' THEN s.student_id
              WHEN r.role_name = 'COMPANY' THEN c.company_id
              WHEN r.role_name = 'SCHOOL' THEN sc.school_id
            END AS owner_id
     FROM user_emails e
     INNER JOIN users u ON u.user_id = e.user_id
     LEFT JOIN user_roles ur ON ur.user_id = u.user_id
     LEFT JOIN roles r ON r.role_id = ur.role_id
     LEFT JOIN students s ON s.user_id = u.user_id
     LEFT JOIN companies c ON c.user_id = u.user_id
     LEFT JOIN schools sc ON sc.user_id = u.user_id
     WHERE e.email = ?
     LIMIT 1`,
    [email],
  );
  return rows[0] || null;
};

// Persists base user credentials row
export const insertUser = async (conn, { passwordHash }) => {
  const [result] = await conn.execute(
    'INSERT INTO users (password_hash) VALUES (?)',
    [passwordHash],
  );
  return result.insertId;
};

// Attaches an email to the user atomically
export const insertUserEmail = async (conn, { userId, email }) => {
  await conn.execute('INSERT INTO user_emails (user_id, email) VALUES (?, ?)', [userId, email]);
};

// Adds a phone number if provided
export const insertUserPhone = async (conn, { userId, phone }) => {
  if (!phone) return;
  await conn.execute('INSERT INTO user_phones (user_id, phone) VALUES (?, ?)', [userId, phone]);
};

// Assigns a role to the user using the catalogue table
export const insertUserRole = async (conn, { userId, roleId }) => {
  await conn.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, roleId]);
};

// Resolves role identifiers by name for validation and reuse
export const findRoleIdByName = async (roleName) => {
  const [rows] = await getPool().query('SELECT role_id FROM roles WHERE role_name = ? LIMIT 1', [roleName]);
  return rows[0]?.role_id || null;
};
