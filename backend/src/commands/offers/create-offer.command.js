import { getConnection } from '../../config/db.js';
import { getStatusIdByCode } from '../../repositories/write/status.repository.js';
import { insertOffer, appendOfferHistory } from '../../repositories/write/offer.repository.js';
import { triggerOfferCreated } from '../../events/offer-created.event.js';

export const createOfferCommand = async ({ title, description, companyId, actorId }) => {
  const statusId = await getStatusIdByCode('PUBLISHED');
  if (!statusId) {
    throw new Error('Missing PUBLISHED status');
  }

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const offerId = await insertOffer(conn, { title, description, companyId, statusId });
    await appendOfferHistory(conn, { offerId, statusId, changedBy: actorId });
    await conn.commit();
    await triggerOfferCreated({ offerId, companyId, title, description, statusId });
    return { offerId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
