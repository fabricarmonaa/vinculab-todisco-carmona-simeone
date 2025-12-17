import { getConnection } from '../../config/db.js';
import { getStatusIdByCode } from '../../repositories/write/status.repository.js';
import { insertApplication, appendApplicationHistory } from '../../repositories/write/application.repository.js';
import { triggerApplicationCreated } from '../../events/application-created.event.js';

export const createApplicationCommand = async ({ offerId, studentId, actorId }) => {
  const statusId = await getStatusIdByCode('SUBMITTED');
  if (!statusId) {
    throw new Error('Missing SUBMITTED status');
  }

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    const applicationId = await insertApplication(conn, { offerId, studentId, statusId });
    await appendApplicationHistory(conn, { applicationId, statusId, changedBy: actorId });
    await conn.commit();
    await triggerApplicationCreated({ applicationId, offerId, studentId, statusId });
    return { applicationId };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
