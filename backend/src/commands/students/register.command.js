import { randomBytes, pbkdf2Sync } from 'node:crypto';
import { getConnection } from '../../config/db.js';
import {
  insertUser,
  insertUserEmail,
  insertUserPhone,
  insertUserRole,
  findUserByEmail,
  findRoleIdByName,
} from '../../repositories/write/user.repository.js';
import { insertStudent } from '../../repositories/write/student.repository.js';
import { triggerStudentRegistered } from '../../events/student-registered.event.js';
import { findSchoolById } from '../../repositories/write/school.repository.js';

const hashPassword = (password, salt) => pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');

// Registers a student with atomic user, contact, role, and profile projections
export const registerStudentCommand = async ({ email, password, studentName, dni, schoolId, phone }) => {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new Error('Email already registered');
  }

  const school = await findSchoolById(schoolId);
  if (!school) {
    throw new Error('School not found');
  }

  const roleId = await findRoleIdByName('STUDENT');
  if (!roleId) {
    throw new Error('Role STUDENT missing');
  }

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const salt = randomBytes(16).toString('hex');
    const passwordHash = `${salt}:${hashPassword(password, salt)}`;

    const userId = await insertUser(conn, { passwordHash });
    await insertUserEmail(conn, { userId, email });
    await insertUserRole(conn, { userId, roleId });
    await insertUserPhone(conn, { userId, phone });

    const studentId = await insertStudent(conn, { userId, studentName, dni, schoolId });

    await conn.commit();

    await triggerStudentRegistered({
      studentId,
      studentName,
      dni,
      schoolName: school.school_name,
    });

    return { studentId, userId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
