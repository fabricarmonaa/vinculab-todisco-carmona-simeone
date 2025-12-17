import { getPool } from '../config/db.js';

// Projects application state into the read model for quick queries
export const triggerApplicationCreated = async ({ applicationId, offerId, offerTitle, companyId, studentId, statusName }) => {
  const timestamp = new Date();
  await getPool().execute(
    `INSERT INTO applications_read (application_id, offer_id, student_id, offer_title, company_id, status_name, applied_at, last_updated)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE status_name = VALUES(status_name), last_updated = VALUES(last_updated)`
    , [applicationId, offerId, studentId, offerTitle, companyId, statusName, timestamp, timestamp],
  );
};
