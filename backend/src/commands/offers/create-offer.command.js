import { getConnection } from '../../config/db.js';
import { getStatusId } from '../../repositories/write/status.repository.js';
import { insertOffer, appendOfferHistory, findOfferSummary } from '../../repositories/write/offer.repository.js';
import { triggerOfferCreated } from '../../events/offer-created.event.js';
import { findCompanyById } from '../../repositories/write/company.repository.js';
import { findStatusNameById } from '../../repositories/write/status-name.repository.js';

// Transactionally creates an offer, seeds its initial status, and projects it to the read model

export const createOfferCommand = async ({ title, description, salaryRange, companyId, actorId }) => {
  const statusId = await getStatusId('PUBLISHED', 'OFFER');
  if (!statusId) {
    throw new Error('Missing PUBLISHED offer status');
  }

  const company = await findCompanyById(companyId);
  if (!company) {
    throw new Error('Company not found');
  }

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const offerId = await insertOffer(conn, { title, description, salaryRange, companyId });
    await appendOfferHistory(conn, { offerId, statusId, changedBy: actorId, reason: 'Offer published' });
    await conn.commit();

    const statusName = await findStatusNameById(statusId);
    const offer = await findOfferSummary(offerId);
    await triggerOfferCreated({
      offerId,
      companyName: company.company_name,
      title: offer.title,
      description,
      salaryRange: offer.salary_range,
      statusName,
      createdAt: offer.created_at,
    });
    return { offerId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
