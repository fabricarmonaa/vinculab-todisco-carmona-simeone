import { badRequest, created, forbidden, serverError } from '../http/responses.js';
import { createOfferCommand } from '../commands/offers/create-offer.command.js';

export const createOfferHandler = async (req, res, body) => {
  if (!body?.title || !body?.description || !body?.salaryRange) {
    badRequest(res, 'Datos incompletos');
    return;
  }
  if (req.user?.role !== 'COMPANY') {
    forbidden(res, 'Solo empresas pueden crear ofertas');
    return;
  }
  try {
    const result = await createOfferCommand({
      title: body.title,
      description: body.description,
      salaryRange: body.salaryRange,
      companyId: req.user.ownerId,
      actorId: req.user.sub,
    });
    created(res, result);
  } catch (error) {
    serverError(res, error.message);
  }
};
