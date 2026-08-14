import express from 'express';
import { db } from './db.js';
import { authenticateToken } from './auth.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Helper to generate secure non-sequential meeting codes (e.g. meet-8a2b-9c4d-1e3f)
const generateMeetingCode = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const chunk = (len) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `meet-${chunk(4)}-${chunk(4)}-${chunk(4)}`;
};

// Create Meeting (Instant or Scheduled)
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      title,
      description = '',
      scheduled_date,
      start_time,
      duration = 30,
      timezone = 'UTC',
      password = '',
      waiting_room = true,
      participant_mic_enabled = true,
      participant_cam_enabled = true,
      is_instant = false
    } = req.body;

    if (!title && !is_instant) {
      return res.status(400).json({ error: 'Meeting title is required' });
    }

    const meeting_code = generateMeetingCode();
    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const currentTime = now.substring(11, 16);

    const meetingId = `mtg_${uuidv4().substring(0, 8)}`;

    const newMeeting = {
      id: meetingId,
      meeting_code,
      title: title || `${req.user.name}'s Instant Meeting`,
      description,
      host_id: req.user.id,
      scheduled_date: scheduled_date || today,
      start_time: start_time || currentTime,
      duration: Number(duration),
      timezone,
      password: password || '',
      waiting_room: Boolean(waiting_room),
      participant_mic_enabled: Boolean(participant_mic_enabled),
      participant_cam_enabled: Boolean(participant_cam_enabled),
      status: is_instant ? 'live' : 'scheduled',
      is_locked: false,
      created_at: now,
      updated_at: now
    };

    db.insert('meetings', newMeeting);

    db.insert('audit_logs', {
      user_id: req.user.id,
      action: 'CREATE_MEETING',
      details: `Created meeting (${newMeeting.meeting_code}): ${newMeeting.title}`,
      ip: req.ip || '127.0.0.1'
    });

    res.status(201).json({
      meeting: newMeeting,
      join_url: `${process.env.PUBLIC_APP_URL || 'http://localhost:3000'}/meeting/${newMeeting.meeting_code}`
    });
  } catch (err) {
    console.error('Error creating meeting:', err);
    res.status(500).json({ error: 'Failed to create meeting' });
  }
});

// List User's Dashboard Meetings (Upcoming & Recent)
router.get('/', authenticateToken, (req, res) => {
  try {
    const allMeetings = db.findMany('meetings', m => m.host_id === req.user.id || req.user.role === 'admin');
    
    // Enrich with host info
    const enriched = allMeetings.map(m => {
      const host = db.findOne('users', u => u.id === m.host_id);
      return {
        ...m,
        host_name: host ? host.name : 'Unknown Host',
        host_image: host ? host.profile_image : ''
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// Validate & Get Meeting by Code or Personal Room
router.get('/code/:code', (req, res) => {
  try {
    const code = req.params.code.trim();
    
    // Check standard meeting code
    let meeting = db.findOne('meetings', m => m.meeting_code === code);
    
    // Check if it's a personal meeting room link (e.g. username)
    if (!meeting) {
      const hostUser = db.findOne('users', u => u.email.split('@')[0].toLowerCase() === code.toLowerCase() || u.name.toLowerCase().replace(/\s+/g, '') === code.toLowerCase());
      if (hostUser) {
        meeting = db.findOne('meetings', m => m.host_id === hostUser.id && m.status === 'live');
        if (!meeting) {
          // Auto-generate personal room instance if host exists
          const now = new Date().toISOString();
          meeting = {
            id: `mtg_personal_${hostUser.id}`,
            meeting_code: `r-${code}`,
            title: `${hostUser.name}'s Personal Meeting Room`,
            description: 'Personal meeting space',
            host_id: hostUser.id,
            scheduled_date: now.split('T')[0],
            start_time: now.substring(11, 16),
            duration: 60,
            timezone: 'UTC',
            password: '',
            waiting_room: true,
            participant_mic_enabled: true,
            participant_cam_enabled: true,
            status: 'live',
            is_locked: false,
            created_at: now,
            updated_at: now
          };
        }
      }
    }

    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found. Please check your meeting link or ID.' });
    }

    const host = db.findOne('users', u => u.id === meeting.host_id);

    res.json({
      ...meeting,
      host_name: host ? host.name : 'Host',
      host_image: host ? host.profile_image : ''
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to look up meeting' });
  }
});

// Get Meeting Details by ID
router.get('/:id', authenticateToken, (req, res) => {
  const meeting = db.findOne('meetings', m => m.id === req.params.id);
  if (!meeting) {
    return res.status(404).json({ error: 'Meeting not found' });
  }
  const host = db.findOne('users', u => u.id === meeting.host_id);
  res.json({
    ...meeting,
    host_name: host ? host.name : 'Host'
  });
});

// Join Meeting Validation
router.post('/:id/join', (req, res) => {
  const { password, displayName, userId } = req.body;
  const meeting = db.findOne('meetings', m => m.id === req.params.id || m.meeting_code === req.params.id);

  if (!meeting) {
    return res.status(404).json({ error: 'Meeting does not exist or has ended' });
  }

  if (meeting.status === 'cancelled' || meeting.status === 'completed') {
    return res.status(400).json({ error: `This meeting has been ${meeting.status}.` });
  }

  if (meeting.is_locked) {
    return res.status(403).json({ error: 'This meeting is locked by the host. New participants cannot join.' });
  }

  // Check password if required
  if (meeting.password && meeting.password !== password) {
    return res.status(401).json({ error: 'Incorrect meeting password required to enter.' });
  }

  // Participant Token/Session
  const participantToken = jwt.sign({
    meetingId: meeting.id,
    userId: userId || `guest_${uuidv4().substring(0, 6)}`,
    displayName: displayName || 'Participant',
    isHost: userId === meeting.host_id
  }, process.env.AUTH_SECRET || 'meetflow_jwt_secret_key_change_in_production_2026_super_secure', { expiresIn: '12h' });

  res.json({
    success: true,
    meeting,
    participantToken,
    requiresWaitingRoom: meeting.waiting_room && userId !== meeting.host_id
  });
});

// End Meeting (Host only)
router.post('/:id/end', authenticateToken, (req, res) => {
  const meeting = db.findOne('meetings', m => m.id === req.params.id);
  if (!meeting) {
    return res.status(404).json({ error: 'Meeting not found' });
  }

  if (meeting.host_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the meeting host can end the meeting for everyone' });
  }

  db.update('meetings', m => m.id === req.params.id, {
    status: 'completed',
    ended_at: new Date().toISOString()
  });

  db.insert('audit_logs', {
    user_id: req.user.id,
    action: 'END_MEETING',
    details: `Ended meeting (${meeting.meeting_code})`,
    ip: req.ip || '127.0.0.1'
  });

  res.json({ success: true, message: 'Meeting ended for all participants' });
});

// Cancel / Delete Meeting
router.delete('/:id', authenticateToken, (req, res) => {
  const meeting = db.findOne('meetings', m => m.id === req.params.id);
  if (!meeting) {
    return res.status(404).json({ error: 'Meeting not found' });
  }

  if (meeting.host_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unauthorized to cancel this meeting' });
  }

  db.update('meetings', m => m.id === req.params.id, { status: 'cancelled' });

  res.json({ success: true, message: 'Meeting cancelled' });
});

export default router;
