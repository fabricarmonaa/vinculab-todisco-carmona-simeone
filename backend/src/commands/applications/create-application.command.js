import { getConnection } from '../../config/db.js';
import { getStatusId } from '../../repositories/write/status.repository.js';
import { insertApplication, appendApplicationHistory } from '../../repositories/write/application.repository.js';
import { triggerApplicationCreated } from '../../events/application-created.event.js';
import { findOfferSummary } from '../../repositories/write/offer.repository.js';
import { findStatusNameById } from '../../repositories/write/status-name.repository.js';

// Transactionally records an application, initializes its workflow, and denormalizes the read model
export const createApplicationCommand = async ({ offerId, studentId, actorId }) => {
  const statusId = await getStatusId('PENDING', 'APPLICATION');
  if (!statusId) {
    throw new Error('Missing PENDING application status');
  }

  const offer = await findOfferSummary(offerId);
  if (!offer) {
    throw new Error('Offer not found');
  }

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const applicationId = await insertApplication(conn, { offerId, studentId });
    await appendApplicationHistory(conn, { applicationId, statusId, changedBy: actorId });
    await conn.commit();

    const statusName = await findStatusNameById(statusId);
    await triggerApplicationCreated({
      applicationId,
      offerId,
      offerTitle: offer.title,
      companyId: offer.company_id,
      studentId,
      statusName,
    });
    return { applicationId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
