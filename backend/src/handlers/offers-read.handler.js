import { getOffersQuery } from '../queries/offers/get-offers.query.js';
import { ok, serverError } from '../http/responses.js';

export const offersReadHandler = async (req, res) => {
  try {
    const offers = await getOffersQuery();
    ok(res, offers);
  } catch (error) {
    serverError(res, error.message);
  }
};
