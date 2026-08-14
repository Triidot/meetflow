import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Video, Copy, Check, Lock, Shield, Settings, Play } from 'lucide-react';

export const PersonalRoomPage = ({ onOpenCreateModal, onOpenJoinModal }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [waitingRoom, setWaitingRoom] = useState(true);
  const [password, setPassword] = useState('');
  const [participantMic, setParticipantMic] = useState(true);
  const [participantCam, setParticipantCam] = useState(true);
  const [saved, setSaved] = useState(false);

  const username = user?.email ? user.email.split('@')[0] : 'user';
  const personalRoomCode = `r-${username}`;
  const personalRoomUrl = `${window.location.origin}/meeting/${personalRoomCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(personalRoomUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleStartPersonalRoom = () => {
    navigate(`/meeting/${personalRoomCode}`);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onOpenCreateModal={onOpenCreateModal} onOpenJoinModal={onOpenJoinModal} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Personal Room Hero Card */}
        <div className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
                Permanent Personal Space
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                {user?.name}'s Personal Meeting Room
              </h1>
              <p className="text-xs text-slate-400">
                Your dedicated room link never changes. Use it for instant 1-on-1s or recurring team catchups.
              </p>
            </div>

            <button
              onClick={handleStartPersonalRoom}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-2 active:scale-95 transition-all"
            >
              <Play className="w-4 h-4 fill-white" />
              Start Personal Room
            </button>
          </div>

          {/* Copy Link Input Box */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full font-mono text-sm text-indigo-300 truncate">
              {personalRoomUrl}
            </div>

            <button
              onClick={handleCopyLink}
              className="w-full sm:w-auto px-4 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30 flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard!' : 'Copy Link'}
            </button>
          </div>
        </div>

        {/* Room Configuration Form */}
        <div className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" /> Personal Room Settings
          </h2>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            {saved && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                Personal room configuration saved successfully!
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-slate-400" /> Room Password
                </label>
                <input
                  type="text"
                  placeholder="Optional password (e.g. 12345)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div>
                  <p className="text-xs font-semibold text-white">Require Waiting Room Approval</p>
                  <p className="text-[10px] text-slate-400">Guests must wait for host entry</p>
                </div>
                <input
                  type="checkbox"
                  checked={waitingRoom}
                  onChange={(e) => setWaitingRoom(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
              >
                Save Settings
              </button>
            </div>
          </form>
        </div>

      </main>

      <Footer />
    </div>
  );
};
