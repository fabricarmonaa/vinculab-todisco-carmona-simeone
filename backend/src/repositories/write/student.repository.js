export const insertStudent = async (conn, { userId, fullName, phone, portfolioUrl, schoolId = null }) => {
  const [result] = await conn.execute(
    'INSERT INTO students (user_id, full_name, phone, portfolio_url, school_id) VALUES (?, ?, ?, ?, ?)',
    [userId, fullName, phone, portfolioUrl, schoolId],
  );
  return result.insertId;
};

export const setStudentCv = async (conn, studentId, cvPath) => {
  await conn.execute(
    'UPDATE students SET cv_path = ? WHERE id = ?',
    [cvPath, studentId],
  );
};
