export const insertApplication = async (conn, { offerId, studentId, statusId }) => {
  const [result] = await conn.execute(
    'INSERT INTO applications (offer_id, student_id, status_id) VALUES (?, ?, ?)',
    [offerId, studentId, statusId],
  );
  return result.insertId;
};

export const appendApplicationHistory = async (conn, { applicationId, statusId, changedBy }) => {
  await conn.execute(
    'INSERT INTO applications_history (application_id, status_id, changed_by) VALUES (?, ?, ?)',
    [applicationId, statusId, changedBy],
  );
};
