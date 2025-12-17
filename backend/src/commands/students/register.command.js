import { randomBytes, pbkdf2Sync } from 'node:crypto';
import { getConnection } from '../../config/db.js';
import { insertStudent } from '../../repositories/write/student.repository.js';
import { insertUser, findUserByEmail } from '../../repositories/write/user.repository.js';
import { triggerStudentRegistered } from '../../events/student-registered.event.js';

const hashPassword = (password, salt) => pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');

export const registerStudentCommand = async ({ email, password, fullName, phone, portfolioUrl }) => {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new Error('Email already registered');
  }

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const salt = randomBytes(16).toString('hex');
    const passwordHash = `${salt}:${hashPassword(password, salt)}`;

    const userId = await insertUser(conn, { email, passwordHash, role: 'STUDENT' });
    const studentId = await insertStudent(conn, { userId, fullName, phone, portfolioUrl });

    await conn.commit();
    await triggerStudentRegistered({ studentId, fullName, email, portfolioUrl });
    return { studentId, userId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
