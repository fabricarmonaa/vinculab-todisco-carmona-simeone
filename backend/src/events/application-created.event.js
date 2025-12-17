import { getPool } from '../config/db.js';

export const triggerApplicationCreated = async ({ applicationId, offerId, studentId, statusId }) => {
  await getPool().execute(
    `INSERT INTO applications_read (application_id, offer_id, student_id, status_id, created_at)
     VALUES (?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE status_id = VALUES(status_id)`
    , [applicationId, offerId, studentId, statusId],
  );
};
