import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { webrtcService } from '../services/webrtc';
import { useAuth } from './AuthContext';

const MeetingContext = createContext(null);

export const MeetingProvider = ({ children }) => {
  const { user } = useAuth();
  
  const [socket, setSocket] = useState(null);
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [socketId, setSocketId] = useState(null);
  
  // Media States
  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [mediaError, setMediaError] = useState(null);
  
  // Room Participants & State
  const [participants, setParticipants] = useState([]);
  const [waitingParticipants, setWaitingParticipants] = useState([]);
  const [isWaitingInLobby, setIsWaitingInLobby] = useState(false);
  const [lobbyMessage, setLobbyMessage] = useState('');
  
  // Real-time Chat & Actions
  const [chatMessages, setChatMessages] = useState([]);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [reactions, setReactions] = useState([]);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  
  // Network stats
  const [networkQuality, setNetworkQuality] = useState('Excellent (18ms RTT)');
  
  const socketRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    const newSocket = io(window.location.origin, {
      transports: ['websocket', 'polling']
    });
    socketRef.current = newSocket;
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setSocketId(newSocket.id);
    });

    newSocket.on('error-message', ({ message }) => {
      alert(`Meeting Error: ${message}`);
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Setup local media preview
  const setupMediaPreview = async (micId = null, camId = null) => {
    const result = await webrtcService.getLocalMediaStream(micId, camId);
    setLocalStream(result.stream);
    setAudioEnabled(webrtcService.audioEnabled);
    setVideoEnabled(webrtcService.videoEnabled);
    setMediaError(result.error);
    return result;
  };

  // Join Active Meeting
  const joinMeetingRoom = async (meeting, displayName = null) => {
    setActiveMeeting(meeting);
    const userInfo = {
      userId: user?.id || `guest_${Math.random().toString(36).substr(2, 6)}`,
      name: displayName || user?.name || 'Guest User',
      image: user?.profile_image || ''
    };

    if (!localStream) {
      await setupMediaPreview();
    }

    if (socketRef.current) {
      socketRef.current.emit('join-room', {
        roomId: meeting.id,
        user: userInfo
      });
    }
  };

  // Socket event listeners inside active meeting
  useEffect(() => {
    if (!socket) return;

    socket.on('waiting-room-status', ({ status, message }) => {
      if (status === 'waiting') {
        setIsWaitingInLobby(true);
        setLobbyMessage(message);
      }
    });

    socket.on('room-joined', ({ meeting, socketId, isHost, existingParticipants }) => {
      setActiveMeeting(meeting);
      setIsHost(isHost);
      setIsWaitingInLobby(false);
      setIsLocked(meeting.is_locked || false);

      const meParticipant = {
        socketId,
        userId: user?.id || 'me',
        name: user?.name || 'You',
        image: user?.profile_image || '',
        isHost,
        audio: audioEnabled,
        video: videoEnabled,
        isHandRaised: false,
        isScreenSharing: false,
        isSelf: true
      };

      setParticipants([meParticipant, ...existingParticipants]);
      setChatMessages([{
        id: `sys_welcome`,
        senderName: 'System',
        text: `Connected to ${meeting.title}. Welcome!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    });

    socket.on('participant-joined', (newParticipant) => {
      setParticipants(prev => {
        if (prev.some(p => p.socketId === newParticipant.socketId)) return prev;
        return [...prev, newParticipant];
      });

      setChatMessages(prev => [...prev, {
        id: `sys_${Date.now()}`,
        senderName: 'System',
        text: `${newParticipant.name} joined the meeting.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    });

    socket.on('participant-left', ({ socketId, name }) => {
      setParticipants(prev => prev.filter(p => p.socketId !== socketId));
      if (name) {
        setChatMessages(prev => [...prev, {
          id: `sys_${Date.now()}`,
          senderName: 'System',
          text: `${name} left the meeting.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    });

    socket.on('waiting-room-updated', (queue) => {
      setWaitingParticipants(queue);
    });

    socket.on('participant-media-changed', ({ socketId, audio, video, isScreenSharing }) => {
      setParticipants(prev => prev.map(p => {
        if (p.socketId === socketId) {
          return { ...p, audio, video, isScreenSharing };
        }
        return p;
      }));
    });

    socket.on('chat-message', (msg) => {
      setChatMessages(prev => [...prev, msg]);
      if (!isChatOpen) {
        setUnreadChatCount(c => c + 1);
      }
    });

    socket.on('hand-toggled', ({ socketId, name, isHandRaised }) => {
      setParticipants(prev => prev.map(p => p.socketId === socketId ? { ...p, isHandRaised } : p));
      setChatMessages(prev => [...prev, {
        id: `sys_hand_${Date.now()}`,
        senderName: 'System',
        text: `${name} ${isHandRaised ? 'raised their hand ✋' : 'lowered their hand.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    });

    socket.on('reaction-received', (reactionObj) => {
      setReactions(prev => [...prev, reactionObj]);
      setTimeout(() => {
        setReactions(prev => prev.filter(r => r.id !== reactionObj.id));
      }, 2500);
    });

    socket.on('host-action-mute', () => {
      webrtcService.toggleAudio(false);
      setAudioEnabled(false);
      alert('The host muted your microphone.');
    });

    socket.on('room-lock-changed', ({ isLocked }) => {
      setIsLocked(isLocked);
    });

    socket.on('meeting-ended-by-host', () => {
      alert('The host has ended the meeting for all participants.');
      leaveMeeting();
    });

    return () => {
      socket.off('waiting-room-status');
      socket.off('room-joined');
      socket.off('participant-joined');
      socket.off('participant-left');
      socket.off('waiting-room-updated');
      socket.off('participant-media-changed');
      socket.off('chat-message');
      socket.off('hand-toggled');
      socket.off('reaction-received');
      socket.off('host-action-mute');
      socket.off('room-lock-changed');
      socket.off('meeting-ended-by-host');
    };
  }, [socket, activeMeeting, isChatOpen]);

  // Media Controls
  const toggleMic = () => {
    const newState = webrtcService.toggleAudio();
    setAudioEnabled(newState);
    if (socket && activeMeeting) {
      socket.emit('media-state-change', {
        roomId: activeMeeting.id,
        audio: newState,
        video: videoEnabled,
        isScreenSharing
      });
    }
  };

  const toggleCamera = () => {
    const newState = webrtcService.toggleVideo();
    setVideoEnabled(newState);
    if (socket && activeMeeting) {
      socket.emit('media-state-change', {
        roomId: activeMeeting.id,
        audio: audioEnabled,
        video: newState,
        isScreenSharing
      });
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      const { stream, error } = await webrtcService.startScreenShare();
      if (stream) {
        setScreenStream(stream);
        setIsScreenSharing(true);
        if (socket && activeMeeting) {
          socket.emit('media-state-change', {
            roomId: activeMeeting.id,
            audio: audioEnabled,
            video: videoEnabled,
            isScreenSharing: true
          });
        }
      } else if (error) {
        alert(`Screen share error: ${error}`);
      }
    } else {
      webrtcService.stopScreenShare();
      setScreenStream(null);
      setIsScreenSharing(false);
      if (socket && activeMeeting) {
        socket.emit('media-state-change', {
          roomId: activeMeeting.id,
          audio: audioEnabled,
          video: videoEnabled,
          isScreenSharing: false
        });
      }
    }
  };

  // Participant Interactions
  const sendChatMessage = (text) => {
    if (!text.trim() || !socket || !activeMeeting) return;
    socket.emit('send-chat', {
      roomId: activeMeeting.id,
      text,
      senderName: user?.name || 'Participant'
    });
  };

  const toggleRaiseHand = () => {
    const nextHand = !isHandRaised;
    setIsHandRaised(nextHand);
    if (socket && activeMeeting) {
      socket.emit('toggle-hand', {
        roomId: activeMeeting.id,
        isRaised: nextHand,
        name: user?.name || 'Participant'
      });
    }
  };

  const sendReaction = (emoji) => {
    if (socket && activeMeeting) {
      socket.emit('send-reaction', {
        roomId: activeMeeting.id,
        emoji,
        name: user?.name || 'Participant'
      });
    }
  };

  // Host Controls
  const admitWaitingUser = (targetSocketId) => {
    if (socket && activeMeeting) {
      socket.emit('admit-participant', { meetingId: activeMeeting.id, targetSocketId });
    }
  };

  const rejectWaitingUser = (targetSocketId) => {
    if (socket && activeMeeting) {
      socket.emit('reject-participant', { meetingId: activeMeeting.id, targetSocketId });
    }
  };

  const hostMuteParticipant = (targetSocketId) => {
    if (socket && activeMeeting) {
      socket.emit('host-mute-participant', { roomId: activeMeeting.id, targetSocketId });
    }
  };

  const hostRemoveParticipant = (targetSocketId) => {
    if (socket && activeMeeting) {
      socket.emit('host-remove-participant', { roomId: activeMeeting.id, targetSocketId });
    }
  };

  const hostToggleLock = () => {
    const nextLock = !isLocked;
    setIsLocked(nextLock);
    if (socket && activeMeeting) {
      socket.emit('host-toggle-lock', { roomId: activeMeeting.id, isLocked: nextLock });
    }
  };

  const endMeetingForEveryone = () => {
    if (socket && activeMeeting) {
      socket.emit('host-end-meeting', { roomId: activeMeeting.id });
    }
    leaveMeeting();
  };

  const leaveMeeting = () => {
    webrtcService.stopAll();
    setActiveMeeting(null);
    setLocalStream(null);
    setScreenStream(null);
    setParticipants([]);
    setWaitingParticipants([]);
    setIsWaitingInLobby(false);
    setChatMessages([]);
    setIsChatOpen(false);
    setIsParticipantsOpen(false);
  };

  return (
    <MeetingContext.Provider value={{
      activeMeeting,
      isHost,
      socket,
      socketId,
      localStream,
      screenStream,
      audioEnabled,
      videoEnabled,
      isScreenSharing,
      mediaError,
      participants,
      waitingParticipants,
      isWaitingInLobby,
      lobbyMessage,
      chatMessages,
      unreadChatCount,
      setUnreadChatCount,
      isChatOpen,
      setIsChatOpen,
      isParticipantsOpen,
      setIsParticipantsOpen,
      reactions,
      isHandRaised,
      isLocked,
      networkQuality,
      setupMediaPreview,
      joinMeetingRoom,
      toggleMic,
      toggleCamera,
      toggleScreenShare,
      sendChatMessage,
      toggleRaiseHand,
      sendReaction,
      admitWaitingUser,
      rejectWaitingUser,
      hostMuteParticipant,
      hostRemoveParticipant,
      hostToggleLock,
      endMeetingForEveryone,
      leaveMeeting
    }}>
      {children}
    </MeetingContext.Provider>
  );
};

export const useMeeting = () => {
  const context = useContext(MeetingContext);
  if (!context) {
    throw new Error('useMeeting must be used within a MeetingProvider');
  }
  return context;
};
