import { getPool } from '../../config/db.js';

// Retrieves company data to enrich read models and validate ownership
export const findCompanyById = async (companyId) => {
  const [rows] = await getPool().query(
    'SELECT company_id, company_name FROM companies WHERE company_id = ? LIMIT 1',
    [companyId],
  );
  return rows[0] || null;
};
