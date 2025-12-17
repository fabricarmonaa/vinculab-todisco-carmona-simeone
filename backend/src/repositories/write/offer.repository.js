// Write-only repository for offer aggregates
import { getPool } from '../../config/db.js';

export const insertOffer = async (conn, { title, description, salaryRange, companyId }) => {
  const [result] = await conn.execute(
    'INSERT INTO offers (title, description, salary_range, company_id) VALUES (?, ?, ?, ?)',
    [title, description, salaryRange, companyId],
  );
  return result.insertId;
};

export const appendOfferHistory = async (conn, { offerId, statusId, changedBy, reason }) => {
  await conn.execute(
    'INSERT INTO offer_history (offer_id, new_status_id, changed_by_user_id, reason) VALUES (?, ?, ?, ?)',
    [offerId, statusId, changedBy, reason],
  );
};

// Lightweight offer snapshot for read model updates
export const findOfferSummary = async (offerId) => {
  const [rows] = await getPool().query(
    'SELECT offer_id, title, salary_range, company_id, created_at FROM offers WHERE offer_id = ? LIMIT 1',
    [offerId],
  );
  return rows[0] || null;
};
