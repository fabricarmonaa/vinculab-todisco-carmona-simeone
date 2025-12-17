import { getPool } from '../config/db.js';

// Keeps the student read model aligned after registration
export const triggerStudentRegistered = async ({ studentId, studentName, dni, schoolName }) => {
  await getPool().execute(
    `INSERT INTO student_profile_read (student_id, student_name, dni, school_name, skills, verified, cv_path)
     VALUES (?, ?, ?, ?, '', FALSE, '')
     ON DUPLICATE KEY UPDATE student_name = VALUES(student_name), dni = VALUES(dni), school_name = VALUES(school_name)`,
    [studentId, studentName, dni, schoolName],
  );
};
