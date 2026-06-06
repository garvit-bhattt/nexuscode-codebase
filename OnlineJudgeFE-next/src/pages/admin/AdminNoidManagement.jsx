import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Settings, Users, SlidersHorizontal, PlusCircle, Trash2,
  X, Check, RefreshCw, ChevronLeft, ChevronRight, AlertCircle,
  Clock, Power, PowerOff, UserPlus
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminNoidManagement() {
  const [globalConfig, setGlobalConfig] = useState({
    daily_creation_limit: 0,
    submission_min_amount: 1,
    submission_max_amount: 10,
    wake_up_window_min_hours: 0.5,
    wake_up_window_max_hours: 5.0,
    max_concurrent_noids: 50,
    daily_comment_limit: 10,
    community_noid_active: false,
    is_active: false
  });

  const [noidList, setNoidList] = useState([]);
  const [loadingNoidList, setLoadingNoidList] = useState(false);
  const [offset, setOffset] = useState(0);
  const [totalNoids, setTotalNoids] = useState(0);

  const [overrides, setOverrides] = useState([]);
  const [loadingOverrides, setLoadingOverrides] = useState(false);
  const [overrideDialogOpen, setOverrideDialogOpen] = useState(false);
  const [editingOverride, setEditingOverride] = useState({
    user: '',
    creation_rate_multiplier: 1.0,
    submission_rate_multiplier: 1.0,
    is_active: true
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchNoidList = async (pageOffset) => {
    setLoadingNoidList(true);
    try {
      const res = await api.getNoidList(10, pageOffset);
      console.log('[NoidManagement] noid list response:', res);
      if (res) {
        setNoidList(res.results || []);
        setTotalNoids(res.total || 0);
      } else {
        setNoidList([]);
        setTotalNoids(0);
      }
    } catch (err) {
      console.error('[NoidManagement] Failed to fetch noid list:', err);
    } finally {
      setLoadingNoidList(false);
    }
  };

  const fetchOverrides = async () => {
    setLoadingOverrides(true);
    try {
      const res = await api.getNoidOverrides();
      if (res) {
        setOverrides(Array.isArray(res) ? res : []);
      }
    } catch (err) {
      console.error('Failed to fetch overrides:', err);
    } finally {
      setLoadingOverrides(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setLoading(true);
    setError(null);
    Promise.all([
      api.getNoidConfig().then(configRes => {
        if (configRes && mounted) {
          setGlobalConfig(prev => ({ ...prev, ...configRes }));
        }
      }),
      fetchOverrides(),
      fetchNoidList(offset)
    ]).catch(err => {
      if (mounted) {
        setError(err.message || 'Failed to load Noid Management data.');
      }
    }).finally(() => {
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, [offset]);

  const refreshData = () => {
    fetchOverrides();
    fetchNoidList(offset);
  };

  const handlePrevPage = () => {
    setOffset(Math.max(0, offset - 10));
  };

  const handleNextPage = () => {
    setOffset(offset + 10);
  };

  const openOverrideDialog = (override = null) => {
    if (override) {
      const cloned = JSON.parse(JSON.stringify(override));
      if (cloned.user && typeof cloned.user === 'object') {
        cloned.user = cloned.user.id;
      } else if (!cloned.user && cloned.user_id) {
        cloned.user = cloned.user_id;
      }
      setEditingOverride(cloned);
    } else {
      setEditingOverride({
        user: '',
        creation_rate_multiplier: 1.0,
        submission_rate_multiplier: 1.0,
        is_active: true
      });
    }
    setOverrideDialogOpen(true);
  };

  const saveOverride = async () => {
    if (!editingOverride.user) {
      showToast('User ID is required', 'error');
      return;
    }
    setActionLoading(true);
    try {
      const payload = {
        ...editingOverride,
        user_id: editingOverride.user,
        is_active: !!editingOverride.is_active
      };
      delete payload.user;
      delete payload.username;
      await api.createNoidOverride(payload);
      showToast('Override saved successfully');
      setOverrideDialogOpen(false);
      fetchOverrides();
    } catch (err) {
      console.error('Failed to save override:', err);
      showToast(err.message || 'Failed to save override', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const deleteOverride = async (id) => {
    setActionLoading(true);
    try {
      await api.deleteNoidOverride(id);
      showToast('Override deleted successfully');
      setDeleteConfirmId(null);
      fetchOverrides();
    } catch (err) {
      console.error('Failed to delete override:', err);
      showToast(err.message || 'Failed to delete override', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const saveGlobalConfig = async () => {
    setConfigSaving(true);
    try {
      await api.updateNoidConfig(globalConfig);
      showToast('Global configuration saved successfully');
      refreshData();
    } catch (err) {
      console.error('Failed to save global config:', err);
      showToast(err.message || 'Failed to save configuration', 'error');
    } finally {
      setConfigSaving(false);
    }
  };

  const toggleGlobalActive = async (nextValue) => {
    const previousValue = globalConfig.is_active;
    setGlobalConfig(prev => ({ ...prev, is_active: nextValue }));
    try {
      await api.updateNoidConfig({ is_active: nextValue });
      showToast(`Noid system ${nextValue ? 'enabled' : 'disabled'}`);
      refreshData();
    } catch (err) {
      setGlobalConfig(prev => ({ ...prev, is_active: previousValue }));
      showToast(err.message || 'Toggle failed', 'error');
    }
  };

  const toggleCommunityActive = async (nextValue) => {
    const previousValue = globalConfig.community_noid_active;
    setGlobalConfig(prev => ({ ...prev, community_noid_active: nextValue }));
    try {
      await api.updateNoidConfig({ community_noid_active: nextValue });
      showToast(`Community noids ${nextValue ? 'enabled' : 'disabled'}`);
      refreshData();
    } catch (err) {
      setGlobalConfig(prev => ({ ...prev, community_noid_active: previousValue }));
      showToast(err.message || 'Toggle failed', 'error');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    }) + ', ' + d.toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit'
    });
  };

  const updateConfig = (key, value) => {
    setGlobalConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <AdminLayout activeTab="admin-noid-management">
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none flex-1 flex flex-col min-h-0 relative">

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

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Bot size={14} className="text-[#6366F1]" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Automated user simulation</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Noid Management
            </h1>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-zinc-500">
            <RefreshCw size={24} className="animate-spin text-[#6366F1]" />
            <span className="text-xs font-mono">Loading Noid Management…</span>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-zinc-500 text-center max-w-md mx-auto">
            <AlertCircle size={32} className="text-rose-500" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Data Load Failed</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">{error}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="text-xs font-bold text-[#6366F1] bg-[#6366F1]/10 border border-[#6366F1]/20 px-4 py-2 rounded-xl cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl overflow-hidden shadow-2xl shrink-0">
              <div className="border-b border-[#1F1F23]/80 px-6 py-4 flex items-center gap-2">
                <Settings size={14} className="text-[#6366F1]" />
                <span className="text-xs font-bold text-white tracking-wide">Noid Global Configuration</span>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Daily New Noids Limit</label>
                    <input
                      type="number"
                      min={0}
                      value={globalConfig.daily_creation_limit}
                      onChange={(e) => updateConfig('daily_creation_limit', parseInt(e.target.value) || 0)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Min Submissions per Noid</label>
                    <input
                      type="number"
                      min={1}
                      value={globalConfig.submission_min_amount}
                      onChange={(e) => updateConfig('submission_min_amount', parseInt(e.target.value) || 1)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Max Submissions per Noid</label>
                    <input
                      type="number"
                      min={1}
                      value={globalConfig.submission_max_amount}
                      onChange={(e) => updateConfig('submission_max_amount', parseInt(e.target.value) || 1)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Wake Window Min (Hours)</label>
                    <input
                      type="number"
                      min={0.1}
                      step={0.5}
                      value={globalConfig.wake_up_window_min_hours}
                      onChange={(e) => updateConfig('wake_up_window_min_hours', parseFloat(e.target.value) || 0.1)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Wake Window Max (Hours)</label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={globalConfig.wake_up_window_max_hours}
                      onChange={(e) => updateConfig('wake_up_window_max_hours', parseFloat(e.target.value) || 0.5)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Max Concurrent Noids</label>
                    <input
                      type="number"
                      min={1}
                      value={globalConfig.max_concurrent_noids}
                      onChange={(e) => updateConfig('max_concurrent_noids', parseInt(e.target.value) || 1)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-400">Daily Community Comment Limit</label>
                    <input
                      type="number"
                      min={0}
                      value={globalConfig.daily_comment_limit}
                      onChange={(e) => updateConfig('daily_comment_limit', parseInt(e.target.value) || 0)}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white text-xs outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-zinc-400">System Active</label>
                    <button
                      onClick={() => toggleGlobalActive(!globalConfig.is_active)}
                      className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                        globalConfig.is_active
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/15'
                          : 'bg-zinc-800/20 text-zinc-500 border-zinc-700/30 hover:bg-zinc-800/30'
                      }`}
                    >
                      {globalConfig.is_active ? <Power size={14} /> : <PowerOff size={14} />}
                      {globalConfig.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </button>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-bold text-zinc-400">Community Noids Active</label>
                    <button
                      onClick={() => toggleCommunityActive(!globalConfig.community_noid_active)}
                      className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                        globalConfig.community_noid_active
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/15'
                          : 'bg-zinc-800/20 text-zinc-500 border-zinc-700/30 hover:bg-zinc-800/30'
                      }`}
                    >
                      {globalConfig.community_noid_active ? <UserPlus size={14} /> : <Users size={14} />}
                      {globalConfig.community_noid_active ? 'ACTIVE' : 'INACTIVE'}
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#1F1F23]/50">
                  <button
                    onClick={saveGlobalConfig}
                    disabled={configSaving}
                    className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white text-xs font-bold transition-all disabled:opacity-40 cursor-pointer shadow-md"
                  >
                    {configSaving && <RefreshCw size={12} className="animate-spin" />}
                    Save Global Config
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl overflow-hidden shadow-2xl shrink-0">
              <div className="border-b border-[#1F1F23]/80 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-[#6366F1]" />
                  <span className="text-xs font-bold text-white tracking-wide">Active Noid Accounts</span>
                </div>
                <button
                  onClick={() => fetchNoidList(offset)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                >
                  <RefreshCw size={11} />
                  Refresh List
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left select-text">
                  <thead>
                    <tr className="border-b border-[#1F1F23]/80 bg-[#0C0C0E]/40 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                      <th className="py-3.5 px-6 w-12 text-center">#</th>
                      <th className="py-3.5 px-4">Full Name</th>
                      <th className="py-3.5 px-4">Username</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4 max-w-[180px]">Profile Info</th>
                      <th className="py-3.5 px-4">Created At</th>
                      <th className="py-3.5 px-4">Last Login</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F23]/50 text-xs">
                    {loadingNoidList ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-zinc-500">
                          <RefreshCw size={16} className="animate-spin inline-block mr-2" />
                          Loading…
                        </td>
                      </tr>
                    ) : noidList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-zinc-500">
                          <Bot size={20} className="mx-auto mb-2 text-zinc-700" />
                          <p className="text-xs">No noid accounts found.</p>
                        </td>
                      </tr>
                    ) : (
                      noidList.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-zinc-900/10 transition-colors">
                          <td className="py-3.5 px-6 text-center text-zinc-500 font-mono">
                            {offset + idx + 1}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-white">
                            {item.real_name || '--'}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-zinc-300">
                            {item.username || '--'}
                          </td>
                          <td className="py-3.5 px-4 text-zinc-400">
                            {item.email || '--'}
                          </td>
                          <td className="py-3.5 px-4 max-w-[180px]">
                            <div className="truncate text-[11px] text-zinc-500">
                              {item.mood || 'No Bio'}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[#A1A1AA] text-[10px] whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Clock size={11} className="text-zinc-600" />
                              {formatDate(item.create_time)}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[#A1A1AA] text-[10px] whitespace-nowrap">
                            {formatDate(item.last_login)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {noidList.length > 0 && (
                <div className="border-t border-[#1F1F23]/80 px-6 py-4 flex items-center justify-between bg-[#0C0C0E]/40 text-xs shrink-0 select-none">
                  <span className="text-zinc-500 font-mono">
                    Showing {offset + 1}-{Math.min(offset + noidList.length, totalNoids)} of {totalNoids} noids
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={handlePrevPage}
                      disabled={offset === 0 || loadingNoidList}
                      className="flex items-center gap-1 text-xs py-2 px-3.5 border border-zinc-800/80 bg-zinc-900 text-zinc-400 hover:text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronLeft size={14} />
                      Prev
                    </button>
                    <button
                      onClick={handleNextPage}
                      disabled={offset + noidList.length >= totalNoids || loadingNoidList}
                      className="flex items-center gap-1 text-xs py-2 px-3.5 border border-zinc-800/80 bg-zinc-900 text-zinc-400 hover:text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl overflow-hidden shadow-2xl shrink-0">
              <div className="border-b border-[#1F1F23]/80 px-6 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={14} className="text-[#6366F1]" />
                  <span className="text-xs font-bold text-white tracking-wide">Noid User Overrides</span>
                </div>
                <button
                  onClick={() => openOverrideDialog()}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                >
                  <PlusCircle size={11} />
                  Add Override
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left select-text">
                  <thead>
                    <tr className="border-b border-[#1F1F23]/80 bg-[#0C0C0E]/40 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                      <th className="py-3.5 px-6">Username</th>
                      <th className="py-3.5 px-4">Creation Multiplier</th>
                      <th className="py-3.5 px-4">Submission Multiplier</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F23]/50 text-xs">
                    {loadingOverrides ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-zinc-500">
                          <RefreshCw size={16} className="animate-spin inline-block mr-2" />
                          Loading…
                        </td>
                      </tr>
                    ) : overrides.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-zinc-500">
                          <SlidersHorizontal size={20} className="mx-auto mb-2 text-zinc-700" />
                          <p className="text-xs">No overrides configured.</p>
                        </td>
                      </tr>
                    ) : (
                      overrides.map((item) => (
                        <tr key={item.id} className="hover:bg-zinc-900/10 transition-colors">
                          <td className="py-3.5 px-6 font-bold text-white">
                            {item.user?.username || item.username || '--'}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-zinc-300">
                            {item.creation_rate_multiplier}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-zinc-300">
                            {item.submission_rate_multiplier}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] uppercase font-bold border ${
                              item.is_active
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-zinc-800/20 text-zinc-500 border-zinc-700/30'
                            }`}>
                              {item.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-right space-x-1.5">
                            <button
                              onClick={() => openOverrideDialog(item)}
                              className="p-1.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all"
                              title="Edit Override"
                            >
                              <SlidersHorizontal size={12} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(item.id)}
                              className="p-1.5 bg-zinc-900 border border-zinc-800 hover:bg-rose-950/20 text-zinc-400 hover:text-rose-400 hover:border-rose-500/25 rounded-lg cursor-pointer transition-all"
                              title="Delete Override"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {overrideDialogOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-45 cursor-pointer"
              onClick={() => setOverrideDialogOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="w-full max-w-md bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl overflow-hidden">
                <div className="p-5 border-b border-[#1F1F23] flex items-center justify-between bg-[#0C0C0E]">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-mono font-black text-zinc-500 tracking-wider">
                      {editingOverride.id ? 'Edit Override' : 'New Override'}
                    </span>
                    <h2 className="text-sm font-extrabold text-white tracking-tight">
                      {editingOverride.id ? 'Edit User Override' : 'Add User Override'}
                    </h2>
                  </div>
                  <button
                    onClick={() => setOverrideDialogOpen(false)}
                    className="p-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg cursor-pointer transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-zinc-400">User ID</label>
                    <input
                      type="text"
                      placeholder="Enter User ID"
                      value={editingOverride.user}
                      onChange={(e) => setEditingOverride(prev => ({ ...prev, user: e.target.value }))}
                      disabled={!!editingOverride.id}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all disabled:opacity-50"
                    />
                    {!editingOverride.id && (
                      <p className="text-[10px] text-zinc-600">Enter the numeric User ID.</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-zinc-400">Creation Multiplier</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={editingOverride.creation_rate_multiplier}
                      onChange={(e) => setEditingOverride(prev => ({ ...prev, creation_rate_multiplier: parseFloat(e.target.value) || 0 }))}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-zinc-400">Submission Multiplier</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={editingOverride.submission_rate_multiplier}
                      onChange={(e) => setEditingOverride(prev => ({ ...prev, submission_rate_multiplier: parseFloat(e.target.value) || 0 }))}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingOverride.is_active}
                        onChange={(e) => setEditingOverride(prev => ({ ...prev, is_active: e.target.checked }))}
                        className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                      />
                      <div>
                        <p className="font-bold text-white text-xs">Is Active</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="p-5 pt-0 flex gap-3">
                  <button
                    onClick={() => setOverrideDialogOpen(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveOverride}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white text-xs font-bold transition-all disabled:opacity-40 cursor-pointer shadow-md flex items-center justify-center gap-1.5"
                  >
                    {actionLoading && <RefreshCw size={12} className="animate-spin" />}
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl p-6 relative"
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                  <Trash2 size={20} className="text-rose-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-white">Delete Override?</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    This action is permanent. The override will be removed immediately.
                  </p>
                </div>
                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setDeleteConfirmId(null)}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => deleteOverride(deleteConfirmId)}
                    disabled={actionLoading}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {actionLoading && <RefreshCw size={12} className="animate-spin" />}
                    Confirm Delete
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
