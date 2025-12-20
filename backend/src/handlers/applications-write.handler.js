import { badRequest, created, serverError } from '../http/responses.js';
import { createApplicationCommand } from '../commands/applications/create-application.command.js';

export const createApplicationHandler = async (req, res, body, offerId) => {
  if (!offerId) {
    badRequest(res, 'Oferta no encontrada');
    return;
  }
  try {
    const result = await createApplicationCommand({
      offerId,
      studentId: req.user?.ownerId,
      actorId: req.user?.sub,
    });
    created(res, result);
  } catch (error) {
    serverError(res, error.message);
  }
};
