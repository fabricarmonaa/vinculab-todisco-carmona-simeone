import { getPool } from '../../config/db.js';

export const listOffersRead = async () => {
  const [rows] = await getPool().query('SELECT * FROM offers_read ORDER BY created_at DESC LIMIT 100');
  return rows;
};
