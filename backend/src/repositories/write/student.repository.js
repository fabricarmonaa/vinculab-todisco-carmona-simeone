export const insertStudent = async (conn, { fullName, phone, portfolioUrl }) => {
  const [result] = await conn.execute(
    'INSERT INTO students (full_name, phone, portfolio_url) VALUES (?, ?, ?)',
    [fullName, phone, portfolioUrl],
  );
  return result.insertId;
};

export const setStudentCv = async (conn, studentId, cvPath) => {
  await conn.execute(
    'UPDATE students SET cv_path = ? WHERE id = ?',
    [cvPath, studentId],
  );
};
