import React, { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMeeting } from '../context/MeetingContext';
import { api } from '../services/api';
import { Mic, MicOff, Video as VideoIcon, VideoOff, Settings, ShieldAlert, ArrowRight, CheckCircle2, User, Clock } from 'lucide-react';

export const PrejoinLobby = () => {
  const { code } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const {
    setupMediaPreview,
    localStream,
    audioEnabled,
    videoEnabled,
    toggleMic,
    toggleCamera,
    joinMeetingRoom,
    isWaitingInLobby,
    lobbyMessage
  } = useMeeting();

  const [meeting, setMeeting] = useState(null);
  const [displayName, setDisplayName] = useState(user?.name || '');
  const [devices, setDevices] = useState({ audioInputs: [], videoInputs: [] });
  const [selectedMic, setSelectedMic] = useState('');
  const [selectedCam, setSelectedCam] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [joining, setJoining] = useState(false);

  const videoRef = useRef(null);

  useEffect(() => {
    loadMeetingDetails();
  }, [code]);

  const loadMeetingDetails = async () => {
    try {
      const data = await api.getMeetingByCode(code);
      setMeeting(data);
      const pwd = searchParams.get('pwd');
      if (data.password && data.password !== pwd && user?.id !== data.host_id) {
        alert('This meeting requires a password.');
      }
      
      const mediaResult = await setupMediaPreview();
      if (mediaResult.devices) {
        setDevices(mediaResult.devices);
      }
    } catch (err) {
      setError(err.message || 'Meeting not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream, videoEnabled]);

  const handleJoin = async () => {
    if (!displayName.trim()) {
      alert('Please enter a display name');
      return;
    }
    setJoining(true);
    await joinMeetingRoom(meeting, displayName);
    navigate(`/room/${meeting.meeting_code}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">Preparing meeting lobby...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="glass-panel p-8 rounded-2xl border border-rose-500/30 max-w-md text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-white">Unable to Access Meeting</h2>
          <p className="text-slate-400 text-sm">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (isWaitingInLobby) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="glass-panel p-8 rounded-2xl border border-indigo-500/40 max-w-md text-center space-y-6 animate-in fade-in">
          <div className="w-16 h-16 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/30 animate-pulse">
            <Clock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">In Waiting Room</h2>
            <p className="text-slate-300 text-sm leading-relaxed">{lobbyMessage}</p>
            <p className="text-xs text-slate-500">The host has been notified of your presence.</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
          >
            Cancel & Return
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center p-4 sm:p-6 lg:p-8">
      
      <div className="max-w-4xl mx-auto w-full space-y-6">
        
        {/* Meeting Details Bar */}
        <div className="glass-panel p-4 sm:p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 text-xs font-bold border border-indigo-500/20">
              Ready to Join
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-white mt-1">{meeting?.title}</h1>
            <p className="text-xs text-slate-400">Host: {meeting?.host_name || 'Meeting Host'}</p>
          </div>
          <div className="text-xs text-slate-400">
            Meeting ID: <span className="text-white font-mono font-bold">{meeting?.meeting_code}</span>
          </div>
        </div>

        {/* Video Preview & Controls Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Video Preview Canvas (2 Columns) */}
          <div className="md:col-span-2 glass-panel p-3 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="relative aspect-video rounded-xl bg-slate-900 overflow-hidden flex items-center justify-center border border-slate-800">
              {videoEnabled && localStream ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                    <User className="w-8 h-8" />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">Camera is Off</p>
                </div>
              )}

              {/* Bottom Media Controls overlay */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 rounded-full glass-panel border border-slate-700/80 shadow-xl">
                <button
                  onClick={toggleMic}
                  className={`p-3 rounded-full transition-colors ${
                    audioEnabled ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  }`}
                  title={audioEnabled ? 'Mute Mic' : 'Unmute Mic'}
                >
                  {audioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                </button>

                <button
                  onClick={toggleCamera}
                  className={`p-3 rounded-full transition-colors ${
                    videoEnabled ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  }`}
                  title={videoEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
                >
                  {videoEnabled ? <VideoIcon className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 text-center mt-2">
              Check your audio and video streams before entering the live meeting room.
            </p>
          </div>

          {/* User Display Name & Join Form */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <h3 className="font-bold text-white text-base">Your Information</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Display Name in Meeting
                </label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* Status checklist */}
              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Microphone Status</span>
                  <span className={audioEnabled ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {audioEnabled ? 'Active' : 'Muted'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Camera Status</span>
                  <span className={videoEnabled ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                    {videoEnabled ? 'Active' : 'Disabled'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800">
              <button
                onClick={handleJoin}
                disabled={joining}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                {joining ? 'Entering Room...' : 'Join Meeting Now'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
