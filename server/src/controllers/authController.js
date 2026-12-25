import { env } from '../config/env.js';
import { AUTH_COOKIE } from '../middleware/requireAuth.js';
import {
  SESSION_SECONDS,
  authenticateUser,
  createToken,
  registerUser,
} from '../services/authService.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.isProduction,
};

function startSession(res, user) {
  res.cookie(AUTH_COOKIE, createToken(user), {
    ...cookieOptions,
    maxAge: SESSION_SECONDS * 1000,
  });
}

export async function register(req, res) {
  const user = await registerUser(req.body);
  startSession(res, user);
  res.status(201).json({ user: user.toPublic() });
}

export async function login(req, res) {
  const user = await authenticateUser(req.body);
  startSession(res, user);
  res.json({ user: user.toPublic() });
}

export function logout(req, res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
  res.status(204).end();
}

export function getCurrentUser(req, res) {
  res.json({ user: req.user.toPublic() });
}
