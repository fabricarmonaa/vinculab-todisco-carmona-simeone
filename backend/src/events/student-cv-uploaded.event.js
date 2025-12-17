import { getPool } from '../config/db.js';

// Refreshes the read model after a CV upload
export const triggerStudentCvUploaded = async ({ studentId, filePath }) => {
  await getPool().execute(
    `UPDATE student_profile_read
     SET cv_path = ?
     WHERE student_id = ?`,
    [filePath, studentId],
  );
};
