import React, { useState, useEffect } from 'react';
import { Mic, Plus, Trophy, Play, Square, Edit, Trash2, Calendar, Users, Award, ShieldAlert, Check, X, RefreshCw, ChevronRight } from 'lucide-react';
import AdminLayout from '../AdminLayout';
import api from '../../../utils/api';

export default function VivaDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState([]);
  const [stats, setStats] = useState({
    total_sessions: 0,
    active_sessions: 0,
    average_score: 0,
    pass_rate: 0
  });

  // Leaderboard state
  const [resultSessionId, setResultSessionId] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [resultLoading, setResultLoading] = useState(false);

  // Message notifications simulation/styling
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      await Promise.all([loadSessions(), loadStats()]);
    } catch (e) {
      showNotification(e.message || 'Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSessions = async () => {
    const data = await api.vivaGetSessions();
    setSessions(data || []);
  };

  const loadStats = async () => {
    const data = await api.vivaGetDashboard();
    setStats(data || {
      total_sessions: 0,
      active_sessions: 0,
      average_score: 0,
      pass_rate: 0
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleNavigate = (path) => {
    window.history.pushState(null, '', path);
  };

  // Status mapping to premium styles
  const getStatusConfig = (status) => {
    const map = {
      'Active': { text: 'Active Now', bg: 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20' },
      'Scheduled': { text: 'Scheduled', bg: 'bg-[#6366F1]/10 text-[#6366F1] border-[#6366F1]/20' },
      'Completed': { text: 'Completed', bg: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' },
      'Draft': { text: 'Draft', bg: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
      'Cancelled': { text: 'Cancelled', bg: 'bg-rose-500/10 text-rose-500 border-rose-500/20' }
    };
    return map[status] || { text: status, bg: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20' };
  };

  const toggleSession = async (session) => {
    try {
      if (session.status_display === 'Active') {
        await api.vivaUpdateSessionStatus(session.id, 'completed');
        showNotification('Viva session ended successfully');
      } else if (session.status_display === 'Scheduled' || session.status_display === 'Draft') {
        await api.vivaUpdateSessionStatus(session.id, 'active');
        showNotification('Viva session activated live!');
      } else {
        showNotification(`Cannot toggle session status from "${session.status_display}"`, 'info');
        return;
      }
      loadSessions();
      loadStats();
    } catch (e) {
      showNotification(e.message || 'Failed to update session status', 'error');
    }
  };

  const deleteSession = async (session) => {
    if (!window.confirm(`Are you sure you want to delete "${session.title}"?`)) return;
    try {
      await api.vivaDeleteSession(session.id);
      showNotification('Session deleted successfully');
      loadSessions();
      loadStats();
    } catch (e) {
      showNotification(e.message || 'Error deleting session', 'error');
    }
  };

  const viewResults = (session) => {
    setResultSessionId(session.id);
    setActiveTab('results');
    loadLeaderboard(session.id);
  };

  const handleSessionChange = (e) => {
    const id = e.target.value;
    setResultSessionId(id);
    if (id) {
      loadLeaderboard(id);
    } else {
      setLeaderboard([]);
    }
  };

  const loadLeaderboard = async (sessionId) => {
    setResultLoading(true);
    try {
      const data = await api.vivaGetLeaderboard(sessionId);
      setLeaderboard(data || []);
    } catch (e) {
      showNotification(e.message || 'Failed to load leaderboard', 'error');
    } finally {
      setResultLoading(false);
    }
  };

  return (
    <AdminLayout activeTab="admin-viva-dashboard">
      <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full relative">
        {/* Floating Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-300 animate-slide-in ${
            notification.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              : notification.type === 'info'
              ? 'bg-zinc-500/10 border-zinc-500/20 text-zinc-400'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <span className="text-xs font-bold">{notification.message}</span>
            <button onClick={() => setNotification(null)} className="hover:text-white">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Mic size={14} className="text-[#6366F1]" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Conversational Oral grading</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              AI Viva System Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavigate('/admin/viva/create')}
              className="bg-[#6366F1] text-white border border-[#6366F1]/30 hover:bg-[#6366F1]/80 hover:shadow-lg hover:shadow-[#6366F1]/20 transition-all rounded-lg text-xs font-bold px-4 py-2.5 flex items-center gap-2"
            >
              <Plus size={14} />
              Schedule New Viva
            </button>
            <button
              onClick={loadAll}
              className="bg-[#111114] text-[#A1A1AA] border border-[#1F1F23] hover:text-white hover:bg-[#151518] transition-all rounded-lg p-2.5"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-[#1F1F23] gap-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`pb-3 relative transition-all ${
              activeTab === 'dashboard' ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Dashboard
            {activeTab === 'dashboard' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#6366F1]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`pb-3 relative transition-all ${
              activeTab === 'results' ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Results & Leaderboards
            {activeTab === 'results' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#6366F1]" />
            )}
          </button>
        </div>

        {activeTab === 'dashboard' ? (
          <div className="space-y-8 animate-fade-in">
            {/* Stat Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Card 1 */}
              <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Total Sessions</p>
                <h3 className="text-3xl font-black text-white tracking-tight">{stats.total_sessions || 0}</h3>
                <span className="text-[9px] font-bold text-[#A1A1AA] mt-1 inline-block">Registered exams</span>
              </div>
              {/* Card 2 */}
              <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Active Now</p>
                <h3 className="text-3xl font-black text-[#10B981] tracking-tight">{stats.active_sessions || 0}</h3>
                <span className="text-[9px] font-bold text-[#10B981] mt-1 inline-block">Students taking tests</span>
              </div>
              {/* Card 3 */}
              <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Average Score</p>
                <h3 className="text-3xl font-black text-white tracking-tight">{stats.average_score || 0}%</h3>
                <span className="text-[9px] font-bold text-[#A1A1AA] mt-1 inline-block">Conversational assessment avg</span>
              </div>
              {/* Card 4 */}
              <div className="p-5 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/60 backdrop-blur-md relative overflow-hidden group">
                <p className="text-[10px] uppercase font-extrabold text-[#A1A1AA] tracking-wider mb-1">Pass Rate</p>
                <h3 className="text-3xl font-black text-indigo-400 tracking-tight">{stats.pass_rate || 0}%</h3>
                <span className="text-[9px] font-bold text-[#6366F1] mt-1 inline-block">Scores &gt; passing threshold</span>
              </div>
            </div>

            {/* Sessions Table Panel */}
            <div className="rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md overflow-hidden">
              <div className="px-6 py-5 border-b border-[#1F1F23] flex items-center justify-between bg-[#08080A]/40">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-white">Your Viva Sessions</h3>
                <button
                  onClick={() => handleNavigate('/admin/viva/create')}
                  className="text-xs text-[#6366F1] hover:text-white font-bold transition-all flex items-center gap-1"
                >
                  Create Session <ChevronRight size={14} />
                </button>
              </div>

              {loading ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <div className="h-8 w-8 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin mb-4" />
                  <span className="text-xs text-[#A1A1AA] font-bold uppercase tracking-wider">Syncing Sessions...</span>
                </div>
              ) : sessions.length === 0 ? (
                <div className="p-16 text-center text-[#A1A1AA] text-xs font-semibold space-y-3">
                  <p>No viva sessions scheduled yet.</p>
                  <button
                    onClick={() => handleNavigate('/admin/viva/create')}
                    className="bg-[#111114] border border-[#1F1F23] hover:text-white px-4 py-2 rounded-lg text-xs font-bold"
                  >
                    Schedule Your First Viva
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#1F1F23] text-[#A1A1AA] uppercase font-bold tracking-wider bg-[#08080A]/20">
                        <th className="px-6 py-4">Title</th>
                        <th className="px-6 py-4">Subject</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Scheduled Start</th>
                        <th className="px-6 py-4 text-center">Questions</th>
                        <th className="px-6 py-4 text-center">Students</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F1F23]/60">
                      {sessions.map((session) => {
                        const statusConfig = getStatusConfig(session.status_display);
                        return (
                          <tr key={session.id} className="hover:bg-[#111114]/40 transition-colors">
                            <td className="px-6 py-4.5 font-bold text-white max-w-[200px] truncate">{session.title}</td>
                            <td className="px-6 py-4.5 text-[#A1A1AA] font-semibold">{session.subject_name || 'General'}</td>
                            <td className="px-6 py-4.5">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${statusConfig.bg}`}>
                                {statusConfig.text}
                              </span>
                            </td>
                            <td className="px-6 py-4.5 text-[#A1A1AA] font-mono">
                              {session.scheduled_start ? new Date(session.scheduled_start).toLocaleString() : '-'}
                            </td>
                            <td className="px-6 py-4.5 text-center font-bold text-white">{session.total_questions}</td>
                            <td className="px-6 py-4.5 text-center font-bold text-white">{session.participant_count || 0}</td>
                            <td className="px-6 py-4.5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => viewResults(session)}
                                  className="p-1.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 hover:bg-amber-500/20 transition-all"
                                  title="View Results & Leaderboard"
                                >
                                  <Trophy size={13} />
                                </button>
                                <button
                                  onClick={() => toggleSession(session)}
                                  className={`p-1.5 rounded transition-all ${
                                    session.status_display === 'Active'
                                      ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                                      : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                                  }`}
                                  title={session.status_display === 'Active' ? 'End Session' : 'Activate Session'}
                                >
                                  {session.status_display === 'Active' ? <Square size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
                                </button>
                                <button
                                  onClick={() => handleNavigate(`/admin/viva/create?edit=${session.id}`)}
                                  className="p-1.5 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all"
                                  title="Edit Session"
                                >
                                  <Edit size={13} />
                                </button>
                                <button
                                  onClick={() => deleteSession(session)}
                                  className="p-1.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/20 transition-all"
                                  title="Delete Session"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            {/* Results Filter & Leaderboards */}
            <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F1F23]/60 pb-5">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-white">Results & Leaderboards</h3>
                  <p className="text-[11px] text-[#A1A1AA] font-bold mt-1">Select a scheduled viva session to view student responses and score logs.</p>
                </div>
                <select
                  value={resultSessionId}
                  onChange={handleSessionChange}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs font-bold text-white px-4 py-2 outline-none cursor-pointer min-w-[200px]"
                >
                  <option value="">Select a Session</option>
                  {sessions.map(s => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>

              {resultLoading ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <div className="h-8 w-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
                  <span className="text-xs text-[#A1A1AA] font-bold uppercase tracking-wider">Syncing Leaderboard Results...</span>
                </div>
              ) : !resultSessionId ? (
                <div className="p-12 text-center text-[#A1A1AA] text-xs font-bold">
                  Please select a session from the dropdown above to load results.
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="p-12 text-center text-[#A1A1AA] text-xs font-bold">
                  No student has submitted an evaluation for this session yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#1F1F23] text-[#A1A1AA] uppercase font-bold tracking-wider bg-[#08080A]/20">
                        <th className="px-6 py-4 w-16">Rank</th>
                        <th className="px-6 py-4">Student</th>
                        <th className="px-6 py-4 text-center">Score Percentage</th>
                        <th className="px-6 py-4 text-center">Outcome</th>
                        <th className="px-6 py-4 text-center">Total Score</th>
                        <th className="px-6 py-4 text-right">Flags</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1F1F23]/60">
                      {leaderboard.map((row) => (
                        <tr key={row.rank} className="hover:bg-[#111114]/40 transition-colors">
                          <td className="px-6 py-4.5 font-black text-white">{row.rank}</td>
                          <td className="px-6 py-4.5">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-900 flex items-center justify-center font-bold text-[10px] text-white">
                                {row.student_name ? row.student_name.slice(0,2).toUpperCase() : 'ST'}
                              </span>
                              <span className="font-bold text-white">{row.student_name || 'Student'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4.5 text-center">
                            <span className={`font-black text-sm ${row.passed ? 'text-[#10B981]' : 'text-rose-500'}`}>
                              {row.percentage}%
                            </span>
                          </td>
                          <td className="px-6 py-4.5 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                              row.passed
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            }`}>
                              {row.passed ? 'Passed' : 'Failed'}
                            </span>
                          </td>
                          <td className="px-6 py-4.5 text-center font-bold text-white">{row.total_score}</td>
                          <td className="px-6 py-4.5 text-right">
                            {row.flagged ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/20 text-[9px] text-rose-500 font-extrabold uppercase">
                                <ShieldAlert size={10} /> Flagged
                              </span>
                            ) : (
                              <span className="text-zinc-500">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
