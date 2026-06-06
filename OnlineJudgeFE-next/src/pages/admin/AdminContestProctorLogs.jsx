import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck, ArrowLeft, RefreshCw, Search, Eye, X
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

function formatLastActive(time) {
  if (!time) return 'Never Seen';
  const diff = Math.floor((Date.now() - new Date(time).getTime()) / 1000);
  if (diff < 60) return 'Active Now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return new Date(time).toLocaleTimeString();
}

function getActivityClass(time) {
  if (!time) return 'bg-rose-500';
  const diff = Math.floor((Date.now() - new Date(time).getTime()) / 1000);
  if (isNaN(diff)) return 'bg-rose-500';
  return diff < 90 ? 'bg-emerald-400' : 'bg-amber-400';
}

function formatDuration(seconds) {
  if (typeof seconds !== 'number') return 'N/A';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function AdminContestProctorLogs({ contestId }) {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [contest, setContest] = useState(null);
  const [toast, setToast] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const intervalRef = useRef(null);
  const pageSize = 20;

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchLogs = useCallback(async (p = page, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {
        contest_id: contestId,
        offset: (p - 1) * pageSize,
        limit: pageSize,
      };
      if (keyword) params.user_id = keyword;
      const res = await api.getAdminProctorLogs(params);
      setLogs(res.results || []);
      setTotal(res.total_count || res.count || 0);
    } catch (err) {
      if (!silent) showToast(err.message, 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [contestId, keyword, page, pageSize, showToast]);

  useEffect(() => {
    api.getAdminContest(contestId).then(setContest).catch(() => {});
  }, [contestId]);

  useEffect(() => {
    fetchLogs(page);
  }, [page]);

  useEffect(() => {
    fetchLogs(1);
  }, [keyword]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      fetchLogs(page, true);
    }, 10000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [page, keyword]);

  const showDetail = (log) => {
    setSelectedLog(log);
    setDetailVisible(true);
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
          <span className="text-white font-bold">{contest?.title || `Contest #${contestId}`}</span>
          <span className="text-[#3A3A40]">/</span>
          <span className="text-rose-400">Proctoring Logs</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="relative w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
                <input
                  value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1); }}
                  placeholder="Filter by User ID"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-rose-500/30 transition-colors"
                />
              </div>
              <button onClick={() => fetchLogs(page)} className="p-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-3 px-3 font-medium">S. No</th>
                    <th className="text-left py-3 px-3 font-medium">User Name</th>
                    <th className="text-left py-3 px-3 font-medium">Activity Status</th>
                    <th className="text-center py-3 px-3 font-medium">Virtual Machine Detected</th>
                    <th className="text-center py-3 px-3 font-medium">Number of Switches</th>
                    <th className="text-center py-3 px-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="6" className="text-center py-12 text-[#3A3A40]">Loading...</td></tr>
                  ) : logs.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-12 text-[#3A3A40]">No logs found</td></tr>
                  ) : logs.map((log, idx) => (
                    <tr key={log.id || idx} className="border-b border-[#1F1F23] hover:bg-[#151518]/50 transition-colors">
                      <td className="py-3 px-3 text-[#A1A1AA]">{(page - 1) * pageSize + idx + 1}</td>
                      <td className="py-3 px-3">
                        <div className="text-white font-bold">{log.user || '-'}</div>
                        <div className="text-[10px] text-[#A1A1AA]">ID: {log.details?.user_id || '-'}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${getActivityClass(log.last_active)}`} />
                          <span className="text-[#A1A1AA]">{formatLastActive(log.last_active)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {log.details?.is_vm ? (
                          <span
                            className="inline-block px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold cursor-help"
                            title={log.details?.vm_indicators?.length ? `VM Indicators:\n${log.details.vm_indicators.join('\n')}` : 'VM Detected'}
                          >
                            YES (Critical)
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                            NO
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          log.details?.switch_count > 5
                            ? 'bg-rose-500/20 text-rose-400'
                            : log.details?.switch_count > 0
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {log.details?.switch_count || 0} Switches
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => showDetail(log)}
                          disabled={!log.details?.breach_history?.length}
                          className={`flex items-center gap-1 mx-auto px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            log.details?.breach_history?.length
                              ? 'bg-sky-500/10 border border-sky-500/20 text-sky-400 hover:bg-sky-500/20'
                              : 'bg-[#151518] border border-[#1F1F23] text-[#3A3A40] cursor-not-allowed'
                          }`}
                        >
                          <Eye size={10} /> View Detailed Analysis
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end mt-4">
              <div className="flex items-center gap-2 text-xs">
                <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-40 transition-all">Prev</button>
                <span className="text-[#A1A1AA]">{page} / {Math.max(1, Math.ceil(total / pageSize))}</span>
                <button disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(p => p + 1)} className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-40 transition-all">Next</button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {detailVisible && selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white">Detailed Switch Analysis</h2>
              <button onClick={() => setDetailVisible(false)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all"><X size={14} /></button>
            </div>
            <div className="p-3 mb-4 rounded-xl bg-amber-500/10 border-l-2 border-amber-500 text-xs space-y-1">
              <p><span className="text-white font-bold">User:</span> <span className="text-[#A1A1AA]">{selectedLog.user}</span></p>
              <p><span className="text-white font-bold">Total Switches:</span> <span className="text-[#A1A1AA]">{selectedLog.details?.switch_count || 0}</span></p>
            </div>
            <div className="overflow-x-auto max-h-60 overflow-y-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                  <th className="text-left py-2 px-2 font-medium">S. No</th>
                  <th className="text-left py-2 px-2 font-medium">Event Type</th>
                  <th className="text-center py-2 px-2 font-medium">Duration</th>
                  <th className="text-left py-2 px-2 font-medium">Time Interval</th>
                </tr></thead>
                <tbody>
                  {(!selectedLog.details?.breach_history || selectedLog.details.breach_history.length === 0) ? (
                    <tr><td colSpan="4" className="text-center py-8 text-[#A1A1AA] italic">
                      No granular timeline data available for this entry.<br />
                      (Note: Detailed recording only started after the latest update)
                    </td></tr>
                  ) : selectedLog.details.breach_history.map((b, i) => (
                    <tr key={i} className="border-b border-[#1F1F23]">
                      <td className="py-2 px-2 text-[#A1A1AA]">{i + 1}</td>
                      <td className="py-2 px-2">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-500/20 text-zinc-400 text-[10px]">{b.type || '-'}</span>
                      </td>
                      <td className="py-2 px-2 text-center">
                        <span className={`font-bold ${b.duration > 60 ? 'text-rose-400' : 'text-sky-400'}`}>{formatDuration(b.duration)}</span>
                      </td>
                      <td className="py-2 px-2 text-[10px] text-[#A1A1AA]">
                        {b.startTime ? new Date(b.startTime).toLocaleTimeString() : '?'} &rarr; {b.endTime ? new Date(b.endTime).toLocaleTimeString() : '?'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setDetailVisible(false)} className="px-4 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] text-xs hover:text-white transition-all">Close</button>
            </div>
          </motion.div>
        </div>
      )}
    </AdminLayout>
  );
}
