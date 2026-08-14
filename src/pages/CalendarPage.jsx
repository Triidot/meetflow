import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Calendar as CalendarIcon, Clock, Plus, Video, Copy, Check, Filter } from 'lucide-react';

export const CalendarPage = ({ onOpenCreateModal, onOpenJoinModal }) => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('month'); // 'day' | 'week' | 'month'

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const data = await api.getMeetings();
      setMeetings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onOpenCreateModal={onOpenCreateModal} onOpenJoinModal={onOpenJoinModal} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border border-slate-800">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <CalendarIcon className="w-7 h-7 text-indigo-400" /> Meeting Calendar
            </h1>
            <p className="text-sm text-slate-400 mt-1">Manage and view your scheduled video calls and events.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'month' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Month
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'week' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'day' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
              >
                Day
              </button>
            </div>

            <button
              onClick={onOpenCreateModal}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Schedule Event
            </button>
          </div>
        </div>

        {/* Scheduled Events Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full p-8 text-center glass-panel rounded-2xl text-slate-500">Loading schedule...</div>
          ) : meetings.length === 0 ? (
            <div className="col-span-full p-12 text-center glass-panel rounded-2xl border border-slate-800 space-y-3">
              <CalendarIcon className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-sm">No scheduled events in your calendar yet.</p>
            </div>
          ) : (
            meetings.map(m => (
              <div key={m.id} className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-mono font-bold border border-indigo-500/20">
                      {m.meeting_code}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      m.status === 'scheduled' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {m.status.toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-base">{m.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{m.description || 'No description provided.'}</p>
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-3 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Date & Time</span>
                    <span className="font-semibold text-white">{m.scheduled_date} at {m.start_time}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Duration</span>
                    <span className="font-semibold text-white">{m.duration} mins</span>
                  </div>

                  <button
                    onClick={() => navigate(`/meeting/${m.meeting_code}`)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Video className="w-3.5 h-3.5" /> Launch Meeting
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};
