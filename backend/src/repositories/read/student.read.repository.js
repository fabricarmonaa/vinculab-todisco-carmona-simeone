import { getPool } from '../../config/db.js';

export const getStudentProfileRead = async (studentId) => {
  const [rows] = await getPool().query(
    'SELECT * FROM student_profile_read WHERE student_id = ? LIMIT 1',
    [studentId],
  );
  return rows[0] || null;
};
