import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  RefreshCw, ChevronLeft, ChevronRight, Search, 
  Filter, Cpu, Clock, Hash, User, Code, AlertCircle,
  CheckCircle2, XCircle, X, Share2, RotateCcw, 
  Terminal, Lock, Unlock, Copy, Check, Activity
} from 'lucide-react';
import api from '../utils/api';
import useAuthStore from '../store/useAuthStore';
import { getStatusConfig } from '../utils/statusConfig';

export default function StatusWorkspace() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Auth state
  const user = useAuthStore(state => state.user);
  const isSuperAdmin = user?.admin_type === 'Super Admin' || user?.admin_type === 'SuperAdmin';

  // Pagination & Filtering
  const [offset, setOffset] = useState(0);
  const [limit] = useState(15);
  const [total, setTotal] = useState(0);
  const [usernameFilter, setUsernameFilter] = useState('');
  const [problemFilter, setProblemFilter] = useState('');
  const [resultFilter, setResultFilter] = useState('all');

  // Drawer details state
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [drawerSubmission, setDrawerSubmission] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Administrative operation loading states
  const [rejudgingIds, setRejudgingIds] = useState(new Set());
  const [requeueLoading, setRequeueLoading] = useState(false);
  const [showRequeueModal, setShowRequeueModal] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (usernameFilter) params.username = usernameFilter;
      if (problemFilter) params.problem_id = problemFilter;
      if (resultFilter !== 'all') params.result = resultFilter;

      const data = await api.getSubmissionList(offset, limit, params);
      if (data && data.results) {
        setSubmissions(data.results);
        setTotal(data.total || data.results.length);
      } else {
        setSubmissions([]);
        setTotal(0);
      }
    } catch (err) {
      console.error('Failed to load submissions:', err);
      setError(err.message || 'Failed to retrieve telemetry data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [offset, resultFilter]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setOffset(0);
    fetchSubmissions();
  };

  const handleResetFilters = () => {
    setUsernameFilter('');
    setProblemFilter('');
    setResultFilter('all');
    setOffset(0);
  };

  // Helper to format memory
  const formatMemory = (bytes) => {
    if (bytes === undefined || bytes === null) return '--';
    const mb = bytes / (1024 * 1024);
    if (mb >= 0.1) return `${mb.toFixed(2)} MB`;
    const kb = bytes / 1024;
    return `${kb.toFixed(0)} KB`;
  };

  // Helper to format time cost
  const formatTime = (ms) => {
    if (ms === undefined || ms === null) return '--';
    if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
    return `${ms}ms`;
  };

  // Open detail drawer and fetch full details
  const openSubmissionDetails = async (id) => {
    setSelectedSubmissionId(id);
    setDrawerLoading(true);
    setDrawerSubmission(null);
    try {
      const data = await api.getSubmission(id);
      setDrawerSubmission(data);
    } catch (err) {
      console.error('Failed to load submission details:', err);
      showToast(err.message || 'Error fetching details', 'error');
    } finally {
      setDrawerLoading(false);
    }
  };

  // Share/Unshare submission
  const handleToggleShare = async () => {
    if (!drawerSubmission) return;
    const newSharedState = !drawerSubmission.shared;
    try {
      await api.updateSubmission({ id: drawerSubmission.id, shared: newSharedState });
      setDrawerSubmission(prev => prev ? { ...prev, shared: newSharedState } : null);
      setSubmissions(prev => prev.map(sub => sub.id === drawerSubmission.id ? { ...sub, shared: newSharedState } : sub));
      showToast(newSharedState ? 'Submission shared with community' : 'Submission unshared successfully');
    } catch (err) {
      console.error('Failed to update submission sharing state:', err);
      showToast('Failed to update sharing: ' + err.message, 'error');
    }
  };

  // Trigger individual rejudge
  const handleRejudge = async (id) => {
    setRejudgingIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    try {
      await api.submissionRejudge(id);
      showToast('Rejudge pipeline triggered');
      
      // Update local state temporarily to PENDING
      setSubmissions(prev => prev.map(sub => {
        if (sub.id === id) {
          return { ...sub, result: 6, statistic_info: {} };
        }
        return sub;
      }));

      if (drawerSubmission && drawerSubmission.id === id) {
        setDrawerSubmission(prev => prev ? { ...prev, result: 6, statistic_info: {} } : null);
      }

      fetchSubmissions();
    } catch (err) {
      console.error('Rejudge failed:', err);
      showToast('Rejudge failed: ' + err.message, 'error');
    } finally {
      setRejudgingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // Trigger requeue for all stale pending submissions
  const handleRequeuePending = async () => {
    setRequeueLoading(true);
    try {
      const res = await api.requeuePendingSubmissions({
        limit: 2000,
        min_age_minutes: 2
      });
      showToast(`Requeued ${res.queued} pending submissions`);
      setShowRequeueModal(false);
      fetchSubmissions();
    } catch (err) {
      console.error('Requeue failed:', err);
      showToast('Requeue failed: ' + err.message, 'error');
    } finally {
      setRequeueLoading(false);
    }
  };

  // Copy code utility
  const handleCopyCode = () => {
    if (!drawerSubmission) return;
    navigator.clipboard.writeText(drawerSubmission.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // WebSocket connection inside drawer for real-time grading updates
  useEffect(() => {
    if (!selectedSubmissionId || !drawerSubmission) return;

    // Connect WebSocket if status is transient (6 = Pending, 7 = Judging, 9 = Submitting)
    const isTransient = [6, 7, 9].includes(drawerSubmission.result);
    if (!isTransient) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/submission/${selectedSubmissionId}/`;

    console.log(`[StatusWS] Connecting to ${wsUrl}...`);
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        const message = data.message;
        if (message && message.id === selectedSubmissionId) {
          setDrawerSubmission(prev => {
            if (!prev) return null;
            return {
              ...prev,
              result: message.result,
              statistic_info: message.statistic_info,
              info: message.info
            };
          });

          setSubmissions(prevList => prevList.map(sub => {
            if (sub.id === selectedSubmissionId) {
              return {
                ...sub,
                result: message.result,
                statistic_info: message.statistic_info,
                info: message.info
              };
            }
            return sub;
          }));

          // If evaluation is finalized, trigger a full feed refresh
          if (![6, 7, 9].includes(message.result)) {
            showToast('Grading pipeline completed');
            fetchSubmissions();
          }
        }
      } catch (err) {
        console.error('Error parsing WS status updates:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('[StatusWS] WebSocket error:', err);
    };

    return () => {
      ws.close();
    };
  }, [selectedSubmissionId, drawerSubmission?.result]);

  return (
    <div className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-y-auto font-sans relative">
      {/* Toast Notification Container */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl border shadow-xl backdrop-blur-md text-xs font-bold ${
              toast.type === 'success' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5'
                : toast.type === 'error'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-rose-500/5'
                : 'bg-[#6366F1]/10 text-[#818CF8] border-[#6366F1]/20 shadow-[#6366F1]/5'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 size={14} />}
            {toast.type === 'error' && <XCircle size={14} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background grids and grain noise */}
      <div className="absolute inset-0 bg-grid opacity-[0.02] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none z-0" />

      {/* Ambient background nebulae */}
      <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-orange-950/10 blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-rose-950/10 blur-[140px] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto w-full px-6 py-8 flex-1 flex flex-col gap-6 z-10">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span className="w-2.5 h-6 rounded bg-gradient-to-b from-[#EA580C] to-[#F97316]" />
              Submissions Telemetry
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Real-time sandbox compilation, execution runtime, and test outcomes across the judge cluster.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {isSuperAdmin && (
              <button 
                onClick={() => setShowRequeueModal(true)}
                className="flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/25 px-4 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-md"
              >
                <RotateCcw size={13} />
                Requeue Pending
              </button>
            )}
            <button 
              onClick={fetchSubmissions}
              className="flex items-center gap-2 text-xs font-bold bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 px-4 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-md"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin text-[#F97316]' : 'text-zinc-400'} />
              Refresh Feed
            </button>
          </div>
        </div>

        {/* Telemetry Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
          <div className="bg-[#09090B]/40 border border-zinc-900 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Total Telemetry</p>
              <h3 className="text-xl font-black text-white mt-1">{total}</h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-400">
              <Hash size={16} />
            </div>
          </div>

          <div className="bg-[#09090B]/40 border border-zinc-900 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Accepted Rate</p>
              <h3 className="text-xl font-black text-emerald-400 mt-1">
                {submissions.length > 0
                  ? `${Math.round((submissions.filter(s => s.result === 0).length / submissions.length) * 100)}%`
                  : '0%'}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 size={16} />
            </div>
          </div>

          <div className="bg-[#09090B]/40 border border-zinc-900 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Transient Pending</p>
              <h3 className="text-xl font-black text-amber-500 mt-1">
                {submissions.filter(s => s.result === 6 || s.result === 7).length}
              </h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Clock size={16} />
            </div>
          </div>

          <div className="bg-[#09090B]/40 border border-zinc-900 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Cluster Status</p>
              <h3 className="text-xl font-black text-indigo-400 mt-1">Active</h3>
            </div>
            <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Activity size={16} />
            </div>
          </div>
        </div>

        {/* Filters Form Panel */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#09090B]/60 border border-zinc-900 rounded-2xl p-4 backdrop-blur-sm shadow-xl">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Problem ID</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="e.g. A2Z-155" 
                value={problemFilter}
                onChange={(e) => setProblemFilter(e.target.value)}
                className="w-full text-xs bg-[#0F0F12] border border-zinc-850 focus:border-[#F97316]/50 rounded-xl py-2.5 pl-8 pr-3 text-white placeholder-zinc-600 outline-none transition-all"
              />
              <Hash size={13} className="absolute left-3 top-[13px] text-zinc-600" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Programmer</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search username..." 
                value={usernameFilter}
                onChange={(e) => setUsernameFilter(e.target.value)}
                className="w-full text-xs bg-[#0F0F12] border border-zinc-850 focus:border-[#F97316]/50 rounded-xl py-2.5 pl-8 pr-3 text-white placeholder-zinc-600 outline-none transition-all"
              />
              <User size={13} className="absolute left-3 top-[13px] text-zinc-600" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Outcome Status</label>
            <div className="relative">
              <select 
                value={resultFilter}
                onChange={(e) => setResultFilter(e.target.value)}
                className="w-full text-xs bg-[#0F0F12] border border-zinc-850 focus:border-[#F97316]/50 rounded-xl py-2.5 px-3 text-white outline-none transition-all cursor-pointer appearance-none"
              >
                <option value="all">All Outcomes</option>
                <option value="0">Accepted (AC)</option>
                <option value="-1">Wrong Answer (WA)</option>
                <option value="-2">Compile Error (CE)</option>
                <option value="1">Time Limit Exceeded (TLE)</option>
                <option value="3">Memory Limit Exceeded (MLE)</option>
                <option value="4">Runtime Error (RE)</option>
                <option value="5">System Error (SE)</option>
                <option value="6">Pending</option>
                <option value="7">Judging</option>
                <option value="8">Partially Accepted</option>
              </select>
              <Filter size={13} className="absolute right-3 top-[14px] text-zinc-500 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button 
              type="submit"
              className="flex-1 text-xs font-bold text-white bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/15 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md animate-pulse-slow"
            >
              <Search size={13} />
              Filter Query
            </button>
            <button 
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold text-zinc-400 bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Results Grid Table */}
        <div className="bg-[#09090B]/40 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl flex-1 flex flex-col min-h-[400px]">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-zinc-500">
              <RefreshCw size={24} className="animate-spin text-[#F97316]" />
              <span className="text-xs font-mono">Querying logs database...</span>
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-zinc-500 text-center max-w-md mx-auto">
              <AlertCircle size={32} className="text-rose-500" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Telemetry Sync Failed</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{error}</p>
              </div>
              <button 
                onClick={fetchSubmissions}
                className="text-xs font-bold text-[#F97316] bg-[#F97316]/10 border border-[#F97316]/20 px-4 py-2 rounded-xl cursor-pointer"
              >
                Retry Request
              </button>
            </div>
          ) : submissions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-20 text-zinc-500">
              <AlertCircle size={24} className="text-zinc-700" />
              <p className="text-xs">No matching sandbox telemetry logs found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto flex-1">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950/40 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                    <th className="py-3.5 px-6">ID</th>
                    <th className="py-3.5 px-4">Problem</th>
                    <th className="py-3.5 px-4">Outcome</th>
                    <th className="py-3.5 px-4">Programmer</th>
                    <th className="py-3.5 px-4">Language</th>
                    <th className="py-3.5 px-4">Runtime</th>
                    <th className="py-3.5 px-4">Memory</th>
                    <th className="py-3.5 px-4">Timestamp</th>
                    {isSuperAdmin && <th className="py-3.5 px-6 text-right">Option</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-950 text-xs">
                  {submissions.map((sub) => {
                    const statusCfg = getStatusConfig(sub.result);
                    const StatusIcon = statusCfg.icon;
                    const isRejudging = rejudgingIds.has(sub.id);

                    return (
                      <tr 
                        key={sub.id} 
                        className="hover:bg-zinc-900/20 transition-colors"
                      >
                        <td 
                          className="py-3.5 px-6 font-mono text-[#F97316] hover:text-[#EA580C] font-semibold text-[11px] cursor-pointer"
                          onClick={() => openSubmissionDetails(sub.id)}
                        >
                          {sub.id.substring(0, 12)}
                        </td>
                        <td 
                          className="py-3.5 px-4 font-bold text-[#F4F4F5] hover:text-[#F97316] cursor-pointer" 
                          onClick={() => window.history.pushState(null, '', `/problem/${sub.problem}`)}
                        >
                          {sub.problem_title || sub.problem}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${statusCfg.colorClass}`}>
                            <StatusIcon size={12} className={['Pending', 'Judging'].includes(statusCfg.label) ? 'animate-pulse' : ''} />
                            {statusCfg.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-medium text-zinc-300">
                          {sub.username}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-400">
                          {sub.language}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-400">
                          {formatTime(sub.algorithm_time !== undefined ? sub.algorithm_time : sub.statistic_info?.time_cost)}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-400">
                          {formatMemory(sub.statistic_info?.memory_cost)}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-500 font-mono text-[10px]">
                          {new Date(sub.create_time).toLocaleString()}
                        </td>
                        {isSuperAdmin && (
                          <td className="py-3.5 px-6 text-right">
                            <button
                              onClick={() => handleRejudge(sub.id)}
                              disabled={isRejudging}
                              className="px-2.5 py-1 text-[10px] font-bold border border-[#F97316]/20 bg-[#F97316]/5 text-[#F97316] hover:bg-[#F97316]/20 disabled:opacity-40 rounded-lg cursor-pointer transition-all flex items-center gap-1 ml-auto"
                            >
                              <RotateCcw size={11} className={isRejudging ? 'animate-spin' : ''} />
                              Rejudge
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Footer / Pagination */}
          {submissions.length > 0 && (
            <div className="border-t border-zinc-900 px-6 py-4 flex items-center justify-between bg-zinc-950/20 text-xs">
              <span className="text-zinc-500 font-mono">
                Showing {offset + 1}-{Math.min(offset + submissions.length, total)} of {total} records
              </span>
              <div className="flex gap-2">
                <button 
                  onClick={() => setOffset(Math.max(0, offset - limit))}
                  disabled={offset === 0 || loading}
                  className="flex items-center gap-1 text-xs py-2 px-3.5 border border-zinc-800/80 bg-zinc-900 text-zinc-400 hover:text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>
                <button 
                  onClick={() => setOffset(offset + limit)}
                  disabled={offset + submissions.length >= total || loading}
                  className="flex items-center gap-1 text-xs py-2 px-3.5 border border-zinc-800/80 bg-zinc-900 text-zinc-400 hover:text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Submission Details Drawer */}
      <AnimatePresence>
        {selectedSubmissionId && (
          <>
            {/* Drawer Backdrop Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 cursor-pointer" 
              onClick={() => {
                setSelectedSubmissionId(null);
                setDrawerSubmission(null);
              }}
            />

            {/* Sliding Drawer Component */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-2xl bg-[#09090B] border-l border-zinc-800 shadow-2xl z-50 flex flex-col select-text"
            >
              {drawerLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-500">
                  <RefreshCw size={24} className="animate-spin text-[#F97316]" />
                  <span className="text-xs font-mono">Syncing sandbox logs...</span>
                </div>
              ) : !drawerSubmission ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-zinc-500">
                  <AlertCircle size={24} className="text-zinc-700" />
                  <p className="text-xs">Failed to load detailed submission trace.</p>
                </div>
              ) : (() => {
                const statusCfg = getStatusConfig(drawerSubmission.result);
                const StatusIcon = statusCfg.icon;
                const isCE = drawerSubmission.result === -2;
                const isRE = drawerSubmission.result === 4;

                return (
                  <>
                    {/* Drawer Header */}
                    <div className="p-6 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-[#0C0C0E]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-mono font-black text-zinc-500 tracking-wider">Telemetry Trace ID</span>
                          <span className="font-mono text-[11px] text-[#F97316] font-bold bg-[#F97316]/5 px-2 py-0.5 rounded border border-[#F97316]/10">
                            {drawerSubmission.id}
                          </span>
                        </div>
                        <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                          {drawerSubmission.problem_title || 'Trace Details'}
                        </h2>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {drawerSubmission.can_unshare && (
                          <button
                            onClick={handleToggleShare}
                            className={`p-2 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              drawerSubmission.shared
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                                : 'bg-[#6366F1]/10 text-[#818CF8] border-[#6366F1]/20 hover:bg-[#6366F1]/20'
                            }`}
                            title={drawerSubmission.shared ? 'Unshare Submission' : 'Share Submission'}
                          >
                            <Share2 size={13} />
                            {drawerSubmission.shared ? 'Unshare' : 'Share'}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedSubmissionId(null);
                            setDrawerSubmission(null);
                          }}
                          className="p-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg cursor-pointer transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Drawer Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                      
                      {/* Verdict Status Card */}
                      <div className={`p-5 rounded-2xl border flex items-center justify-between shadow-xl ${statusCfg.colorClass.split(' ').slice(0, 2).join(' ')}`}>
                        <div className="space-y-1.5">
                          <div className={`text-xl font-extrabold flex items-center gap-2 ${statusCfg.textColor}`}>
                            <StatusIcon size={22} className={['Pending', 'Judging'].includes(statusCfg.label) ? 'animate-pulse' : ''} />
                            {statusCfg.label}
                          </div>
                          <p className="text-[10px] text-zinc-400">Sandbox Pipeline Outcomes & Telemetry</p>
                        </div>
                        {isSuperAdmin && (
                          <button
                            onClick={() => handleRejudge(drawerSubmission.id)}
                            className="px-3 py-1.5 text-xs font-bold bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-white rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
                          >
                            <RotateCcw size={12} className={rejudgingIds.has(drawerSubmission.id) ? 'animate-spin' : ''} />
                            Trigger Rejudge
                          </button>
                        )}
                      </div>

                      {/* Metric Stats Metadata Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="bg-[#0C0C0F] border border-zinc-900 rounded-xl p-3.5 space-y-1">
                          <p className="text-[9px] uppercase font-mono font-bold tracking-wider text-zinc-500 flex items-center gap-1">
                            <Clock size={11} /> CPU Runtime
                          </p>
                          <p className="text-sm font-black text-white">
                            {formatTime(drawerSubmission.algorithm_time !== undefined ? drawerSubmission.algorithm_time : drawerSubmission.statistic_info?.time_cost)}
                          </p>
                        </div>

                        <div className="bg-[#0C0C0F] border border-zinc-900 rounded-xl p-3.5 space-y-1">
                          <p className="text-[9px] uppercase font-mono font-bold tracking-wider text-zinc-500 flex items-center gap-1">
                            <Cpu size={11} /> Memory Cost
                          </p>
                          <p className="text-sm font-black text-white">
                            {formatMemory(drawerSubmission.statistic_info?.memory_cost)}
                          </p>
                        </div>

                        <div className="bg-[#0C0C0F] border border-zinc-900 rounded-xl p-3.5 space-y-1 col-span-2 md:col-span-1">
                          <p className="text-[9px] uppercase font-mono font-bold tracking-wider text-zinc-500 flex items-center gap-1">
                            <Code size={11} /> Compiler Language
                          </p>
                          <p className="text-sm font-black text-white">{drawerSubmission.language}</p>
                        </div>

                        <div className="bg-[#0C0C0F] border border-zinc-900 rounded-xl p-3.5 space-y-1">
                          <p className="text-[9px] uppercase font-mono font-bold tracking-wider text-zinc-500 flex items-center gap-1">
                            <User size={11} /> Author Node
                          </p>
                          <p className="text-sm font-black text-zinc-300">{drawerSubmission.username}</p>
                        </div>

                        <div className="bg-[#0C0C0F] border border-zinc-900 rounded-xl p-3.5 space-y-1 col-span-2">
                          <p className="text-[9px] uppercase font-mono font-bold tracking-wider text-zinc-500 flex items-center gap-1">
                            <Activity size={11} /> Timestamp
                          </p>
                          <p className="text-xs font-black text-zinc-400">
                            {new Date(drawerSubmission.create_time).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Compiler error info block (CE / RE) */}
                      {(isCE || isRE) && (
                        <div className="space-y-2">
                          <h4 className="text-[10px] uppercase font-mono font-black text-rose-500 tracking-wider flex items-center gap-1">
                            <AlertCircle size={12} /> Diagnostic logs
                          </h4>
                          <div className="bg-rose-950/10 border border-rose-500/20 rounded-2xl p-4 overflow-x-auto max-h-48">
                            <pre className="text-[11px] font-mono text-rose-400 whitespace-pre-wrap word-break">
                              {drawerSubmission.statistic_info?.err_info || 'No trace or stderr logs recorded.'}
                            </pre>
                          </div>
                        </div>
                      )}

                      {/* Testcase Trace (OI Problem Details) */}
                      {drawerSubmission.info?.data && !isCE && (
                        <div className="space-y-3">
                          <h4 className="text-[10px] uppercase font-mono font-black text-indigo-400 tracking-wider flex items-center gap-1">
                            <Terminal size={12} /> Testcase execution trace
                          </h4>
                          <div className="border border-zinc-900 bg-zinc-950/40 rounded-xl overflow-hidden">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="border-b border-zinc-900 bg-[#0C0C0E] text-[9px] uppercase font-mono font-black tracking-wider text-zinc-500">
                                  <th className="py-2.5 px-4">Case</th>
                                  <th className="py-2.5 px-4">Verdict</th>
                                  <th className="py-2.5 px-4">CPU Time</th>
                                  <th className="py-2.5 px-4">Memory</th>
                                  {drawerSubmission.info.data[0]?.score !== undefined && <th className="py-2.5 px-4">Score</th>}
                                  {isSuperAdmin && (
                                    <>
                                      <th className="py-2.5 px-4">Real Time</th>
                                      <th className="py-2.5 px-4">Signal</th>
                                    </>
                                  )}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-900/60 text-[11px]">
                                {drawerSubmission.info.data.map((tc, idx) => {
                                  const tcCfg = getStatusConfig(tc.result);
                                  return (
                                    <tr key={idx} className="hover:bg-zinc-900/10">
                                      <td className="py-2 px-4 font-mono font-bold text-zinc-500">{idx + 1}</td>
                                      <td className="py-2 px-4">
                                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold ${tcCfg.textColor}`}>
                                          <tcCfg.icon size={10} />
                                          {tcCfg.label}
                                        </span>
                                      </td>
                                      <td className="py-2 px-4 font-mono text-zinc-400">{formatTime(tc.cpu_time)}</td>
                                      <td className="py-2 px-4 font-mono text-zinc-400">{formatMemory(tc.memory)}</td>
                                      {tc.score !== undefined && <td className="py-2 px-4 font-mono text-white font-bold">{tc.score}</td>}
                                      {isSuperAdmin && (
                                        <>
                                          <td className="py-2 px-4 font-mono text-zinc-500">{formatTime(tc.real_time)}</td>
                                          <td className="py-2 px-4 font-mono text-zinc-500">{tc.signal || '--'}</td>
                                        </>
                                      )}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* Source code pane */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[10px] uppercase font-mono font-black text-zinc-500 tracking-wider flex items-center gap-1">
                            <Code size={12} /> Source blob
                          </h4>
                          <button
                            onClick={handleCopyCode}
                            className="flex items-center gap-1 text-[10px] font-bold text-zinc-400 hover:text-white px-2 py-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-850 rounded-lg cursor-pointer transition-all"
                          >
                            {copied ? (
                              <>
                                <Check size={11} className="text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Copy Code</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 overflow-x-auto max-h-[350px]">
                          <pre className="text-[11px] font-mono text-zinc-300 whitespace-pre">
                            {drawerSubmission.code || '// Source code blob not stored.'}
                          </pre>
                        </div>
                      </div>

                    </div>
                  </>
                );
              })()}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Requeue Pending confirmation modal */}
      {showRequeueModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
          <div className="w-full max-w-md bg-[#0D0D11] border border-zinc-900 rounded-2xl shadow-2xl p-6 relative">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-amber-500 mb-2">Requeue Telemetry Pipelines</h3>
            <p className="text-xs text-white leading-relaxed mb-2">
              Are you sure you want to requeue stale PENDING submissions?
            </p>
            <p className="text-[10px] text-zinc-500 font-bold leading-relaxed mb-6">
              Stale pending submissions (older than 2 minutes) will be placed back into the active task runner pipeline.
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                disabled={requeueLoading}
                onClick={() => setShowRequeueModal(false)}
                className="px-4 py-2 rounded-xl border border-zinc-900 hover:bg-zinc-900 text-xs font-bold text-white transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={requeueLoading}
                onClick={handleRequeuePending}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5"
              >
                {requeueLoading && <RefreshCw size={12} className="animate-spin" />}
                Requeue Pipelines
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.03) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }
      `}</style>
    </div>
  );
}
