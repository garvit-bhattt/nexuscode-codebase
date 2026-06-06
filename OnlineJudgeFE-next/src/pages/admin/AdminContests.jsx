import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, Search, PlusCircle, Edit2, Trash2,
  X, Check, RefreshCw, Eye, EyeOff, ChevronLeft, ChevronRight,
  AlertCircle, Clock, ShieldAlert, Award, Calendar, Users, ListFilter,
  Download, Activity, ShieldCheck, ExternalLink, HelpCircle,
  ListOrdered, Megaphone
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminContests() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination & Search
  const [offset, setOffset] = useState(0);
  const [limit] = useState(15);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState('');
  const [expandedContestId, setExpandedContestId] = useState(null);

  // Download Dialog States
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [selectedContestId, setSelectedContestId] = useState(null);
  const [excludeAdmin, setExcludeAdmin] = useState(true);

  // Toast State
  const [toast, setToast] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch Contests List
  const fetchContests = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAdminContestList(offset, limit, keyword);
      if (data && data.results) {
        setContests(data.results);
        setTotal(data.total || data.results.length);
      } else {
        setContests([]);
        setTotal(0);
      }
    } catch (err) {
      console.error('Failed to load contest registry:', err);
      setError(err.message || 'Failed to sync with contest server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();
  }, [offset, keyword]);

  const handleVisibleToggle = async (contest) => {
    try {
      const payload = {
        ...contest,
        visible: !contest.visible
      };
      // Normalize allowed IP ranges and target batches to what API expects
      if (payload.allowed_ip_ranges && Array.isArray(payload.allowed_ip_ranges)) {
        payload.allowed_ip_ranges = payload.allowed_ip_ranges.map(item => typeof item === 'object' ? item.value : item).filter(Boolean);
      }
      await api.editAdminContest(payload);
      showToast(`Contest visibility set to: ${!contest.visible ? 'VISIBLE' : 'HIDDEN'}`);
      fetchContests();
    } catch (err) {
      console.error('Failed to toggle visibility:', err);
      showToast(err.message || 'Failed to update visibility', 'error');
    }
  };

  const handleNavigate = (path) => {
    window.history.pushState(null, '', path);
  };

  // Download submissions zip
  const triggerDownloadSubmissions = () => {
    if (!selectedContestId) return;
    const isExcluded = excludeAdmin ? '1' : '0';
    const url = `/api/admin/download_submissions?contest_id=${selectedContestId}&exclude_admin=${isExcluded}`;
    window.open(url, '_blank');
    setDownloadModalOpen(false);
    showToast('Submissions download initiated');
  };

  // Format utility
  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get contest status badge details
  const getStatusDetails = (contest) => {
    const now = new Date();
    const start = new Date(contest.start_time);
    const end = new Date(contest.end_time);

    if (now < start) {
      return {
        label: 'NOT STARTED',
        style: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
      };
    } else if (now >= start && now <= end) {
      return {
        label: 'UNDERWAY',
        style: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse'
      };
    } else {
      return {
        label: 'ENDED',
        style: 'bg-zinc-800/40 text-zinc-500 border-zinc-800'
      };
    }
  };

  return (
    <AdminLayout activeTab="admin-contests">
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none flex-1 flex flex-col min-h-0 relative">
        
        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl border shadow-xl backdrop-blur-md text-xs font-bold ${
                toast.type === 'success' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5'
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-rose-500/5'
              }`}
            >
              {toast.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header Block */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Trophy size={14} className="text-[#6366F1]" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Contest registries</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Contest Management
            </h1>
          </div>

          <button
            onClick={() => handleNavigate('/admin/contest/create')}
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-[#6366F1] to-[#4F46E5] hover:shadow-lg hover:shadow-indigo-500/10 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <PlusCircle size={13} />
            Create Contest
          </button>
        </div>

        {/* Search Panel */}
        <div className="grid grid-cols-1 gap-4 bg-[#09090B]/60 border border-[#1F1F23]/80 rounded-2xl p-4 backdrop-blur-sm shadow-xl shrink-0">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Query keywords</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search contests by title, description or rule type..." 
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  setOffset(0);
                }}
                className="w-full text-xs bg-[#0F0F12] border border-[#1F1F23]/80 focus:border-[#6366F1]/50 rounded-xl py-2.5 pl-8 pr-3 text-white placeholder-zinc-600 outline-none transition-all"
              />
              <Search size={13} className="absolute left-3 top-[13px] text-zinc-650" />
            </div>
          </div>
        </div>

        {/* Contests Grid Table */}
        <div className="bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl overflow-hidden shadow-2xl flex-grow min-h-0 flex flex-col relative">
          
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-zinc-500">
              <RefreshCw size={24} className="animate-spin text-[#6366F1]" />
              <span className="text-xs font-mono">Syncing contest schedule...</span>
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-zinc-500 text-center max-w-md mx-auto">
              <AlertCircle size={32} className="text-rose-500" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Registry Sync Failed</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{error}</p>
              </div>
              <button 
                onClick={fetchContests}
                className="text-xs font-bold text-[#6366F1] bg-[#6366F1]/10 border border-[#6366F1]/20 px-4 py-2 rounded-xl cursor-pointer"
              >
                Retry Query
              </button>
            </div>
          ) : contests.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-20 text-zinc-500">
              <Trophy size={24} className="text-zinc-750" />
              <p className="text-xs">No matching contests found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto flex-1 overflow-y-auto">
              <table className="w-full border-collapse text-left select-text">
                <thead>
                  <tr className="border-b border-[#1F1F23]/80 bg-[#0C0C0E]/40 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                    <th className="py-3.5 px-6 w-12 text-center select-none">ID</th>
                    <th className="py-3.5 px-4">Title</th>
                    <th className="py-3.5 px-4">Rule Type</th>
                    <th className="py-3.5 px-4">Access Level</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Visible</th>
                    <th className="py-3.5 px-4">Date Bounds</th>
                    <th className="py-3.5 px-6 text-right select-none">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F1F23]/50 text-xs">
                  {contests.map((item) => {
                    const status = getStatusDetails(item);
                    const isExpanded = expandedContestId === item.id;
                    return (
                      <React.Fragment key={item.id}>
                        <tr 
                          onClick={() => setExpandedContestId(isExpanded ? null : item.id)}
                          className="hover:bg-zinc-900/10 cursor-pointer transition-colors"
                        >
                          <td className="py-4 px-6 font-mono font-bold text-[#6366F1]">
                            {item.id}
                          </td>
                          <td className="py-4 px-4 font-bold text-white max-w-[200px] truncate">
                            {item.title}
                          </td>
                          <td className="py-4 px-4">
                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-[9px] font-mono uppercase font-bold border bg-[#1F1F23]/40 text-zinc-300 border-[#1F1F23]">
                              {item.rule_type}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                              item.contest_type === 'Public'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-[#6366F1]/10 text-indigo-400 border-[#6366F1]/20'
                            }`}>
                              {item.contest_type}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${status.style}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => handleVisibleToggle(item)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] uppercase font-bold border cursor-pointer transition-all ${
                                item.visible 
                                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                  : 'bg-zinc-850 text-zinc-500 border-zinc-800'
                              }`}
                            >
                              {item.visible ? <Eye size={10} /> : <EyeOff size={10} />}
                              {item.visible ? 'VISIBLE' : 'HIDDEN'}
                            </button>
                          </td>
                          <td className="py-4 px-4 font-mono text-zinc-400 text-[10px] whitespace-nowrap">
                            <div className="flex flex-col gap-0.5">
                              <span>S: {formatDate(item.start_time)}</span>
                              <span>E: {formatDate(item.end_time)}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-right select-none space-x-1.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => handleNavigate(`/admin/contest/edit/${item.id}`)}
                              className="p-1.5 rounded-lg border border-zinc-800/60 bg-zinc-900/60 text-zinc-400 hover:text-white hover:border-zinc-600 hover:bg-zinc-800 cursor-pointer transition-all"
                              title="Edit Contest"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => handleNavigate(`/admin/contest/${item.id}/problems`)}
                              className="p-1.5 rounded-lg border border-zinc-800/60 bg-zinc-900/60 text-zinc-400 hover:text-sky-400 hover:border-sky-500/30 hover:bg-sky-500/10 cursor-pointer transition-all"
                              title="Contest Problems"
                            >
                              <ListOrdered size={12} />
                            </button>
                            <button
                              onClick={() => handleNavigate(`/admin/contest/${item.id}/announcements`)}
                              className="p-1.5 rounded-lg border border-zinc-800/60 bg-zinc-900/60 text-zinc-400 hover:text-amber-400 hover:border-amber-500/30 hover:bg-amber-500/10 cursor-pointer transition-all"
                              title="Announcements"
                            >
                              <Megaphone size={12} />
                            </button>
                            {(() => {
                              const now = new Date();
                              const start = new Date(item.start_time);
                              const end = new Date(item.end_time);
                              return now >= start && now <= end;
                            })() && (
                              <button
                                onClick={() => handleNavigate(`/admin/contest/${item.id}/live-monitor`)}
                                className="p-1.5 rounded-lg border border-zinc-800/60 bg-zinc-900/60 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer transition-all"
                                title="Live Monitor"
                              >
                                <Activity size={12} />
                              </button>
                            )}
                            <button
                              onClick={() => handleNavigate(`/admin/contest/${item.id}/proctor-logs`)}
                              className="p-1.5 rounded-lg border border-zinc-800/60 bg-zinc-900/60 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-500/10 cursor-pointer transition-all"
                              title="Proctoring Logs"
                            >
                              <ShieldCheck size={12} />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedContestId(item.id);
                                setDownloadModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-zinc-800/60 bg-zinc-900/60 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/10 cursor-pointer transition-all"
                              title="Download Submissions"
                            >
                              <Download size={12} />
                            </button>
                          </td>
                        </tr>

                        {/* Expandable details panel */}
                        {isExpanded && (
                          <tr className="bg-[#09090C]/80 border-t border-b border-[#1F1F23]">
                            <td colSpan="8" className="py-4 px-8 text-xs select-text">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                  <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1.5">
                                    <Award size={11} className="text-[#6366F1]" />
                                    General Meta
                                  </h4>
                                  <div className="space-y-1 text-zinc-400 font-mono text-[11px]">
                                    <p>Creator: <span className="text-white">{item.created_by?.username || 'System Admin'}</span></p>
                                    <p>Created: <span className="text-white">{formatDate(item.create_time)}</span></p>
                                    <p>Platform: <span className="text-white">{item.platform_type || 'Web'}</span></p>
                                    <p>Real-Time Rank: <span className="text-white">{item.real_time_rank ? 'ON' : 'OFF'}</span></p>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1.5">
                                    <Users size={11} className="text-[#10B981]" />
                                    Target Batches
                                  </h4>
                                  <div className="flex flex-wrap gap-1">
                                    {item.target_batches && item.target_batches.length > 0 ? (
                                      item.target_batches.map((batch, i) => (
                                        <span key={i} className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300">
                                          Batch ID: {batch}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-zinc-600 font-mono text-[10px]">Global Contest (No restrictions)</span>
                                    )}
                                  </div>
                                </div>

                                <div className="space-y-2 flex flex-col justify-between">
                                  <div>
                                    <h4 className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1.5">
                                      <ShieldAlert size={11} className="text-amber-500" />
                                      Network Rules
                                    </h4>
                                    <p className="text-zinc-500 text-[10px] leading-relaxed font-mono mt-1">
                                      IP Lock: {item.allowed_ip_ranges && item.allowed_ip_ranges.length > 0 
                                        ? item.allowed_ip_ranges.join(', ') 
                                        : 'None'}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-2 mt-3 select-none">
                                    <button 
                                      onClick={() => handleNavigate(`/contest/${item.id}`)}
                                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#111114] border border-[#1F1F23] hover:border-[#6366F1]/40 text-white font-bold rounded-lg text-[10px] transition-all cursor-pointer"
                                    >
                                      <ExternalLink size={10} />
                                      Lobby View
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Footer / Pagination */}
          {contests.length > 0 && (
            <div className="border-t border-[#1F1F23]/80 px-6 py-4 flex items-center justify-between bg-[#0C0C0E]/40 text-xs shrink-0 select-none">
              <span className="text-zinc-550 font-mono">
                Showing {offset + 1}-{Math.min(offset + contests.length, total)} of {total} contests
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
                  disabled={offset + contests.length >= total || loading}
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

      {/* Download submissions options modal */}
      <AnimatePresence>
        {downloadModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl p-6 relative"
            >
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#6366F1] mb-2 flex items-center gap-1.5">
                <Download size={16} />
                Submissions Package
              </h3>
              
              <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                Compile and download a ZIP file containing all accepted student solutions for this contest.
              </p>

              <div className="space-y-4 text-xs">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={excludeAdmin}
                    onChange={(e) => setExcludeAdmin(e.target.checked)}
                    className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                  />
                  <div>
                    <p className="font-bold text-white">Exclude Admin Submissions</p>
                    <p className="text-[10px] text-zinc-500">Filter out debug or test solutions from admins</p>
                  </div>
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-[#1F1F23]">
                  <button
                    type="button"
                    onClick={() => {
                      setDownloadModalOpen(false);
                      setSelectedContestId(null);
                    }}
                    className="px-4 py-2 rounded-xl border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={triggerDownloadSubmissions}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-md hover:shadow-indigo-500/10"
                  >
                    Download ZIP
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </AdminLayout>
  );
}
