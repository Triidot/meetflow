import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'meetflow.json');

// Default Database Schema State
const initialData = {
  users: [],
  profiles: [],
  meetings: [],
  meeting_participants: [],
  meeting_chats: [],
  notifications: [],
  audit_logs: []
};

class JSONDatabase {
  constructor() {
    this.path = DB_PATH;
    this.data = initialData;
    this.init();
  }

  init() {
    try {
      if (!fs.existsSync(this.path)) {
        this.seedInitialData();
      } else {
        const raw = fs.readFileSync(this.path, 'utf8');
        this.data = JSON.parse(raw);
        // Ensure all collections exist
        Object.keys(initialData).forEach(key => {
          if (!this.data[key]) this.data[key] = [];
        });
      }
    } catch (err) {
      console.error('Error initializing database, re-seeding:', err);
      this.seedInitialData();
    }
  }

  seedInitialData() {
    const salt = bcrypt.genSaltSync(10);
    const hostHash = bcrypt.hashSync('Password123!', salt);
    const adminHash = bcrypt.hashSync('AdminPass123!', salt);

    const now = new Date().toISOString();

    const hostUser = {
      id: 'usr_host_01',
      name: 'Alex Rivera',
      email: 'host@meetflow.com',
      password: hostHash,
      role: 'user',
      account_status: 'active',
      profile_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      created_at: now,
      updated_at: now
    };

    const adminUser = {
      id: 'usr_admin_01',
      name: 'Sarah Connor',
      email: 'admin@meetflow.com',
      password: adminHash,
      role: 'admin',
      account_status: 'active',
      profile_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      created_at: now,
      updated_at: now
    };

    const demoUser = {
      id: 'usr_demo_02',
      name: 'Michael Chen',
      email: 'michael@meetflow.com',
      password: hostHash,
      role: 'user',
      account_status: 'active',
      profile_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
      created_at: now,
      updated_at: now
    };

    // Profiles
    const profiles = [
      { id: 'prf_01', user_id: 'usr_host_01', timezone: 'America/New_York', language: 'en', default_mic: 'default', default_cam: 'default', notifications_enabled: true },
      { id: 'prf_02', user_id: 'usr_admin_01', timezone: 'UTC', language: 'en', default_mic: 'default', default_cam: 'default', notifications_enabled: true },
      { id: 'prf_03', user_id: 'usr_demo_02', timezone: 'America/Los_Angeles', language: 'en', default_mic: 'default', default_cam: 'default', notifications_enabled: true }
    ];

    // Demo Meetings
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const meetings = [
      {
        id: 'mtg_demo_01',
        meeting_code: 'meet-sync-tech-901',
        title: 'Weekly Tech Sync & Architecture Review',
        description: 'Discussing WebRTC infrastructure, backend roadmap, and Q3 deployment.',
        host_id: 'usr_host_01',
        scheduled_date: tomorrow,
        start_time: '14:00',
        duration: 45,
        timezone: 'America/New_York',
        password: '',
        waiting_room: true,
        participant_mic_enabled: true,
        participant_cam_enabled: true,
        status: 'scheduled', // scheduled, live, completed, cancelled
        is_locked: false,
        created_at: now,
        updated_at: now
      },
      {
        id: 'mtg_demo_02',
        meeting_code: 'meet-prod-launch-404',
        title: 'MeetFlow Product Demo & Feedback',
        description: 'Interactive demo of video features, chat, and host tools.',
        host_id: 'usr_host_01',
        scheduled_date: new Date().toISOString().split('T')[0],
        start_time: '10:00',
        duration: 30,
        timezone: 'America/New_York',
        password: '123',
        waiting_room: false,
        participant_mic_enabled: true,
        participant_cam_enabled: true,
        status: 'scheduled',
        is_locked: false,
        created_at: now,
        updated_at: now
      }
    ];

    // Seed Audit Logs
    const audit_logs = [
      { id: 'aud_01', user_id: 'usr_admin_01', action: 'SYSTEM_INITIALIZED', details: 'MeetFlow database initialized with security policies.', ip: '127.0.0.1', created_at: now },
      { id: 'aud_02', user_id: 'usr_host_01', action: 'MEETING_CREATED', details: 'Created scheduled meeting: Weekly Tech Sync', ip: '127.0.0.1', created_at: now }
    ];

    this.data = {
      users: [hostUser, adminUser, demoUser],
      profiles,
      meetings,
      meeting_participants: [],
      meeting_chats: [],
      notifications: [],
      audit_logs
    };

    this.save();
  }

  save() {
    try {
      fs.writeFileSync(this.path, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('Error saving database:', err);
    }
  }

  // Helpers
  getCollection(name) {
    return this.data[name] || [];
  }

  findOne(collectionName, queryFn) {
    const col = this.getCollection(collectionName);
    return col.find(queryFn) || null;
  }

  findMany(collectionName, queryFn) {
    const col = this.getCollection(collectionName);
    return queryFn ? col.filter(queryFn) : col;
  }

  insert(collectionName, record) {
    if (!this.data[collectionName]) this.data[collectionName] = [];
    const newRecord = {
      id: record.id || `id_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...record
    };
    this.data[collectionName].push(newRecord);
    this.save();
    return newRecord;
  }

  update(collectionName, queryFn, updateData) {
    const col = this.getCollection(collectionName);
    let updatedCount = 0;
    this.data[collectionName] = col.map(item => {
      if (queryFn(item)) {
        updatedCount++;
        return {
          ...item,
          ...updateData,
          updated_at: new Date().toISOString()
        };
      }
      return item;
    });
    if (updatedCount > 0) this.save();
    return updatedCount;
  }

  delete(collectionName, queryFn) {
    const col = this.getCollection(collectionName);
    const initialLen = col.length;
    this.data[collectionName] = col.filter(item => !queryFn(item));
    const deletedCount = initialLen - this.data[collectionName].length;
    if (deletedCount > 0) this.save();
    return deletedCount;
  }
}

export const db = new JSONDatabase();
