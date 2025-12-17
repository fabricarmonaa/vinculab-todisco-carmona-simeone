// Handles student write operations tied to the normalized actors model
export const insertStudent = async (conn, { userId, studentName, dni, schoolId }) => {
  const [result] = await conn.execute(
    'INSERT INTO students (user_id, student_name, dni, school_id) VALUES (?, ?, ?, ?)',
    [userId, studentName, dni, schoolId],
  );
  return result.insertId;
};

// Stores or updates the CV path inside the curriculum table
export const upsertCurriculum = async (conn, studentId, cvPath) => {
  await conn.execute(
    `INSERT INTO curriculum (student_id, cv_path) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE cv_path = VALUES(cv_path)`,
    [studentId, cvPath],
  );
};
