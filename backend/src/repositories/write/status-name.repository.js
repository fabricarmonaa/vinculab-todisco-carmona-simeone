import { getPool } from '../../config/db.js';

// Utility lookup to resolve status names from identifiers
export const findStatusNameById = async (statusId) => {
  const [rows] = await getPool().query('SELECT status_name FROM statuses WHERE status_id = ? LIMIT 1', [statusId]);
  return rows[0]?.status_name || null;
};
