import { getPool } from '../config/db.js';

// Projects offers into the read model with denormalized company and status data
export const triggerOfferCreated = async ({ offerId, companyName, title, description, salaryRange, statusName, createdAt }) => {
  await getPool().execute(
    `INSERT INTO offers_read (offer_id, title, description, salary_range, company_name, status_name, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE title = VALUES(title), description = VALUES(description), salary_range = VALUES(salary_range), status_name = VALUES(status_name)`,
    [offerId, title, description, salaryRange, companyName, statusName, createdAt],
  );
};
