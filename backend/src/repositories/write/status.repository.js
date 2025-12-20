import { getPool } from '../../config/db.js';

// Resolves status identifiers by name and category (offer/application/verification)
export const getStatusId = async (statusName, statusCategory) => {
  const [rows] = await getPool().query(
    'SELECT status_id FROM statuses WHERE status_name = ? AND status_category = ? LIMIT 1',
    [statusName, statusCategory],
  );
  return rows[0]?.status_id || null;
};
