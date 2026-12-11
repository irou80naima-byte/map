import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { nanoid } from 'nanoid';
import Users from '../models/users.js';
import Sessions from '../models/sessions.js';
import Flows from '../models/flows.js';
import Groups from '../models/groups.js';
import { SESSION_COOKIE, hashSessionToken, readSessionToken } from '../middleware/authUtils.js';

const scrypt = promisify(scryptCallback);
const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const publicUser = (user) => ({ id: user.id, email: user.email, name: user.name });

const setSessionCookie = (res, token) => {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_LIFETIME_MS,
  });
};

const createSession = async (user, res) => {
  const token = randomBytes(32).toString('hex');
  await Sessions.create({
    id: hashSessionToken(token),
    userId: user.id,
    expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
  });
  setSessionCookie(res, token);
};

const hashPassword = async (password) => {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
};

const verifyPassword = async (password, storedHash) => {
  const [algorithm, salt, savedKey] = String(storedHash).split('$');
  if (algorithm !== 'scrypt' || !salt || !savedKey) return false;
  const expected = Buffer.from(savedKey, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};

export const register = async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2 || name.length > 80) {
    return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (password.length < 12 || password.length > 256) {
    return res.status(400).json({ message: 'Use a password between 12 and 256 characters.' });
  }

  try {
    const existing = await Users.findOne({ where: { email } });
    if (existing) return res.status(409).json({ message: 'An account with this email already exists.' });

    const user = await Users.create({ id: nanoid(24), name, email, passwordHash: await hashPassword(password) });

    // Optionally assign pre-authentication data to a trusted first account.
    // Set AUTH_OWNER_EMAIL before creating that account; no legacy data is claimed otherwise.
    if (email === String(process.env.AUTH_OWNER_EMAIL || '').trim().toLowerCase()) {
      await Flows.update({ ownerId: user.id }, { where: { ownerId: null } });
      await Groups.update({ ownerId: user.id }, { where: { ownerId: null } });
    }

    await createSession(user, res);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return res.status(500).json({ message: 'Could not create the account.' });
  }
};

export const login = async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' });

  try {
    const user = await Users.findOne({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    await createSession(user, res);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return res.status(500).json({ message: 'Could not sign in right now.' });
  }
};

export const me = (req, res) => res.json({ user: publicUser(req.user) });

export const logout = async (req, res) => {
  try {
    const token = readSessionToken(req);
    if (token && /^[a-f0-9]{64}$/i.test(token)) {
      await Sessions.destroy({ where: { id: hashSessionToken(token) } });
    }
    res.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return res.status(204).end();
  } catch (error) {
    return res.status(500).json({ message: 'Could not sign out right now.' });
  }
};
