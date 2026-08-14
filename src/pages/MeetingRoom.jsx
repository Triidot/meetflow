import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMeeting } from '../context/MeetingContext';
import { useAuth } from '../context/AuthContext';
import {
  Mic, MicOff, Video as VideoIcon, VideoOff, Monitor, MessageSquare, Users,
  Hand, Smile, Lock, Unlock, PhoneOff, Send, X, Shield, UserX, VolumeX,
  Sparkles, Check, Info, Maximize, Signal
} from 'lucide-react';

export const MeetingRoom = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const {
    activeMeeting,
    isHost,
    localStream,
    screenStream,
    audioEnabled,
    videoEnabled,
    isScreenSharing,
    participants,
    waitingParticipants,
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
  } = useMeeting();

  const [messageInput, setMessageInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [speakerView, setSpeakerView] = useState(false);
  const localVideoRef = useRef(null);
  const screenVideoRef = useRef(null);

  // Attach local video stream
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, videoEnabled]);

  // Attach screen share stream
  useEffect(() => {
    if (screenVideoRef.current && screenStream) {
      screenVideoRef.current.srcObject = screenStream;
    }
  }, [screenStream, isScreenSharing]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    sendChatMessage(messageInput);
    setMessageInput('');
  };

  const handleLeave = () => {
    leaveMeeting();
    navigate('/dashboard');
  };

  const emojiList = ['👏', '❤️', '🎉', '👍', '😮', '🔥'];

  // Determine layout grid class
  const getGridClass = () => {
    const count = participants.length;
    if (count <= 1) return 'grid-1';
    if (count === 2) return 'grid-2';
    if (count <= 4) return 'grid-4';
    if (count <= 9) return 'grid-9';
    return 'grid-16';
  };

  return (
    <div className="h-screen w-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden select-none">
      
      {/* Top Header Bar */}
      <header className="h-14 px-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between z-20">
        
        {/* Left: Meeting Info */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/30 text-indigo-400 flex items-center justify-center font-bold text-xs border border-indigo-500/30">
            <VideoIcon className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-bold text-white text-sm leading-none">{activeMeeting?.title || 'MeetFlow Room'}</h1>
            <span className="text-[11px] text-slate-400 font-mono">ID: {activeMeeting?.meeting_code}</span>
          </div>
          {isLocked && (
            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30 flex items-center gap-1">
              <Lock className="w-3 h-3" /> Locked
            </span>
          )}
        </div>

        {/* Center: Network Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
          <Signal className="w-3.5 h-3.5 text-emerald-400" />
          <span>{networkQuality}</span>
        </div>

        {/* Right: View Modes & Host End */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSpeakerView(!speakerView)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              speakerView ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            {speakerView ? 'Grid View' : 'Speaker View'}
          </button>

          {isHost && (
            <button
              onClick={endMeetingForEveryone}
              className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold transition-colors"
            >
              End for All
            </button>
          )}
        </div>
      </header>

      {/* Floating Reaction Emojis Container */}
      <div className="fixed top-20 right-20 z-50 pointer-events-none space-y-2">
        {reactions.map(r => (
          <div key={r.id} className="animate-float-reaction text-4xl bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-700/80 shadow-2xl flex items-center gap-2 text-sm text-white">
            <span>{r.emoji}</span>
            <span className="text-xs font-bold">{r.name}</span>
          </div>
        ))}
      </div>

      {/* Waiting Room Host Notification Banner */}
      {isHost && waitingParticipants.length > 0 && (
        <div className="bg-indigo-600/90 text-white px-4 py-2 flex items-center justify-between z-30 shadow-lg animate-in slide-in-from-top">
          <span className="text-xs font-semibold flex items-center gap-2">
            <Users className="w-4 h-4" />
            {waitingParticipants.length} participant(s) waiting in the lobby
          </span>
          <div className="flex items-center gap-2">
            {waitingParticipants.map(wp => (
              <div key={wp.socketId} className="flex items-center gap-1 bg-slate-900/80 px-2 py-1 rounded text-xs">
                <span>{wp.name}</span>
                <button
                  onClick={() => admitWaitingUser(wp.socketId)}
                  className="px-2 py-0.5 bg-emerald-600 text-white font-bold rounded text-[10px] hover:bg-emerald-500"
                >
                  Admit
                </button>
                <button
                  onClick={() => rejectWaitingUser(wp.socketId)}
                  className="px-2 py-0.5 bg-rose-600 text-white font-bold rounded text-[10px] hover:bg-rose-500"
                >
                  Reject
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area (Video Grid + Side Drawers) */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Video Tiles Grid */}
        <div className="flex-1 p-4 overflow-y-auto flex flex-col items-center justify-center relative">
          
          {/* Screen Share Spotlight Container if active */}
          {isScreenSharing ? (
            <div className="w-full h-full flex flex-col gap-4">
              <div className="flex-1 rounded-2xl bg-slate-900 overflow-hidden border border-indigo-500/40 relative shadow-2xl">
                <video
                  ref={screenVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur text-xs font-semibold text-indigo-400 border border-indigo-500/30 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5" /> You are sharing your screen
                </div>
              </div>

              {/* Strip of small participant tiles at bottom */}
              <div className="h-32 flex items-center gap-3 overflow-x-auto">
                {participants.map(p => (
                  <div key={p.socketId} className="w-40 h-full rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center relative flex-shrink-0">
                    <span className="text-xs font-bold text-white">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Standard Grid Layout */
            <div className={`video-grid-container ${getGridClass()}`}>
              
              {/* Local Participant Tile */}
              <div className="relative rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shadow-xl group aspect-video">
                {videoEnabled && localStream ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover -scale-x-100"
                  />
                ) : (
                  <div className="text-center space-y-2">
                    <img
                      src={user?.profile_image || 'https://ui-avatars.com/api/?name=You'}
                      alt="You"
                      className="w-20 h-20 rounded-full mx-auto border-2 border-indigo-500/40 object-cover"
                    />
                    <p className="text-xs text-slate-400 font-medium">Camera Disabled</p>
                  </div>
                )}

                {/* Local Tile Label & Indicators */}
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-950/80 backdrop-blur text-xs font-semibold text-white border border-slate-800 flex items-center gap-2">
                  <span>{user?.name || 'You'} (Host)</span>
                  {!audioEnabled && <MicOff className="w-3.5 h-3.5 text-rose-400" />}
                  {isHandRaised && <span className="text-sm">✋</span>}
                </div>
              </div>

              {/* Other Remote Participants Tiles */}
              {participants.filter(p => !p.isSelf).map(p => (
                <div key={p.socketId} className="relative rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shadow-xl group aspect-video">
                  {p.video ? (
                    <div className="w-full h-full bg-slate-950 flex items-center justify-center text-slate-600">
                      <VideoIcon className="w-12 h-12" />
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <div className="w-20 h-20 rounded-full bg-indigo-600/30 text-indigo-300 font-bold text-2xl flex items-center justify-center mx-auto border border-indigo-500/40">
                        {p.name.charAt(0)}
                      </div>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-950/80 backdrop-blur text-xs font-semibold text-white border border-slate-800 flex items-center gap-2">
                    <span>{p.name}</span>
                    {!p.audio && <MicOff className="w-3.5 h-3.5 text-rose-400" />}
                    {p.isHandRaised && <span className="text-sm">✋</span>}
                  </div>
                </div>
              ))}

            </div>
          )}

        </div>

        {/* Chat Drawer Side Panel */}
        {isChatOpen && (
          <aside className="w-80 h-full glass-panel border-l border-slate-800 flex flex-col justify-between animate-in slide-in-from-right z-30">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-400" /> Meeting Chat
              </h3>
              <button onClick={() => setIsChatOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatMessages.map(msg => (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-bold text-indigo-300">{msg.senderName}</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-200 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                placeholder="Send message to everyone..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button type="submit" className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>
        )}

        {/* Participants Drawer Side Panel */}
        {isParticipantsOpen && (
          <aside className="w-80 h-full glass-panel border-l border-slate-800 flex flex-col justify-between animate-in slide-in-from-right z-30">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" /> Participants ({participants.length})
              </h3>
              <button onClick={() => setIsParticipantsOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {participants.map(p => (
                <div key={p.socketId} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-600/20 text-indigo-300 font-bold text-xs flex items-center justify-center">
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white flex items-center gap-1">
                        {p.name} {p.isSelf && '(You)'}
                      </p>
                      <span className="text-[10px] text-slate-500 uppercase">{p.isHost ? 'Host' : 'Participant'}</span>
                    </div>
                  </div>

                  {isHost && !p.isSelf && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => hostMuteParticipant(p.socketId)}
                        className="p-1.5 rounded bg-slate-800 text-slate-400 hover:text-rose-400"
                        title="Mute"
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => hostRemoveParticipant(p.socketId)}
                        className="p-1.5 rounded bg-slate-800 text-slate-400 hover:text-rose-400"
                        title="Remove"
                      >
                        <UserX className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>
        )}

      </div>

      {/* Bottom Meeting Controls Dock */}
      <footer className="h-20 bg-slate-900/90 border-t border-slate-800 px-6 flex items-center justify-between z-40">
        
        {/* Left Host Quick Info */}
        <div className="hidden sm:flex items-center gap-2">
          {isHost && (
            <button
              onClick={hostToggleLock}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isLocked ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              {isLocked ? 'Unlock Room' : 'Lock Room'}
            </button>
          )}
        </div>

        {/* Main Controls Center Dock */}
        <div className="flex items-center gap-3 mx-auto">
          
          <button
            onClick={toggleMic}
            className={`p-3.5 rounded-2xl transition-all active:scale-95 ${
              audioEnabled ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
            }`}
            title={audioEnabled ? 'Mute Mic' : 'Unmute Mic'}
          >
            {audioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleCamera}
            className={`p-3.5 rounded-2xl transition-all active:scale-95 ${
              videoEnabled ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
            }`}
            title={videoEnabled ? 'Stop Camera' : 'Start Camera'}
          >
            {videoEnabled ? <VideoIcon className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`p-3.5 rounded-2xl transition-all active:scale-95 ${
              isScreenSharing ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Share Screen"
          >
            <Monitor className="w-5 h-5" />
          </button>

          {/* Raise Hand Button */}
          <button
            onClick={toggleRaiseHand}
            className={`p-3.5 rounded-2xl transition-all active:scale-95 ${
              isHandRaised ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Raise Hand"
          >
            <Hand className="w-5 h-5" />
          </button>

          {/* Reaction Emoji Picker */}
          <div className="relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all active:scale-95"
              title="Send Reaction"
            >
              <Smile className="w-5 h-5" />
            </button>

            {showEmojiPicker && (
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 p-2 glass-panel rounded-2xl border border-slate-700 flex gap-2 shadow-2xl animate-in zoom-in-95">
                {emojiList.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => {
                      sendReaction(emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="p-2 hover:bg-slate-800 rounded-xl text-xl hover:scale-125 transition-transform"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setIsChatOpen(!isChatOpen);
              setUnreadChatCount(0);
            }}
            className={`p-3.5 rounded-2xl transition-all active:scale-95 relative ${
              isChatOpen ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Meeting Chat"
          >
            <MessageSquare className="w-5 h-5" />
            {unreadChatCount > 0 && !isChatOpen && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-900">
                {unreadChatCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setIsParticipantsOpen(!isParticipantsOpen)}
            className={`p-3.5 rounded-2xl transition-all active:scale-95 ${
              isParticipantsOpen ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
            title="Participants List"
          >
            <Users className="w-5 h-5" />
          </button>

          <button
            onClick={handleLeave}
            className="p-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all active:scale-95 ml-2"
            title="Leave Meeting"
          >
            <PhoneOff className="w-5 h-5" />
          </button>

        </div>

        {/* Right Info Spacer */}
        <div className="hidden sm:block text-xs text-slate-400 font-medium">
          {participants.length} Active Member(s)
        </div>

      </footer>
    </div>
  );
};
