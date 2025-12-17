import { getPool } from '../config/db.js';

export const triggerOfferCreated = async ({ offerId, companyId, title, description, statusId }) => {
  await getPool().execute(
    `INSERT INTO offers_read (offer_id, company_id, title, description, status_id, created_at)
     VALUES (?, ?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), status_id = VALUES(status_id)`
    , [offerId, companyId, title, description, statusId],
  );
};
