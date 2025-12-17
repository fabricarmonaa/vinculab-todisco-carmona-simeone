export const insertOffer = async (conn, { title, description, companyId, statusId }) => {
  const [result] = await conn.execute(
    'INSERT INTO offers (title, description, company_id, status_id) VALUES (?, ?, ?, ?)',
    [title, description, companyId, statusId],
  );
  return result.insertId;
};

export const appendOfferHistory = async (conn, { offerId, statusId, changedBy }) => {
  await conn.execute(
    'INSERT INTO offers_history (offer_id, status_id, changed_by) VALUES (?, ?, ?)',
    [offerId, statusId, changedBy],
  );
};
