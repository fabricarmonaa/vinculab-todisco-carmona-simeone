import { listOffersRead } from '../../repositories/read/offer.read.repository.js';

export const getOffersQuery = async () => listOffersRead();
