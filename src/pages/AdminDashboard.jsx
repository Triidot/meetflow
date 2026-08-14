import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Shield, Users, Video, Activity, UserX, CheckCircle, Clock, Server, AlertTriangle, RefreshCw } from 'lucide-react';

export const AdminDashboard = ({ onOpenCreateModal, onOpenJoinModal }) => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'logs'

  useEffect(() => {
    if (!isAdmin) {
      alert('Access denied: Admin privileges required.');
      navigate('/dashboard');
      return;
    }
    fetchAdminData();
  }, [isAdmin]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [s, u, l] = await Promise.all([
        api.getAdminStats(),
        api.getAdminUsers(),
        api.getAdminLogs()
      ]);
      setStats(s);
      setUsers(u);
      setLogs(l);
    } catch (err) {
      console.error('Error loading admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspendUser = async (userId) => {
    if (!confirm('Are you sure you want to suspend this user?')) return;
    try {
      await api.suspendUser(userId);
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReactivateUser = async (userId) => {
    try {
      await api.reactivateUser(userId);
      fetchAdminData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-slate-400 text-sm">Loading admin metrics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onOpenCreateModal={onOpenCreateModal} onOpenJoinModal={onOpenJoinModal} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Admin Header Bar */}
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold border border-cyan-500/20 mb-2">
              <Shield className="w-3.5 h-3.5" /> Platform Security & Admin Console
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">System Administration</h1>
            <p className="text-xs text-slate-400">Monitor active meetings, user accounts, and security audit logs.</p>
          </div>

          <button
            onClick={fetchAdminData}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Metrics
          </button>
        </div>

        {/* Top Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Users</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-extrabold text-white">{stats?.users?.total || 0}</span>
              <p className="text-[11px] text-slate-400 mt-1">
                {stats?.users?.active} active, {stats?.users?.suspended} suspended
              </p>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold uppercase">Active Meetings</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                <Video className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-extrabold text-emerald-400">{stats?.meetings?.live || 0}</span>
              <p className="text-[11px] text-slate-400 mt-1">
                {stats?.meetings?.total} total sessions hosted
              </p>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold uppercase">Avg Meeting Duration</span>
              <div className="w-8 h-8 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-3xl font-extrabold text-white">{stats?.meetings?.avgDuration || 30} mins</span>
              <p className="text-[11px] text-slate-400 mt-1">Across all sessions</p>
            </div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold uppercase">System Health</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-600/20 text-cyan-400 flex items-center justify-center">
                <Server className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-xl font-extrabold text-cyan-400">{stats?.system?.status}</span>
              <p className="text-[11px] text-slate-400 mt-1 truncate">{stats?.system?.mediaService}</p>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-4 border-b border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'overview' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-400'
            }`}
          >
            User Management ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'logs' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-400'
            }`}
          >
            Security Audit Logs ({logs.length})
          </button>
        </div>

        {/* Users Table */}
        {activeTab === 'overview' && (
          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase font-bold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">User</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Hosted Meetings</th>
                    <th className="py-3.5 px-4">Joined Date</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <img src={u.profile_image} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p className="font-bold text-white">{u.name}</p>
                          <p className="text-[11px] text-slate-400">{u.email}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4 font-semibold">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-extrabold ${
                          u.role === 'admin' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                          u.account_status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {u.account_status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-bold">{u.meeting_count}</td>
                      <td className="py-4 px-4 text-slate-400">{u.created_at?.split('T')[0]}</td>
                      <td className="py-4 px-6 text-right">
                        {u.role !== 'admin' && (
                          u.account_status === 'active' ? (
                            <button
                              onClick={() => handleSuspendUser(u.id)}
                              className="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 text-xs font-semibold border border-rose-500/30"
                            >
                              Suspend
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReactivateUser(u.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 text-xs font-semibold border border-emerald-500/30"
                            >
                              Reactivate
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Audit Logs Table */}
        {activeTab === 'logs' && (
          <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400 uppercase font-bold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-6">Timestamp</th>
                    <th className="py-3.5 px-4">Action Event</th>
                    <th className="py-3.5 px-6">Details</th>
                    <th className="py-3.5 px-4">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {logs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-900/40 transition-colors font-mono text-[11px]">
                      <td className="py-3.5 px-6 text-slate-400">{log.created_at}</td>
                      <td className="py-3.5 px-4 font-bold text-cyan-400">{log.action}</td>
                      <td className="py-3.5 px-6 text-slate-200">{log.details}</td>
                      <td className="py-3.5 px-4 text-slate-400">{log.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};
