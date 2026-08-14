import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const AUTH_SECRET = process.env.AUTH_SECRET || 'meetflow_jwt_secret_key_change_in_production_2026_super_secure';

// JWT Auth Middleware
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, AUTH_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired session token' });
    }
    const user = db.findOne('users', u => u.id === decoded.userId);
    if (!user || user.account_status === 'suspended') {
      return res.status(403).json({ error: 'Account suspended or user not found' });
    }
    req.user = user;
    next();
  });
};

// Admin Guard
export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access privilege required' });
  }
};

// Register Endpoint
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const existingUser = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userId = `usr_${uuidv4().substring(0, 8)}`;
    const now = new Date().toISOString();

    const newUser = {
      id: userId,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'user',
      account_status: 'active',
      profile_image: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4f46e5&color=fff`,
      created_at: now,
      updated_at: now
    };

    db.insert('users', newUser);

    // Initial Profile
    db.insert('profiles', {
      id: `prf_${uuidv4().substring(0, 8)}`,
      user_id: userId,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      language: 'en',
      default_mic: 'default',
      default_cam: 'default',
      notifications_enabled: true
    });

    // Audit log
    db.insert('audit_logs', {
      user_id: userId,
      action: 'USER_REGISTER',
      details: `User registered: ${email}`,
      ip: req.ip || '127.0.0.1'
    });

    const token = jwt.sign({ userId: newUser.id, role: newUser.role }, AUTH_SECRET, { expiresIn: '7d' });

    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({
      user: userWithoutPassword,
      token
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
});

// Login Endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.findOne('users', u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.account_status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by an administrator' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, AUTH_SECRET, { expiresIn: '7d' });

    db.insert('audit_logs', {
      user_id: user.id,
      action: 'USER_LOGIN',
      details: `User logged in: ${email}`,
      ip: req.ip || '127.0.0.1'
    });

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      user: userWithoutPassword,
      token
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

// Google OAuth Mock Login
router.post('/google', async (req, res) => {
  try {
    const { email, name, googleId, image } = req.body;
    let user = db.findOne('users', u => u.email.toLowerCase() === (email || '').toLowerCase());

    if (!user) {
      const userId = `usr_${uuidv4().substring(0, 8)}`;
      const now = new Date().toISOString();
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(uuidv4(), salt);

      user = {
        id: userId,
        name: name || 'Google User',
        email: (email || `google_${googleId}@meetflow.com`).toLowerCase(),
        password: hashedPassword,
        role: 'user',
        account_status: 'active',
        profile_image: image || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Google')}&background=0284c7&color=fff`,
        created_at: now,
        updated_at: now
      };
      db.insert('users', user);

      db.insert('profiles', {
        id: `prf_${uuidv4().substring(0, 8)}`,
        user_id: userId,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        language: 'en',
        default_mic: 'default',
        default_cam: 'default',
        notifications_enabled: true
      });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, AUTH_SECRET, { expiresIn: '7d' });

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      user: userWithoutPassword,
      token
    });
  } catch (err) {
    res.status(500).json({ error: 'Google login failed' });
  }
});

// Get Current User
router.get('/me', authenticateToken, (req, res) => {
  const profile = db.findOne('profiles', p => p.user_id === req.user.id);
  const { password: _, ...userWithoutPassword } = req.user;
  res.json({
    user: userWithoutPassword,
    profile
  });
});

// Update Profile
router.put('/profile', authenticateToken, (req, res) => {
  const { name, timezone, language, default_mic, default_cam, notifications_enabled } = req.body;

  if (name) {
    db.update('users', u => u.id === req.user.id, { name });
  }

  db.update('profiles', p => p.user_id === req.user.id, {
    timezone,
    language,
    default_mic,
    default_cam,
    notifications_enabled
  });

  const updatedUser = db.findOne('users', u => u.id === req.user.id);
  const updatedProfile = db.findOne('profiles', p => p.user_id === req.user.id);
  const { password: _, ...userWithoutPassword } = updatedUser;

  res.json({
    user: userWithoutPassword,
    profile: updatedProfile
  });
});

export default router;
