// Write-only repository for application aggregate
export const insertApplication = async (conn, { offerId, studentId }) => {
  const [result] = await conn.execute(
    'INSERT INTO applications (offer_id, student_id) VALUES (?, ?)',
    [offerId, studentId],
  );
  return result.insertId;
};

export const appendApplicationHistory = async (conn, { applicationId, statusId, changedBy }) => {
  await conn.execute(
    'INSERT INTO application_history (application_id, new_status_id, changed_by_user_id) VALUES (?, ?, ?)',
    [applicationId, statusId, changedBy],
  );
};
