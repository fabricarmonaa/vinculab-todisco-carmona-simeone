import { getPool } from '../../config/db.js';

// Fetches school metadata to validate FK and reuse display data
export const findSchoolById = async (schoolId) => {
  const [rows] = await getPool().query(
    'SELECT school_id, school_name FROM schools WHERE school_id = ? LIMIT 1',
    [schoolId],
  );
  return rows[0] || null;
};
