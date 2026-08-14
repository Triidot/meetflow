import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { History, Search, Filter, Calendar, Clock, Video, Users } from 'lucide-react';

export const HistoryPage = ({ onOpenCreateModal, onOpenJoinModal }) => {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await api.getMeetings();
      setMeetings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = meetings.filter(m => {
    if (activeTab === 'upcoming' && m.status !== 'scheduled') return false;
    if (activeTab === 'completed' && m.status !== 'completed') return false;
    if (activeTab === 'cancelled' && m.status !== 'cancelled') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return m.title.toLowerCase().includes(q) || m.meeting_code.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onOpenCreateModal={onOpenCreateModal} onOpenJoinModal={onOpenJoinModal} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
                <History className="w-7 h-7 text-indigo-400" /> Meeting History & Records
              </h1>
              <p className="text-sm text-slate-400 mt-1">Review past meeting logs, duration stats, and upcoming sessions.</p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search meeting title or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80 overflow-x-auto text-xs font-semibold">
            {['all', 'upcoming', 'completed', 'cancelled'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl capitalize transition-colors ${
                  activeTab === tab
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">Loading meeting history...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm space-y-2">
              <p>No meetings matching the selected filter criteria.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase font-bold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">Meeting Title</th>
                    <th className="py-3.5 px-4">Meeting ID</th>
                    <th className="py-3.5 px-4">Date & Time</th>
                    <th className="py-3.5 px-4">Duration</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filtered.map(mtg => (
                    <tr key={mtg.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-4 px-6 font-bold text-white">
                        {mtg.title}
                        <p className="text-[11px] font-normal text-slate-400">Host: {mtg.host_name}</p>
                      </td>
                      <td className="py-4 px-4 font-mono font-bold text-indigo-400">{mtg.meeting_code}</td>
                      <td className="py-4 px-4">{mtg.scheduled_date} at {mtg.start_time}</td>
                      <td className="py-4 px-4">{mtg.duration} mins</td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                          mtg.status === 'live'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : mtg.status === 'scheduled'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : mtg.status === 'completed'
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {mtg.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {mtg.status !== 'cancelled' && (
                          <button
                            onClick={() => navigate(`/meeting/${mtg.meeting_code}`)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 text-xs font-semibold border border-indigo-500/30"
                          >
                            Rejoin
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      <Footer />
    </div>
  );
};
