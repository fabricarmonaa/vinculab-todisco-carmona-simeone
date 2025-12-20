import { pbkdf2Sync } from 'node:crypto';
import { findUserByEmail } from '../repositories/write/user.repository.js';
import { generateToken } from './jwt.service.js';

const verifyPassword = (password, hash) => {
  const [salt, stored] = hash.split(':');
  const computed = pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  return stored === computed;
};

export const loginCommand = async ({ email, password }) => {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }
  if (!verifyPassword(password, user.password_hash)) {
    throw new Error('Invalid credentials');
  }
  const token = generateToken({ sub: user.user_id, role: user.role_name, ownerId: user.owner_id });
  return { token, role: user.role_name, ownerId: user.owner_id };
};
