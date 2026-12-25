import { findUserByToken } from '../services/authService.js';
import { HttpError } from '../utils/HttpError.js';

export const AUTH_COOKIE = 'keepclose_token';

export async function requireAuth(req, res, next) {
  const token = req.cookies[AUTH_COOKIE];
  const user = token ? await findUserByToken(token) : null;

  if (!user) throw new HttpError(401, 'Please log in');

  req.user = user;
  next();
}
