import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, ArrowLeft, RefreshCw, Trophy, Bell, Clock,
  Download, X, CircleX, Eye, Users, FileText, Search
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

function formatTimeAgo(time) {
  if (!time) return '';
  const diff = Math.floor((Date.now() - new Date(time).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(time).toLocaleDateString();
}

function getResultStyle(result) {
  const map = {
    'Accepted': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20',
    'Wrong Answer': 'bg-rose-500/20 text-rose-400 border-rose-500/20',
    'Time Limit Exceeded': 'bg-amber-500/20 text-amber-400 border-amber-500/20',
    'Memory Limit Exceeded': 'bg-amber-500/20 text-amber-400 border-amber-500/20',
    'Runtime Error': 'bg-rose-500/20 text-rose-400 border-rose-500/20',
    'Compile Error': 'bg-zinc-500/20 text-zinc-400 border-zinc-500/20',
    'Pending': 'bg-zinc-500/20 text-zinc-400 border-zinc-500/20',
    'Judging': 'bg-sky-500/20 text-sky-400 border-sky-500/20',
  };
  return map[result] || 'bg-zinc-500/20 text-zinc-400 border-zinc-500/20';
}

export default function AdminContestLiveMonitor({ contestId }) {
  const [contest, setContest] = useState(null);
  const [contestTitle, setContestTitle] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [totalSubmissions, setTotalSubmissions] = useState(0);
  const [activeParticipants, setActiveParticipants] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [contestProgress, setContestProgress] = useState(0);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [activeTab, setActiveTab] = useState('submissions');
  const [toast, setToast] = useState(null);
  const intervalRef = useRef(null);
  const [showAnnouncementDialog, setShowAnnouncementDialog] = useState(false);
  const [showTimeExtDialog, setShowTimeExtDialog] = useState(false);
  const [showBlackBoxDialog, setShowBlackBoxDialog] = useState(false);
  const [timeExtTab, setTimeExtTab] = useState('grant');
  const [announcement, setAnnouncement] = useState({ title: '', content: '' });
  const [timeExtension, setTimeExtension] = useState({ user_id: null, extra_minutes: 0, penalty_cleared_minutes: 0, reason: '' });
  const [timeExtensions, setTimeExtensions] = useState([]);
  const [loadingExt, setLoadingExt] = useState(false);
  const [userSearch, setUserSearch] = useState([]);
  const [searchingUser, setSearchingUser] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [heatmapData, setHeatmapData] = useState([]);
  const [heatmapProblems, setHeatmapProblems] = useState([]);
  const [submissionRateTimeline, setSubmissionRateTimeline] = useState([]);
  const [submissionRateValues, setSubmissionRateValues] = useState([]);

  const showToastFn = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const updateTimeRemaining = useCallback(() => {
    if (!contest) return;
    const now = Date.now();
    const end = new Date(contest.end_time).getTime();
    const start = new Date(contest.start_time).getTime();
    const duration = end - start;
    const elapsed = now - start;
    if (now >= end) {
      setTimeRemaining('Contest Ended');
      setContestProgress(100);
      if (intervalRef.current) clearInterval(intervalRef.current);
    } else {
      const rem = end - now;
      const h = Math.floor(rem / 3600000);
      const m = Math.floor((rem % 3600000) / 60000);
      setTimeRemaining(`${h}h ${m}m`);
      setContestProgress(Math.round((elapsed / duration) * 100));
    }
  }, [contest]);

  const computeChartData = useCallback((subs) => {
    if (!subs || !subs.length) return;
    const problemStats = {};
    const problems = [];
    subs.forEach(sub => {
      const p = sub.problem || sub.problem_display_id || sub.problem_id;
      if (!p) return;
      if (!problemStats[p]) {
        problemStats[p] = { AC: 0, Total: 0 };
        problems.push(p);
      }
      problemStats[p].Total++;
      if (sub.result === 'Accepted' || sub.result === 0) {
        problemStats[p].AC++;
      }
    });
    const heatRows = [];
    problems.forEach((p, idx) => {
      heatRows.push([idx, 0, problemStats[p].AC]);
      heatRows.push([idx, 1, problemStats[p].Total - problemStats[p].AC]);
    });
    setHeatmapProblems(problems);
    setHeatmapData(heatRows);

    const now = new Date();
    const timeline = [];
    const values = [];
    for (let i = 29; i >= 0; i--) {
      const t = new Date(now.getTime() - i * 60000);
      const label = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
      timeline.push(label);
      const count = subs.filter(sub => {
        if (!sub.create_time) return false;
        const st = new Date(sub.create_time);
        return `${String(st.getHours()).padStart(2, '0')}:${String(st.getMinutes()).padStart(2, '0')}` === label;
      }).length;
      values.push(count);
    }
    setSubmissionRateTimeline(timeline);
    setSubmissionRateValues(values);
  }, []);

  const calculateActiveParticipants = useCallback((subs) => {
    const tenMinAgo = Date.now() - 600000;
    const active = new Set();
    (subs || []).forEach(sub => {
      if (sub.create_time && new Date(sub.create_time).getTime() > tenMinAgo) {
        active.add(sub.username);
      }
    });
    setActiveParticipants(active.size);
  }, []);

  const loadSubmissions = useCallback(async () => {
    setLoadingSubmissions(true);
    try {
      const res = await api.getAdminSubmissionList(0, 50, {
        contest_id: contestId,
        myself: false,
      });
      const results = res.results || [];
      setSubmissions(results);
      setTotalSubmissions(res.total || 0);
      calculateActiveParticipants(results);
      computeChartData(results);
    } catch (err) {
      showToastFn(err.message, 'error');
    } finally {
      setLoadingSubmissions(false);
    }
  }, [contestId, calculateActiveParticipants, computeChartData, showToastFn]);

  const loadContest = useCallback(async () => {
    try {
      const res = await api.getAdminContest(contestId);
      setContest(res);
      setContestTitle(res.title || '');
      updateTimeRemaining();
    } catch (_) {}
  }, [contestId, updateTimeRemaining]);

  const loadLeaderboardFn = useCallback(async () => {
    setLoadingLeaderboard(true);
    try {
      const res = await api.getAdminContestDetail(contestId);
      setLeaderboard(res.leaderboard || []);
    } catch (_) {}
    setLoadingLeaderboard(false);
  }, [contestId]);

  useEffect(() => {
    if (!contestId) return;
    loadContest();
    loadSubmissions();
    loadLeaderboardFn();
    intervalRef.current = setInterval(() => {
      loadSubmissions();
      updateTimeRemaining();
      if (activeTab === 'leaderboard') loadLeaderboardFn();
    }, 5000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [contestId]);

  useEffect(() => { updateTimeRemaining(); }, [contest, updateTimeRemaining]);

  const rejudgeSubmission = async (id) => {
    if (!window.confirm('Rejudge this submission?')) return;
    try {
      await api.submissionRejudge(id);
      showToastFn('Rejudge request sent');
      setTimeout(loadSubmissions, 1000);
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const removeUser = async (userId) => {
    if (!window.confirm('Remove this user from the contest?')) return;
    try {
      await api.removeAdminContestUser({ contest_id: contestId, user_id: userId });
      showToastFn('User removed');
      loadLeaderboardFn();
      loadSubmissions();
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const reallowUser = async (userId) => {
    if (!window.confirm("Unflag and re-open this user's contest attempt?")) return;
    try {
      await api.reallowAdminContestUser({ contest_id: contestId, user_id: userId });
      showToastFn('User re-allowed');
      loadLeaderboardFn();
      loadSubmissions();
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const endContestEarly = async () => {
    if (!window.confirm('End this contest early? This action cannot be undone.')) return;
    try {
      await api.editAdminContest({
        id: contestId,
        end_time: new Date().toISOString(),
        title: contest.title,
        start_time: contest.start_time,
        contest_type: contest.contest_type,
        rule_type: contest.rule_type,
        description: contest.description,
        visible: contest.visible,
        real_time_rank: contest.real_time_rank,
        allowed_ip_ranges: contest.allowed_ip_ranges || [],
      });
      showToastFn('Contest ended');
      loadContest();
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const broadcastAnnouncement = async () => {
    if (!announcement.title || !announcement.content) {
      showToastFn('Please fill in both title and content', 'error');
      return;
    }
    try {
      await api.createAdminContestAnnouncement({
        contest_id: contestId,
        title: announcement.title,
        content: announcement.content,
        visible: true,
      });
      showToastFn('Announcement broadcasted!');
      setShowAnnouncementDialog(false);
      setAnnouncement({ title: '', content: '' });
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const searchUsers = async (query) => {
    if (query.length < 2) { setUserSearch([]); return; }
    setSearchingUser(true);
    try {
      const res = await api.getAdminUserList(0, 20, { keyword: query });
      setUserSearch(res.results || []);
    } catch (_) {}
    setSearchingUser(false);
  };

  const grantTimeExtension = async () => {
    if (!timeExtension.user_id) { showToastFn('Please select a user', 'error'); return; }
    if (timeExtension.extra_minutes === 0 && timeExtension.penalty_cleared_minutes === 0) {
      showToastFn('Please specify extra time or penalty to clear', 'error'); return;
    }
    try {
      await api.grantAdminTimeExtension({
        contest_id: contestId,
        user_id: timeExtension.user_id,
        extra_minutes: timeExtension.extra_minutes,
        penalty_cleared_minutes: timeExtension.penalty_cleared_minutes,
        reason: timeExtension.reason || 'Admin granted extension',
      });
      showToastFn('Extension granted');
      setTimeExtension({ user_id: null, extra_minutes: 0, penalty_cleared_minutes: 0, reason: '' });
      loadTimeExtList();
      setTimeExtTab('list');
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const loadTimeExtList = useCallback(async () => {
    setLoadingExt(true);
    try {
      const res = await api.getAdminTimeExtensions(contestId);
      setTimeExtensions(res || []);
    } catch (_) {}
    setLoadingExt(false);
  }, [contestId]);

  const deleteTimeExt = async (extId) => {
    if (!window.confirm('Remove this time extension?')) return;
    try {
      await api.deleteAdminTimeExtension(contestId, extId);
      showToastFn('Extension removed');
      loadTimeExtList();
    } catch (err) {
      showToastFn(err.message, 'error');
    }
  };

  const downloadBlackBox = async (format) => {
    setDownloading(true);
    try {
      const res = await api.downloadAdminBlackBox(contestId, format);
      const blob = new Blob([res]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contest_${contestId}_blackbox.${format === 'json' ? 'json' : 'zip'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setShowBlackBoxDialog(false);
      showToastFn('Black box downloaded');
    } catch (err) {
      showToastFn(err.message, 'error');
    }
    setDownloading(false);
  };

  return (
    <AdminLayout activeTab="admin-contests">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-xs font-bold border backdrop-blur-md ${toast.type === 'error' ? 'bg-rose-500/20 border-rose-500/30 text-rose-300' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'}`}>
          {toast.message}
        </div>
      )}

      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3 text-xs">
          <button onClick={() => window.history.pushState(null, '', '/admin/contests')} className="flex items-center gap-1.5 text-[#A1A1AA] hover:text-white transition-colors font-medium">
            <ArrowLeft size={14} /> Contests
          </button>
          <span className="text-[#3A3A40]">/</span>
          <span className="text-white font-bold">{contestTitle || `Contest #${contestId}`}</span>
          <span className="text-[#3A3A40]">/</span>
          <span className="text-emerald-400">Live Monitor</span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-5 text-center">
            <Clock size={28} className="mx-auto text-sky-400 mb-2" />
            <div className="text-2xl font-extrabold text-white">{timeRemaining || '...'}</div>
            <div className="text-[10px] text-[#A1A1AA] mt-1">Time Remaining</div>
            <div className="mt-2 h-1.5 rounded-full bg-[#1F1F23] overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${contestProgress}%`, backgroundColor: contestProgress === 100 ? '#10b981' : '#38bdf8' }} />
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-5 text-center">
            <Users size={28} className="mx-auto text-emerald-400 mb-2" />
            <div className="text-2xl font-extrabold text-white">{activeParticipants}</div>
            <div className="text-[10px] text-[#A1A1AA] mt-1">Active Participants (Last 10min)</div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-5 text-center">
            <FileText size={28} className="mx-auto text-amber-400 mb-2" />
            <div className="text-2xl font-extrabold text-white">{totalSubmissions}</div>
            <div className="text-[10px] text-[#A1A1AA] mt-1">Total Submissions</div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-5">
          <div className="text-xs font-extrabold text-white mb-3">Quick Actions</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setActiveTab('leaderboard'); loadLeaderboardFn(); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-bold hover:bg-sky-500/20 transition-all">
              <Eye size={12} /> View Live Leaderboard
            </button>
            <button onClick={() => setShowAnnouncementDialog(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold hover:bg-amber-500/20 transition-all">
              <Bell size={12} /> Broadcast Announcement
            </button>
            <button onClick={() => { setShowTimeExtDialog(true); loadTimeExtList(); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold hover:bg-emerald-500/20 transition-all">
              <Clock size={12} /> Time Extension
            </button>
            <button onClick={() => setShowBlackBoxDialog(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-500/10 border border-zinc-500/20 text-zinc-400 text-[10px] font-bold hover:bg-zinc-500/20 transition-all">
              <Download size={12} /> Download Black Box
            </button>
            <button onClick={endContestEarly} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold hover:bg-rose-500/20 transition-all">
              <CircleX size={12} /> End Contest Early
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
          <div className="flex border-b border-[#1F1F23]">
            {[
              { key: 'submissions', label: 'Live Submissions' },
              { key: 'leaderboard', label: 'Live Leaderboard' },
              { key: 'analytics', label: 'Analytics' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-xs font-bold transition-all relative ${activeTab === tab.key ? 'text-white' : 'text-[#3A3A40] hover:text-[#A1A1AA]'}`}
              >
                {tab.label}
                {activeTab === tab.key && <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-400 rounded-full" />}
              </button>
            ))}
            <div className="flex-1" />
            {activeTab === 'submissions' && (
              <div className="flex items-center pr-4 text-[10px] text-emerald-400">
                <RefreshCw size={10} className="mr-1 animate-spin" /> Auto-refreshing every 5s
              </div>
            )}
          </div>

          <div className="p-4">
            {activeTab === 'submissions' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-2 px-2 font-medium">ID</th>
                    <th className="text-left py-2 px-2 font-medium">When</th>
                    <th className="text-left py-2 px-2 font-medium">User</th>
                    <th className="text-left py-2 px-2 font-medium">Problem</th>
                    <th className="text-left py-2 px-2 font-medium">Result</th>
                    <th className="text-left py-2 px-2 font-medium">Language</th>
                    <th className="text-left py-2 px-2 font-medium">Time</th>
                    <th className="text-left py-2 px-2 font-medium">Memory</th>
                    <th className="text-left py-2 px-2 font-medium">Actions</th>
                  </tr></thead>
                  <tbody>
                    {loadingSubmissions ? (
                      <tr><td colSpan="9" className="text-center py-8 text-[#3A3A40]">Loading...</td></tr>
                    ) : submissions.length === 0 ? (
                      <tr><td colSpan="9" className="text-center py-8 text-[#3A3A40]">No submissions yet</td></tr>
                    ) : submissions.map(s => (
                      <tr key={s.id} className="border-b border-[#1F1F23] hover:bg-[#151518]/50 transition-colors">
                        <td className="py-2 px-2 text-white">{s.id}</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{formatTimeAgo(s.create_time)}</td>
                        <td className="py-2 px-2 text-white">{s.username || '-'}</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{s.problem || '-'}</td>
                        <td className="py-2 px-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${getResultStyle(s.result)}`}>{s.result || '-'}</span>
                        </td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{s.language || '-'}</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{(s.statistic_info?.time_cost != null ? `${s.statistic_info.time_cost} ms` : '-')}</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{(s.statistic_info?.memory_cost != null ? `${s.statistic_info.memory_cost} MB` : '-')}</td>
                        <td className="py-2 px-2">
                          <button onClick={() => rejudgeSubmission(s.id)} className="px-2 py-0.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-sky-400 hover:bg-sky-500/10 text-[10px] transition-all">Rejudge</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'leaderboard' && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-2 px-2 font-medium">Rank</th>
                    <th className="text-left py-2 px-2 font-medium">User</th>
                    <th className="text-left py-2 px-2 font-medium">Score</th>
                    <th className="text-left py-2 px-2 font-medium">Solved</th>
                    <th className="text-left py-2 px-2 font-medium">Finished At</th>
                    <th className="text-left py-2 px-2 font-medium">Violations</th>
                    <th className="text-left py-2 px-2 font-medium">Re-allows</th>
                    <th className="text-left py-2 px-2 font-medium">Security Status</th>
                    <th className="text-left py-2 px-2 font-medium">Actions</th>
                  </tr></thead>
                  <tbody>
                    {loadingLeaderboard ? (
                      <tr><td colSpan="9" className="text-center py-8 text-[#3A3A40]">Loading...</td></tr>
                    ) : leaderboard.length === 0 ? (
                      <tr><td colSpan="9" className="text-center py-8 text-[#3A3A40]">No data yet</td></tr>
                    ) : leaderboard.map((u, i) => (
                      <tr key={u.user_id || i} className="border-b border-[#1F1F23] hover:bg-[#151518]/50 transition-colors">
                        <td className="py-2 px-2 text-white font-bold">{u.rank || i + 1}</td>
                        <td className="py-2 px-2 text-white">{u.username || '-'}</td>
                        <td className="py-2 px-2 text-emerald-400 font-bold">{u.score ?? '-'}</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{u.solved ?? '-'}</td>
                        <td className="py-2 px-2">
                          {u.finished_at ? (
                            <span className="text-emerald-400 font-bold">{new Date(u.finished_at).toLocaleTimeString()}</span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-zinc-500/20 text-zinc-400 text-[10px]">In Progress</span>
                          )}
                        </td>
                        <td className="py-2 px-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${u.fullscreen_exit_count > 0 ? 'bg-rose-500/20 text-rose-400' : 'bg-zinc-500/20 text-zinc-400'}`}>
                            {u.fullscreen_exit_count || 0}
                          </span>
                        </td>
                        <td className="py-2 px-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${u.reallow_count > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-500/20 text-zinc-400'}`}>
                            {u.reallow_count || 0}
                          </span>
                        </td>
                        <td className="py-2 px-2">
                          {u.flagged ? (
                            <span title={u.flagged_reason || ''} className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[10px] font-bold">Flagged</span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">Clear</span>
                          )}
                        </td>
                        <td className="py-2 px-2">
                          <div className="flex gap-1">
                            <button onClick={() => removeUser(u.user_id)} className="px-2 py-0.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] hover:bg-rose-500/20 transition-all">Remove</button>
                            {u.flagged && (
                              <button onClick={() => reallowUser(u.user_id)} className="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] hover:bg-amber-500/20 transition-all">Re-allow</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#1F1F23] bg-[#151518]/50 p-4">
                  <div className="text-xs font-extrabold text-white mb-3">Problem Difficulty Heatmap</div>
                  {heatmapProblems.length === 0 ? (
                    <div className="text-center py-16 text-[#3A3A40] text-xs">No data yet</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-[10px]">
                        <thead><tr className="text-[#A1A1AA]">
                          <th className="py-1 pr-2 text-left">Problem</th>
                          <th className="py-1 px-2 text-center">Accepted</th>
                          <th className="py-1 pl-2 text-center">Others</th>
                        </tr></thead>
                        <tbody>
                          {heatmapProblems.map((p, idx) => {
                            const ac = heatmapData.find(d => d[0] === idx && d[1] === 0)?.[2] || 0;
                            const others = heatmapData.find(d => d[0] === idx && d[1] === 1)?.[2] || 0;
                            const total = ac + others || 1;
                            const acPct = Math.round((ac / total) * 100);
                            const barColor = acPct >= 70 ? '#10b981' : acPct >= 40 ? '#f59e0b' : '#ef4444';
                            return (
                              <tr key={idx} className="border-b border-[#1F1F23]">
                                <td className="py-1.5 pr-2 text-white font-medium">{p}</td>
                                <td className="py-1.5 px-2 text-center">
                                  <span className="text-emerald-400 font-bold">{ac}</span>
                                  <div className="mt-0.5 h-1 rounded-full bg-[#1F1F23] overflow-hidden">
                                    <div className="h-full rounded-full" style={{ width: `${acPct}%`, backgroundColor: barColor }} />
                                  </div>
                                </td>
                                <td className="py-1.5 pl-2 text-center text-rose-400">{others}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                <div className="rounded-xl border border-[#1F1F23] bg-[#151518]/50 p-4">
                  <div className="text-xs font-extrabold text-white mb-3">Live Submission Rate</div>
                  {submissionRateValues.length === 0 ? (
                    <div className="text-center py-16 text-[#3A3A40] text-xs">No data yet</div>
                  ) : (
                    <div className="h-48 flex items-end gap-0.5">
                      {submissionRateValues.map((v, i) => {
                        const max = Math.max(...submissionRateValues, 1);
                        const h = (v / max) * 100;
                        const isNow = i === submissionRateValues.length - 1;
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-0.5 group relative">
                            <div
                              className={`w-full rounded-sm transition-all duration-300 ${isNow ? 'bg-emerald-400' : 'bg-sky-500/60'}`}
                              style={{ height: `${Math.max(h, 2)}%` }}
                              title={`${submissionRateTimeline[i]}: ${v} submissions`}
                            />
                            {i % 5 === 0 && (
                              <span className="text-[6px] text-[#3A3A40] mt-0.5">{submissionRateTimeline[i].split(':')[1]}</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {showAnnouncementDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white">Broadcast Announcement</h2>
              <button onClick={() => setShowAnnouncementDialog(false)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all"><X size={14} /></button>
            </div>
            <div className="space-y-4">
              <input value={announcement.title} onChange={e => setAnnouncement(p => ({ ...p, title: e.target.value }))} placeholder="Announcement Title" className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-amber-500/30 transition-colors" />
              <textarea value={announcement.content} onChange={e => setAnnouncement(p => ({ ...p, content: e.target.value }))} rows={4} placeholder="Announcement content" className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-amber-500/30 transition-colors resize-none" />
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowAnnouncementDialog(false)} className="px-4 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] text-xs hover:text-white transition-all">Cancel</button>
              <button onClick={broadcastAnnouncement} className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-all">Broadcast</button>
            </div>
          </motion.div>
        </div>
      )}

      {showTimeExtDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white">Grant Time Extension</h2>
              <button onClick={() => setShowTimeExtDialog(false)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all"><X size={14} /></button>
            </div>
            <div className="flex gap-1 border-b border-[#1F1F23] mb-4">
              <button onClick={() => setTimeExtTab('grant')} className={`px-4 py-2 text-[11px] font-bold relative ${timeExtTab === 'grant' ? 'text-white' : 'text-[#3A3A40] hover:text-[#A1A1AA]'}`}>
                Grant Extension
                {timeExtTab === 'grant' && <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-400 rounded-full" />}
              </button>
              <button onClick={() => setTimeExtTab('list')} className={`px-4 py-2 text-[11px] font-bold relative ${timeExtTab === 'list' ? 'text-white' : 'text-[#3A3A40] hover:text-[#A1A1AA]'}`}>
                Active Extensions
                {timeExtTab === 'list' && <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-400 rounded-full" />}
              </button>
            </div>

            {timeExtTab === 'grant' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] text-[#A1A1AA] mb-1 font-medium">Search User</label>
                  <input
                    onChange={e => searchUsers(e.target.value)}
                    placeholder="Search by username (min 2 chars)"
                    className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-emerald-500/30 transition-colors"
                  />
                  {userSearch.length > 0 && (
                    <div className="mt-1 border border-[#1F1F23] rounded-xl overflow-hidden">
                      {userSearch.map(u => (
                        <button
                          key={u.id}
                          onClick={() => {
                            setTimeExtension(p => ({ ...p, user_id: u.id }));
                            setUserSearch([]);
                          }}
                          className="w-full px-3 py-1.5 text-xs text-left text-white hover:bg-[#151518] transition-colors"
                        >
                          {u.username} <span className="text-[#A1A1AA]">{u.real_name || ''}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-[10px] text-[#A1A1AA] mb-1 font-medium">Extra Time (minutes)</label>
                    <input type="number" min={0} max={180} value={timeExtension.extra_minutes} onChange={e => setTimeExtension(p => ({ ...p, extra_minutes: parseInt(e.target.value) || 0 }))} className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs focus:outline-none focus:border-emerald-500/30 transition-colors" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] text-[#A1A1AA] mb-1 font-medium">Clear Penalty (minutes)</label>
                    <input type="number" min={0} max={300} value={timeExtension.penalty_cleared_minutes} onChange={e => setTimeExtension(p => ({ ...p, penalty_cleared_minutes: parseInt(e.target.value) || 0 }))} className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs focus:outline-none focus:border-emerald-500/30 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-[#A1A1AA] mb-1 font-medium">Reason</label>
                  <textarea value={timeExtension.reason} onChange={e => setTimeExtension(p => ({ ...p, reason: e.target.value }))} rows={2} placeholder="Reason for extension" className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-emerald-500/30 transition-colors resize-none" />
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowTimeExtDialog(false)} className="px-4 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] text-xs hover:text-white transition-all">Cancel</button>
                  <button onClick={grantTimeExtension} className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 transition-all">Grant Extension</button>
                </div>
              </div>
            )}

            {timeExtTab === 'list' && (
              <div className="overflow-x-auto max-h-60 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-2 px-2 font-medium">User</th>
                    <th className="text-left py-2 px-2 font-medium">Extra Time</th>
                    <th className="text-left py-2 px-2 font-medium">Penalty Cleared</th>
                    <th className="text-left py-2 px-2 font-medium">Reason</th>
                    <th className="text-left py-2 px-2 font-medium">Granted By</th>
                    <th className="text-left py-2 px-2 font-medium">Actions</th>
                  </tr></thead>
                  <tbody>
                    {timeExtensions.length === 0 ? (
                      <tr><td colSpan="6" className="text-center py-6 text-[#3A3A40]">No extensions granted</td></tr>
                    ) : timeExtensions.map(e => (
                      <tr key={e.id} className="border-b border-[#1F1F23]">
                        <td className="py-2 px-2 text-white">{e.username || e.user_id}</td>
                        <td className="py-2 px-2 text-emerald-400">+{e.extra_minutes} min</td>
                        <td className="py-2 px-2 text-amber-400">-{e.penalty_cleared_minutes} min</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{e.reason || '-'}</td>
                        <td className="py-2 px-2 text-[#A1A1AA]">{e.granted_by_username || '-'}</td>
                        <td className="py-2 px-2">
                          <button onClick={() => deleteTimeExt(e.id)} className="px-2 py-0.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] hover:bg-rose-500/20 transition-all">Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {showBlackBoxDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6 text-center">
            <h2 className="text-sm font-extrabold text-white mb-3">Download Contest Black Box</h2>
            <p className="text-[10px] text-[#A1A1AA] mb-4">Comprehensive audit trail including submissions, violations, time extensions, and rankings.</p>
            <div className="flex justify-center gap-2">
              <button onClick={() => downloadBlackBox('zip')} disabled={downloading} className="px-4 py-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-bold hover:bg-sky-500/20 disabled:opacity-40 transition-all">ZIP (with code)</button>
              <button onClick={() => downloadBlackBox('json')} disabled={downloading} className="px-4 py-2 rounded-xl bg-zinc-500/10 border border-zinc-500/20 text-zinc-400 text-xs font-bold hover:bg-zinc-500/20 disabled:opacity-40 transition-all">JSON</button>
              <button onClick={() => downloadBlackBox('csv')} disabled={downloading} className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold hover:bg-emerald-500/20 disabled:opacity-40 transition-all">CSV</button>
            </div>
            <button onClick={() => setShowBlackBoxDialog(false)} className="mt-4 px-4 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] text-xs hover:text-white transition-all">Close</button>
          </motion.div>
        </div>
      )}
    </AdminLayout>
  );
}
