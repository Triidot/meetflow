import express from 'express';
import { db } from './db.js';
import { authenticateToken, requireAdmin } from './auth.js';

const router = express.Router();

// Apply auth & admin guards to all routes in admin router
router.use(authenticateToken);
router.use(requireAdmin);

// Dashboard Analytics & Stats Overview
router.get('/stats', (req, res) => {
  try {
    const users = db.getCollection('users');
    const meetings = db.getCollection('meetings');
    const logs = db.getCollection('audit_logs');

    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.account_status === 'active').length;
    const suspendedUsers = users.filter(u => u.account_status === 'suspended').length;

    const liveMeetings = meetings.filter(m => m.status === 'live').length;
    const completedMeetings = meetings.filter(m => m.status === 'completed').length;
    const scheduledMeetings = meetings.filter(m => m.status === 'scheduled').length;
    const totalMeetings = meetings.length;

    const avgDuration = meetings.length > 0
      ? Math.round(meetings.reduce((acc, curr) => acc + (curr.duration || 30), 0) / meetings.length)
      : 30;

    res.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        newToday: users.filter(u => u.created_at && u.created_at.startsWith(new Date().toISOString().split('T')[0])).length
      },
      meetings: {
        total: totalMeetings,
        live: liveMeetings,
        completed: completedMeetings,
        scheduled: scheduledMeetings,
        avgDuration
      },
      system: {
        status: 'Healthy',
        mediaService: 'Online (WebRTC SFU Adapter Active)',
        socketServer: 'Connected',
        uptime: process.uptime()
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate admin statistics' });
  }
});

// User Management List
router.get('/users', (req, res) => {
  const users = db.getCollection('users');
  const sanitized = users.map(({ password, ...u }) => {
    const meetingCount = db.findMany('meetings', m => m.host_id === u.id).length;
    return {
      ...u,
      meeting_count: meetingCount
    };
  });
  res.json(sanitized);
});

// Suspend User
router.post('/users/:id/suspend', (req, res) => {
  const userId = req.params.id;
  const user = db.findOne('users', u => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (user.role === 'admin') {
    return res.status(400).json({ error: 'Cannot suspend administrator accounts' });
  }

  db.update('users', u => u.id === userId, { account_status: 'suspended' });

  db.insert('audit_logs', {
    user_id: req.user.id,
    action: 'SUSPEND_USER',
    details: `Admin suspended user account: ${user.email}`,
    ip: req.ip || '127.0.0.1'
  });

  res.json({ success: true, message: `User ${user.email} suspended successfully` });
});

// Reactivate User
router.post('/users/:id/reactivate', (req, res) => {
  const userId = req.params.id;
  const user = db.findOne('users', u => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.update('users', u => u.id === userId, { account_status: 'active' });

  db.insert('audit_logs', {
    user_id: req.user.id,
    action: 'REACTIVATE_USER',
    details: `Admin reactivated user account: ${user.email}`,
    ip: req.ip || '127.0.0.1'
  });

  res.json({ success: true, message: `User ${user.email} reactivated successfully` });
});

// Audit Logs
router.get('/logs', (req, res) => {
  const logs = db.getCollection('audit_logs');
  // Return recent 50 logs reverse ordered
  const sorted = [...logs].reverse().slice(0, 50);
  res.json(sorted);
});

export default router;
