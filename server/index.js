import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import authRouter from './auth.js';
import meetingsRouter from './meetings.js';
import adminRouter from './admin.js';
import { setupSocketHandler } from './socketHandler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/meetings', meetingsRouter);
app.use('/api/admin', adminRouter);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'MeetFlow API Server',
    timestamp: new Date().toISOString(),
    webrtcProvider: process.env.WEBRTC_PROVIDER || 'native'
  });
});

// Attach Socket Handlers
setupSocketHandler(io);

// Serve static frontend build from dist folder
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(distPath, 'index.html'));
  }
});


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 MeetFlow Backend Server Running on Port ${PORT}`);
  console.log(`📡 WebSockets Active (Socket.io)`);
  console.log(`🔒 WebRTC SFU/Native Adapter Ready`);
  console.log(`=================================================`);
});
