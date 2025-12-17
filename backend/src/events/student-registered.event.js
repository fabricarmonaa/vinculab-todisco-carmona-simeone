import { getPool } from '../config/db.js';

export const triggerStudentRegistered = async ({ studentId, fullName, email, portfolioUrl }) => {
  await getPool().execute(
    `INSERT INTO student_profile_read (student_id, full_name, email, portfolio_url, cv_path, verification_status)
     VALUES (?, ?, ?, ?, NULL, 'UNVERIFIED')
     ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), email = VALUES(email), portfolio_url = VALUES(portfolio_url)`
    , [studentId, fullName, email, portfolioUrl],
  );
};
