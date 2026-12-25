import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';

export const SESSION_SECONDS = 7 * 24 * 60 * 60;

const MONGO_DUPLICATE_KEY = 11000;

// Compared against when an email is unknown, so both cases take equally long
// and response times do not reveal which emails have accounts.
const placeholderHash = bcrypt.hashSync('placeholder', env.bcryptRounds);

export async function registerUser({ password, ...details }) {
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  try {
    return await User.create({ ...details, passwordHash });
  } catch (error) {
    if (error.code === MONGO_DUPLICATE_KEY) {
      const message = 'An account with this email already exists';
      throw new HttpError(409, message, { email: message });
    }
    throw error;
  }
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const matches = await bcrypt.compare(
    password,
    user?.passwordHash ?? placeholderHash,
  );

  if (!user || !matches) {
    throw new HttpError(401, 'Incorrect email or password');
  }
  return user;
}

export function createToken(user) {
  return jwt.sign({}, env.jwtSecret, {
    subject: user.id,
    expiresIn: SESSION_SECONDS,
  });
}

export async function findUserByToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null; // Expired, altered or malformed.
  }
  return User.findById(payload.sub);
}
