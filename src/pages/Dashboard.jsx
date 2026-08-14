import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Video, Plus, Play, Calendar, Copy, Check, Clock, Users, ArrowUpRight, ShieldAlert, Sparkles } from 'lucide-react';

export const Dashboard = ({ onOpenCreateModal, onOpenJoinModal }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      const data = await api.getMeetings();
      setMeetings(data);
    } catch (err) {
      console.error('Error loading dashboard meetings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPersonalLink = () => {
    const username = user?.email ? user.email.split('@')[0] : 'user';
    const link = `${window.location.origin}/meeting/r-${username}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleStartInstantNow = async () => {
    try {
      const res = await api.createMeeting({
        title: `${user?.name || 'User'}'s Instant Sync`,
        is_instant: true
      });
      navigate(`/meeting/${res.meeting.meeting_code}`);
    } catch (err) {
      alert('Error creating instant meeting');
    }
  };

  const upcomingMeetings = meetings.filter(m => m.status === 'scheduled');
  const recentMeetings = meetings.filter(m => m.status === 'completed' || m.status === 'live');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onOpenCreateModal={onOpenCreateModal} onOpenJoinModal={onOpenJoinModal} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome Section */}
        <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5" /> Workspace Active
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
              Good day, <span className="text-gradient">{user?.name || 'Member'}</span>
            </h1>
            <p className="text-sm text-slate-400">
              Host HD video meetings, invite team members, or start your personal room instant session.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10 w-full sm:w-auto">
            <button
              onClick={handleStartInstantNow}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Video className="w-4 h-4" />
              New Instant Meeting
            </button>

            <button
              onClick={onOpenJoinModal}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Play className="w-4 h-4 text-indigo-400" />
              Join Meeting
            </button>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <button
            onClick={handleStartInstantNow}
            className="glass-card p-5 rounded-xl border border-slate-800 text-left hover:border-indigo-500/50 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center mb-3 border border-indigo-500/30 group-hover:scale-110 transition-transform">
              <Video className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-sm">Start Instant</h3>
            <p className="text-xs text-slate-400 mt-0.5">Launch video room now</p>
          </button>

          <button
            onClick={onOpenCreateModal}
            className="glass-card p-5 rounded-xl border border-slate-800 text-left hover:border-cyan-500/50 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-cyan-600/20 text-cyan-400 flex items-center justify-center mb-3 border border-cyan-500/30 group-hover:scale-110 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-sm">Schedule Meeting</h3>
            <p className="text-xs text-slate-400 mt-0.5">Set date, time & security</p>
          </button>

          <button
            onClick={onOpenJoinModal}
            className="glass-card p-5 rounded-xl border border-slate-800 text-left hover:border-purple-500/50 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center mb-3 border border-purple-500/30 group-hover:scale-110 transition-transform">
              <Play className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-sm">Join with Code</h3>
            <p className="text-xs text-slate-400 mt-0.5">Enter meeting ID or URL</p>
          </button>

          <button
            onClick={handleCopyPersonalLink}
            className="glass-card p-5 rounded-xl border border-slate-800 text-left hover:border-emerald-500/50 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-3 border border-emerald-500/30 group-hover:scale-110 transition-transform">
              {copiedLink ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
            </div>
            <h3 className="font-bold text-white text-sm">
              {copiedLink ? 'Link Copied!' : 'Personal Link'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Copy permanent room link</p>
          </button>

        </div>

        {/* Upcoming & Recent Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Upcoming Meetings (2 Columns) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" /> Upcoming Scheduled Meetings
              </h2>
              <span className="text-xs text-slate-400 bg-slate-900 px-2.5 py-1 rounded-full border border-slate-800">
                {upcomingMeetings.length} Scheduled
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center glass-panel rounded-2xl text-slate-500 text-sm">Loading upcoming meetings...</div>
            ) : upcomingMeetings.length === 0 ? (
              <div className="p-8 text-center glass-panel rounded-2xl border border-slate-800 space-y-3">
                <p className="text-slate-400 text-sm">No upcoming meetings scheduled.</p>
                <button
                  onClick={onOpenCreateModal}
                  className="px-4 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30"
                >
                  Schedule Your First Meeting
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingMeetings.map(mtg => (
                  <div key={mtg.id} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white text-base">{mtg.title}</h3>
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold border border-indigo-500/20 uppercase">
                          {mtg.meeting_code}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-500" /> {mtg.scheduled_date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-500" /> {mtg.start_time} ({mtg.duration}m)</span>
                        <span>Host: {mtg.host_name}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/meeting/${mtg.meeting_code}`)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 transition-all"
                    >
                      Start / Join Room
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent History Sidebar */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" /> Recent Activity
            </h2>

            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
              {recentMeetings.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No recent meeting history recorded.</p>
              ) : (
                recentMeetings.slice(0, 5).map(mtg => (
                  <div key={mtg.id} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white truncate max-w-[180px]">{mtg.title}</p>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        mtg.status === 'live' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {mtg.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{mtg.scheduled_date}</span>
                      <span>{mtg.duration} mins</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
};
