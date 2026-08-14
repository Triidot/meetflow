import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { X, Calendar, Clock, Lock, Shield, Mic, Video as VideoIcon, Globe, Sparkles } from 'lucide-react';

export const CreateMeetingModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('instant'); // 'instant' | 'schedule'

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('14:00');
  const [duration, setDuration] = useState(30);
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [password, setPassword] = useState('');
  const [waitingRoom, setWaitingRoom] = useState(true);
  const [participantMic, setParticipantMic] = useState(true);
  const [participantCam, setParticipantCam] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const isInstant = activeTab === 'instant';
      const meetingData = {
        title: title || (isInstant ? 'Instant Video Meeting' : 'Scheduled Meeting'),
        description,
        scheduled_date: scheduledDate,
        start_time: startTime,
        duration: Number(duration),
        timezone,
        password,
        waiting_room: waitingRoom,
        participant_mic_enabled: participantMic,
        participant_cam_enabled: participantCam,
        is_instant: isInstant
      };

      const res = await api.createMeeting(meetingData);
      setLoading(false);
      onClose();

      if (isInstant) {
        navigate(`/meeting/${res.meeting.meeting_code}`);
      } else {
        alert(`Meeting scheduled successfully!\nMeeting ID: ${res.meeting.meeting_code}\nLink: ${res.join_url}`);
        navigate('/dashboard');
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Failed to create meeting');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl glass-panel rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h3 className="font-heading text-lg font-bold text-white">Create New Meeting</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-4 flex border-b border-slate-800/80 gap-4">
          <button
            onClick={() => setActiveTab('instant')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'instant'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Start Instant Meeting
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'schedule'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Schedule for Later
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Meeting Title
            </label>
            <input
              type="text"
              placeholder={activeTab === 'instant' ? "Quick Sync" : "Team Product Review"}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Agenda or notes for participants..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {activeTab === 'schedule' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Date
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" /> Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Duration
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>1 Hour</option>
                  <option value={90}>1.5 Hours</option>
                </select>
              </div>
            </div>
          )}

          {/* Security Settings */}
          <div className="pt-2 border-t border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-cyan-400" /> Security & Access Controls
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-slate-400" /> Meeting Password (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 123456"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/50 border border-slate-800">
                <div>
                  <p className="text-xs font-semibold text-white">Enable Waiting Room</p>
                  <p className="text-[10px] text-slate-400">Host must approve participants</p>
                </div>
                <input
                  type="checkbox"
                  checked={waitingRoom}
                  onChange={(e) => setWaitingRoom(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-800 border-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Participant Permissions */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Initial Participant Permissions</h4>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/50 border border-slate-800">
              <span className="text-xs text-slate-300 flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-slate-400" /> Allow Microphone on Entry
              </span>
              <input
                type="checkbox"
                checked={participantMic}
                onChange={(e) => setParticipantMic(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-800 border-slate-700"
              />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/50 border border-slate-800">
              <span className="text-xs text-slate-300 flex items-center gap-1.5">
                <VideoIcon className="w-3.5 h-3.5 text-slate-400" /> Allow Camera on Entry
              </span>
              <input
                type="checkbox"
                checked={participantCam}
                onChange={(e) => setParticipantCam(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-800 border-slate-700"
              />
            </div>
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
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
              {loading ? 'Generating...' : activeTab === 'instant' ? 'Start Meeting Now' : 'Schedule Meeting'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
