import { db } from './db.js';

// In-memory active meeting room states
// Map<roomId, Map<socketId, participantObj>>
const activeRooms = new Map();
const waitingRooms = new Map();

export const setupSocketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket] New connection: ${socket.id}`);

    // Participant attempts to join a meeting room
    socket.on('join-room', ({ roomId, user }) => {
      const meeting = db.findOne('meetings', m => m.id === roomId || m.meeting_code === roomId);
      
      if (!meeting) {
        return socket.emit('error-message', { message: 'Meeting room does not exist.' });
      }

      if (meeting.status === 'cancelled' || meeting.status === 'completed') {
        return socket.emit('error-message', { message: `Meeting has been ${meeting.status}.` });
      }

      if (meeting.is_locked && user.userId !== meeting.host_id) {
        return socket.emit('error-message', { message: 'Meeting is locked by host.' });
      }

      const isHost = user.userId === meeting.host_id;

      // Check Waiting Room
      if (meeting.waiting_room && !isHost) {
        if (!waitingRooms.has(meeting.id)) {
          waitingRooms.set(meeting.id, new Map());
        }
        
        const waitingQueue = waitingRooms.get(meeting.id);
        const waitingParticipant = {
          socketId: socket.id,
          userId: user.userId,
          name: user.name,
          image: user.image,
          joinedAt: new Date().toISOString()
        };
        
        waitingQueue.set(socket.id, waitingParticipant);
        socket.join(`waiting_${meeting.id}`);

        // Notify Host if present in active room
        io.to(`host_${meeting.id}`).emit('waiting-room-updated', Array.from(waitingQueue.values()));
        
        return socket.emit('waiting-room-status', {
          status: 'waiting',
          message: 'You are in the waiting room. The host will let you in shortly.'
        });
      }

      // Enter Active Room
      enterActiveRoom(socket, io, meeting, user, isHost);
    });

    // Host Admits Participant from Waiting Room
    socket.on('admit-participant', ({ meetingId, targetSocketId }) => {
      const queue = waitingRooms.get(meetingId);
      if (queue && queue.has(targetSocketId)) {
        const participant = queue.get(targetSocketId);
        queue.delete(targetSocketId);

        const meeting = db.findOne('meetings', m => m.id === meetingId);
        const targetSocket = io.sockets.sockets.get(targetSocketId);

        if (targetSocket && meeting) {
          targetSocket.leave(`waiting_${meetingId}`);
          enterActiveRoom(targetSocket, io, meeting, {
            userId: participant.userId,
            name: participant.name,
            image: participant.image
          }, false);
        }

        // Notify host of updated queue
        io.to(`host_${meetingId}`).emit('waiting-room-updated', Array.from(queue.values()));
      }
    });

    // Host Rejects Participant
    socket.on('reject-participant', ({ meetingId, targetSocketId }) => {
      const queue = waitingRooms.get(meetingId);
      if (queue && queue.has(targetSocketId)) {
        queue.delete(targetSocketId);
        const targetSocket = io.sockets.sockets.get(targetSocketId);
        if (targetSocket) {
          targetSocket.emit('error-message', { message: 'The host has declined your request to join.' });
        }
        io.to(`host_${meetingId}`).emit('waiting-room-updated', Array.from(queue.values()));
      }
    });

    // WebRTC Signaling Relay (Offers, Answers, ICE Candidates)
    socket.on('webrtc-signal', ({ toSocketId, signalData }) => {
      io.to(toSocketId).emit('webrtc-signal', {
        fromSocketId: socket.id,
        signalData
      });
    });

    // Audio / Video / Screen Media State Changes
    socket.on('media-state-change', ({ roomId, audio, video, isScreenSharing }) => {
      const room = activeRooms.get(roomId);
      if (room && room.has(socket.id)) {
        const participant = room.get(socket.id);
        participant.audio = audio;
        participant.video = video;
        participant.isScreenSharing = isScreenSharing;

        socket.to(roomId).emit('participant-media-changed', {
          socketId: socket.id,
          audio,
          video,
          isScreenSharing
        });
      }
    });

    // Chat Message Event
    socket.on('send-chat', ({ roomId, text, senderName }) => {
      const chatMsg = {
        id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        senderSocketId: socket.id,
        senderName: senderName || 'Anonymous',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      io.to(roomId).emit('chat-message', chatMsg);
    });

    // Hand Raise Toggle
    socket.on('toggle-hand', ({ roomId, isRaised, name }) => {
      const room = activeRooms.get(roomId);
      if (room && room.has(socket.id)) {
        const p = room.get(socket.id);
        p.isHandRaised = isRaised;
        io.to(roomId).emit('hand-toggled', {
          socketId: socket.id,
          name: name || p.name,
          isHandRaised: isRaised
        });
      }
    });

    // Reaction Emoji Event
    socket.on('send-reaction', ({ roomId, emoji, name }) => {
      io.to(roomId).emit('reaction-received', {
        socketId: socket.id,
        name,
        emoji,
        id: Date.now()
      });
    });

    // Host Controls: Mute Participant
    socket.on('host-mute-participant', ({ roomId, targetSocketId }) => {
      io.to(targetSocketId).emit('host-action-mute');
      socket.to(roomId).emit('system-notification', {
        text: 'Host muted a participant.'
      });
    });

    // Host Controls: Remove Participant
    socket.on('host-remove-participant', ({ roomId, targetSocketId }) => {
      const targetSocket = io.sockets.sockets.get(targetSocketId);
      if (targetSocket) {
        targetSocket.emit('error-message', { message: 'You have been removed from the meeting by the host.' });
        targetSocket.disconnect();
      }
    });

    // Host Controls: Lock Meeting
    socket.on('host-toggle-lock', ({ roomId, isLocked }) => {
      db.update('meetings', m => m.id === roomId, { is_locked: isLocked });
      io.to(roomId).emit('room-lock-changed', { isLocked });
    });

    // Host Controls: End Meeting for Everyone
    socket.on('host-end-meeting', ({ roomId }) => {
      db.update('meetings', m => m.id === roomId, { status: 'completed' });
      io.to(roomId).emit('meeting-ended-by-host');
      activeRooms.delete(roomId);
    });

    // Disconnect Cleanup
    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);

      // Clean from active rooms
      for (const [roomId, participants] of activeRooms.entries()) {
        if (participants.has(socket.id)) {
          const departing = participants.get(socket.id);
          participants.delete(socket.id);

          io.to(roomId).emit('participant-left', {
            socketId: socket.id,
            name: departing.name
          });

          if (participants.size === 0) {
            activeRooms.delete(roomId);
          }
          break;
        }
      }

      // Clean from waiting rooms
      for (const [meetingId, queue] of waitingRooms.entries()) {
        if (queue.has(socket.id)) {
          queue.delete(socket.id);
          io.to(`host_${meetingId}`).emit('waiting-room-updated', Array.from(queue.values()));
          if (queue.size === 0) {
            waitingRooms.delete(meetingId);
          }
          break;
        }
      }
    });
  });
};

function enterActiveRoom(socket, io, meeting, user, isHost) {
  const roomId = meeting.id;

  if (!activeRooms.has(roomId)) {
    activeRooms.set(roomId, new Map());
  }

  const room = activeRooms.get(roomId);
  const existingParticipants = Array.from(room.values());

  const newParticipant = {
    socketId: socket.id,
    userId: user.userId,
    name: user.name || 'Participant',
    image: user.image || '',
    isHost,
    audio: meeting.participant_mic_enabled || isHost,
    video: meeting.participant_cam_enabled || isHost,
    isHandRaised: false,
    isScreenSharing: false
  };

  room.set(socket.id, newParticipant);
  socket.join(roomId);

  if (isHost) {
    socket.join(`host_${roomId}`);
  }

  // Update DB meeting status to live
  if (meeting.status === 'scheduled') {
    db.update('meetings', m => m.id === meeting.id, { status: 'live' });
  }

  // Send current active participants list to joining user
  socket.emit('room-joined', {
    meeting,
    socketId: socket.id,
    isHost,
    existingParticipants
  });

  // Notify existing room members of new participant
  socket.to(roomId).emit('participant-joined', newParticipant);

  // Send current waiting room queue to host
  if (isHost && waitingRooms.has(roomId)) {
    socket.emit('waiting-room-updated', Array.from(waitingRooms.get(roomId).values()));
  }
}
