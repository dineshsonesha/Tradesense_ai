import jwt from 'jsonwebtoken';
import { createClerkClient, verifyToken } from '@clerk/backend';
import { User } from '../models/User.js';

const getClerkUser = async (token) => {
  if (!process.env.CLERK_SECRET_KEY) return null;

  const claims = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
  if (!claims?.sub) return null;

  const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
  const clerkUser = await clerkClient.users.getUser(claims.sub);
  const email = clerkUser.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (!email) return null;

  let user = await User.findOne({ $or: [{ clerkId: claims.sub }, { email }] });
  if (!user) {
    user = await User.create({
      clerkId: claims.sub,
      name: clerkUser.fullName || clerkUser.username || email.split('@')[0],
      email,
      password: `clerk_${claims.sub}`,
    });
  } else if (!user.clerkId) {
    user.clerkId = claims.sub;
    await user.save();
  }

  return user;
};

const authenticateToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tradesense_super_secret_jwt_key_2026_xyz');
    const user = await User.findById(decoded.id).select('-password');
    if (user) return user;
  } catch {
    // Try Clerk verification below for Clerk session tokens.
  }

  return getClerkUser(token);
};

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      req.user = await authenticateToken(token);
      if (req.user) return next();
      return res.status(401).json({ message: 'User not found' });
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

export const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      req.user = await authenticateToken(token);
    } catch (e) {
      // Ignored for optional auth
    }
  }
  next();
};
