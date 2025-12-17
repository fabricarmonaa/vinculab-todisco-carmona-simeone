import { getPool } from '../config/db.js';

export const triggerStudentCvUploaded = async ({ studentId, filePath }) => {
  await getPool().execute(
    `UPDATE student_profile_read
     SET cv_path = ?, cv_uploaded_at = NOW()
     WHERE student_id = ?`,
    [filePath, studentId],
  );
};
