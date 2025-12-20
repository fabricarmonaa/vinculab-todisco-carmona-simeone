import { forbidden, unauthorized } from '../responses.js';
import { verifyToken } from '../../auth/jwt.service.js';

export const requireAuth = (roles = []) => async (req, res) => {
  const header = req.headers.authorization || '';
  const [, token] = header.split(' ');
  if (!token) {
    unauthorized(res);
    return null;
  }

  try {
    const payload = verifyToken(token);
    if (roles.length && !roles.includes(payload.role)) {
      forbidden(res);
      return null;
    }
    req.user = payload;
    return payload;
  } catch (error) {
    unauthorized(res, 'Invalid token');
    return null;
  }
};
