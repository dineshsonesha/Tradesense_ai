import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Watchlist } from '../models/Watchlist.js';
import { Setting } from '../models/Setting.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'tradesense_super_secret_jwt_key_2026_xyz', {
    expiresIn: '30d',
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
    });

    if (user) {
      // Seed default watchlist for new user
      const defaultPairs = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];
      await Promise.all(
        defaultPairs.map((symbol) =>
          Watchlist.create({
            userId: user._id,
            symbol,
            exchange: 'BINANCE',
          }).catch(() => {})
        )
      );

      // Create default settings
      await Setting.create({
        userId: user._id,
        defaultSymbol: 'BTCUSDT',
        defaultTimeframe: '15m',
        riskTolerance: 'MEDIUM',
      }).catch(() => {});

      return res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user && (await user.matchPassword(password))) {
      return res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
