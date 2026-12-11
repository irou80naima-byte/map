import Users from '../models/users.js';
import Sessions from '../models/sessions.js';
import { hashSessionToken, readSessionToken } from './authUtils.js';

export const requireAuth = async (req, res, next) => {
  try {
    const token = readSessionToken(req);
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(401).json({ message: 'Please sign in to continue.' });
    }

    const session = await Sessions.findByPk(hashSessionToken(token));
    if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
      if (session) await session.destroy();
      return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
    }

    const user = await Users.findByPk(session.userId, { attributes: ['id', 'email', 'name'] });
    if (!user) {
      await session.destroy();
      return res.status(401).json({ message: 'Please sign in to continue.' });
    }

    req.user = user;
    req.session = session;
    return next();
  } catch (error) {
    return res.status(500).json({ message: 'Unable to verify the session.' });
  }
};
