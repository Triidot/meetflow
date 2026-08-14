import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { X, LogIn, Key, ArrowRight } from 'lucide-react';

export const JoinMeetingModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [meetingInput, setMeetingInput] = useState('');
  const [password, setPassword] = useState('');
  const [requiresPassword, setRequiresPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const extractCode = (str) => {
    let clean = str.trim();
    if (clean.includes('/meeting/')) {
      clean = clean.split('/meeting/')[1].split('?')[0];
    } else if (clean.includes('/r/')) {
      clean = clean.split('/r/')[1].split('?')[0];
    }
    return clean;
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!meetingInput.trim()) return;

    setLoading(true);
    setError(null);

    const code = extractCode(meetingInput);

    try {
      const meeting = await api.getMeetingByCode(code);
      
      if (meeting.password && !password && !requiresPassword) {
        setRequiresPassword(true);
        setLoading(false);
        return;
      }

      onClose();
      navigate(`/lobby/${meeting.meeting_code}${password ? `?pwd=${encodeURIComponent(password)}` : ''}`);
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Unable to find or join meeting');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md glass-panel rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden p-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <LogIn className="w-5 h-5 text-indigo-400" />
            <h3 className="font-heading text-lg font-bold text-white">Join Meeting</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleJoin} className="mt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Meeting ID or Invite Link
            </label>
            <input
              type="text"
              placeholder="e.g. meet-8a2b-9c4d-1e3f or meetflow.com/meeting/..."
              value={meetingInput}
              onChange={(e) => {
                setMeetingInput(e.target.value);
                setRequiresPassword(false);
              }}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          {requiresPassword && (
            <div className="animate-in fade-in slide-in-from-top-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-amber-400" /> Meeting Password Required
              </label>
              <input
                type="password"
                placeholder="Enter password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-amber-500/50 text-white text-sm focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
            >
              {loading ? 'Validating...' : 'Continue to Lobby'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
