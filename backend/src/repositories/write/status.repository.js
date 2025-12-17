import { getPool } from '../../config/db.js';

export const getStatusIdByCode = async (code) => {
  const [rows] = await getPool().query('SELECT id FROM statuses WHERE code = ? LIMIT 1', [code]);
  return rows[0]?.id || null;
};
