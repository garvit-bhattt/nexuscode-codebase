import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, RefreshCw, ChevronLeft, ChevronRight, Search, 
  Filter, Cpu, Clock, Calendar, Hash, User, Code, AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import { getStatusConfig } from '../utils/statusConfig';

export default function StatusWorkspace() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination & Filtering
  const [offset, setOffset] = useState(0);
  const [limit] = useState(15);
  const [total, setTotal] = useState(0);
  const [usernameFilter, setUsernameFilter] = useState('');
  const [problemFilter, setProblemFilter] = useState('');
  const [resultFilter, setResultFilter] = useState('all');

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
    e.preventDefault();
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
    if (bytes === undefined || bytes === null) return '0.00 MB';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  // Helper to format time cost
  const formatTime = (ms) => {
    if (ms === undefined || ms === null) return '0ms';
    return `${ms}ms`;
  };

  return (
    <div className="h-full w-full bg-[#030304] text-[#F4F4F5] flex flex-col overflow-y-auto font-sans relative">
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
          
          <button 
            onClick={fetchSubmissions}
            className="flex items-center gap-2 text-xs font-bold bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-850 px-4 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-md self-start md:self-auto"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin text-[#F97316]' : 'text-zinc-400'} />
            Refresh Feed
          </button>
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
                <option value="7">Judging</option>
              </select>
              <Filter size={13} className="absolute right-3 top-[14px] text-zinc-500 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button 
              type="submit"
              className="flex-1 text-xs font-bold text-white bg-gradient-to-tr from-[#EA580C] to-[#F97316] hover:shadow-lg hover:shadow-orange-500/15 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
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
              <span className="text-xs font-mono">Quering logs database...</span>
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
                className="text-xs font-bold text-[#F97316] bg-[#F97316]/10 border border-[#F97316]/20 px-4 py-2 rounded-xl"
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
                    <th className="py-3.5 px-6">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-950 text-xs">
                  {submissions.map((sub) => {
                    const statusCfg = getStatusConfig(sub.result);
                    const StatusIcon = statusCfg.icon;
                    return (
                      <tr 
                        key={sub.id} 
                        className="hover:bg-zinc-900/20 transition-colors"
                      >
                        <td className="py-3.5 px-6 font-mono text-zinc-500 text-[11px]">
                          {sub.id.substring(0, 8)}...
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#F4F4F5] hover:text-[#F97316] cursor-pointer" onClick={() => window.history.pushState(null, '', `/problem/${sub.problem}`)}>
                          {sub.problem}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${statusCfg.colorClass}`}>
                            <StatusIcon size={12} />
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
                          {formatTime(sub.statistic_info?.time_cost)}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-400">
                          {formatMemory(sub.statistic_info?.memory_cost)}
                        </td>
                        <td className="py-3.5 px-6 text-zinc-500 font-mono text-[10px]">
                          {new Date(sub.create_time).toLocaleString()}
                        </td>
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
      
      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.04) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }
      `}</style>
    </div>
  );
}
