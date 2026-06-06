import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, ArrowLeft, Save, Check, RefreshCw, AlertCircle,
  PlusCircle, Trash2, Calendar, Lock, Globe, ShieldCheck,
  CheckSquare, Square
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminContestEditor({ contestId }) {
  const isEdit = !!contestId;
  const [loading, setLoading] = useState(isEdit);
  const [batches, setBatches] = useState([]);
  
  // Form state matching Django requirements
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    rule_type: 'ACM',
    password: '',
    real_time_rank: true,
    visible: true,
    platform_type: 'Web',
    allowed_ip_ranges: [{ value: '' }],
    target_batches: []
  });

  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Convert UTC ISO timestamps to local 'YYYY-MM-DDTHH:MM' format for html datetime-local inputs
  const toLocalInputFormat = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const tzOffset = d.getTimezoneOffset() * 60000; // offset in milliseconds
    const localISOTime = (new Date(d.getTime() - tzOffset)).toISOString().slice(0, 16);
    return localISOTime;
  };

  // Fetch initial batch list and contest data if edit mode
  useEffect(() => {
    const initialize = async () => {
      try {
        // Fetch batches
        const batchResp = await api.getAdminBatchList(0, 100);
        if (batchResp) {
          const list = Array.isArray(batchResp) ? batchResp : (batchResp.results || []);
          setBatches(list);
        }

        if (isEdit) {
          const contestData = await api.getAdminContest(contestId);
          if (contestData) {
            // Standardize format
            let ipRanges = [];
            if (contestData.allowed_ip_ranges && Array.isArray(contestData.allowed_ip_ranges)) {
              ipRanges = contestData.allowed_ip_ranges.map(val => ({ value: val }));
            }
            if (ipRanges.length === 0) {
              ipRanges.push({ value: '' });
            }

            setFormData({
              id: contestData.id,
              title: contestData.title || '',
              description: contestData.description || '',
              start_time: toLocalInputFormat(contestData.start_time),
              end_time: toLocalInputFormat(contestData.end_time),
              rule_type: contestData.rule_type || 'ACM',
              password: contestData.password || '',
              real_time_rank: contestData.real_time_rank !== undefined ? contestData.real_time_rank : true,
              visible: contestData.visible !== undefined ? contestData.visible : true,
              platform_type: contestData.platform_type || 'Web',
              allowed_ip_ranges: ipRanges,
              target_batches: contestData.target_batches || []
            });
          }
        }
      } catch (err) {
        console.error('Failed to initialize Contest Editor:', err);
        showToast(err.message || 'Initialization error', 'error');
      } finally {
        setLoading(false);
      }
    };
    initialize();
  }, [contestId]);

  const handleInputChange = (key, val) => {
    setFormData(prev => ({
      ...prev,
      [key]: val
    }));
  };

  // IP Range helpers
  const addIpRange = () => {
    setFormData(prev => ({
      ...prev,
      allowed_ip_ranges: [...prev.allowed_ip_ranges, { value: '' }]
    }));
  };

  const removeIpRange = (index) => {
    const updated = [...formData.allowed_ip_ranges];
    updated.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      allowed_ip_ranges: updated.length === 0 ? [{ value: '' }] : updated
    }));
  };

  const handleIpRangeChange = (index, value) => {
    const updated = [...formData.allowed_ip_ranges];
    updated[index].value = value;
    setFormData(prev => ({
      ...prev,
      allowed_ip_ranges: updated
    }));
  };

  // Batches helpers
  const handleBatchToggle = (batchId) => {
    setFormData(prev => {
      const selected = [...prev.target_batches];
      const index = selected.indexOf(batchId);
      if (index !== -1) {
        selected.splice(index, 1);
      } else {
        selected.push(batchId);
      }
      return {
        ...prev,
        target_batches: selected
      };
    });
  };

  const handleNavigate = (path) => {
    window.history.pushState(null, '', path);
  };

  // Save changes submit
  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Title is required', 'error');
      return;
    }
    if (!formData.start_time || !formData.end_time) {
      showToast('Start and End times are required', 'error');
      return;
    }

    const start = new Date(formData.start_time);
    const end = new Date(formData.end_time);
    if (start >= end) {
      showToast('End time must be after start time', 'error');
      return;
    }

    setActionLoading(true);
    try {
      // Clean and normalize payloads
      const finalAllowedIps = formData.allowed_ip_ranges
        .map(item => item.value.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title,
        description: formData.description,
        start_time: new Date(formData.start_time).toISOString(),
        end_time: new Date(formData.end_time).toISOString(),
        rule_type: formData.rule_type,
        password: formData.password || null,
        real_time_rank: formData.real_time_rank,
        visible: formData.visible,
        platform_type: formData.platform_type,
        allowed_ip_ranges: finalAllowedIps,
        target_batches: formData.target_batches
      };

      if (isEdit) {
        payload.id = formData.id;
        await api.editAdminContest(payload);
        showToast('Contest updated successfully');
      } else {
        await api.createAdminContest(payload);
        showToast('Contest created successfully');
      }

      // Redirect
      setTimeout(() => handleNavigate('/admin/contests'), 1500);
    } catch (err) {
      console.error('Contest save operation failed:', err);
      showToast(err.message || 'Server rejected changes', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout activeTab="admin-contests">
        <div className="flex-grow flex flex-col items-center justify-center bg-[#030303]">
          <div className="h-10 w-10 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin mb-4" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#A1A1AA]">Syncing configurations...</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activeTab="admin-contests">
      <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full select-none flex-1 flex flex-col min-h-0 relative text-xs">
        
        {/* Toast Notify */}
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

        {/* Editor Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavigate('/admin/contests')}
              className="p-2 rounded-lg bg-[#0D0D11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all hover:border-[#6366F1]/20 cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <Trophy size={14} className="text-[#6366F1]" />
                <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest font-mono">
                  {isEdit ? 'Modify Contest configurations' : 'Create New Contest Arena'}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                {isEdit ? `Edit: ${formData.title}` : 'Create Contest'}
              </h1>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={actionLoading}
            className="flex items-center gap-2 px-4.5 py-2.5 bg-gradient-to-r from-[#6366F1] to-[#4F46E5] hover:shadow-lg hover:shadow-indigo-500/15 text-white rounded-xl transition-all font-bold shadow-md shadow-indigo-600/10 shrink-0 cursor-pointer disabled:opacity-40"
          >
            {actionLoading ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
            {isEdit ? 'Save Settings' : 'Create Arena'}
          </button>
        </div>

        {/* Workspace Form */}
        <form onSubmit={handleSave} className="space-y-6 bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl p-6 shadow-2xl flex-1 overflow-y-auto">
          
          {/* Section 1: Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#6366F1] flex items-center gap-2">
              <Calendar size={15} />
              Contest Specifics
            </h3>

            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-zinc-400">Contest Title</label>
              <input
                type="text"
                required
                placeholder="Name of the contest..."
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-bold"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-zinc-400">Description / Guidelines</label>
              <textarea
                rows={6}
                required
                placeholder="Guidelines, instructions, rules and links..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-3 text-white outline-none focus:border-[#6366F1]/50 transition-all leading-relaxed resize-y"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-zinc-400">Start Time</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.start_time}
                  onChange={(e) => handleInputChange('start_time', e.target.value)}
                  className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-mono"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-zinc-400">End Time</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.end_time}
                  onChange={(e) => handleInputChange('end_time', e.target.value)}
                  className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-mono"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-zinc-400">Passcode Protection (Optional)</label>
                <input
                  type="text"
                  placeholder="Leave blank for open access"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-mono"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#1F1F23] pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Rule Dials */}
            <div className="space-y-3">
              <label className="font-bold text-zinc-400 block">Grading Rule Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="rule_type"
                    value="ACM"
                    disabled={isEdit}
                    checked={formData.rule_type === 'ACM'}
                    onChange={(e) => handleInputChange('rule_type', e.target.value)}
                    className="cursor-pointer text-[#6366F1] focus:ring-0"
                  />
                  <div>
                    <span className="font-bold text-white block">ACM / ICPC</span>
                    <span className="text-[10px] text-zinc-500">Immediate feedback, penalty-based rank</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="radio"
                    name="rule_type"
                    value="OI"
                    disabled={isEdit}
                    checked={formData.rule_type === 'OI'}
                    onChange={(e) => handleInputChange('rule_type', e.target.value)}
                    className="cursor-pointer text-[#6366F1] focus:ring-0"
                  />
                  <div>
                    <span className="font-bold text-white block">OI Mode</span>
                    <span className="text-[10px] text-zinc-500">Partial testcase scores, hidden ranking</span>
                  </div>
                </label>
              </div>
              {isEdit && (
                <p className="text-[10px] text-zinc-500 font-medium">
                  * Rule type cannot be modified after registration.
                </p>
              )}
            </div>

            {/* Platform Type */}
            <div className="space-y-3">
              <label className="font-bold text-zinc-400 block">Required Client Platform</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="platform_type"
                    value="Web"
                    checked={formData.platform_type === 'Web'}
                    onChange={(e) => handleInputChange('platform_type', e.target.value)}
                    className="cursor-pointer text-[#6366F1] focus:ring-0"
                  />
                  <span className="font-bold text-white">Universal Web</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="platform_type"
                    value="Desktop Only"
                    checked={formData.platform_type === 'Desktop Only'}
                    onChange={(e) => handleInputChange('platform_type', e.target.value)}
                    className="cursor-pointer text-[#6366F1] focus:ring-0"
                  />
                  <span className="font-bold text-white">Proctored Desktop Only</span>
                </label>
              </div>
            </div>

            {/* Config toggles */}
            <div className="space-y-3.5 select-none">
              <label className="font-bold text-zinc-400 block">General Switches</label>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.real_time_rank}
                    onChange={(e) => handleInputChange('real_time_rank', e.target.checked)}
                    className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                  />
                  <div>
                    <span className="font-bold text-white block">Real-time Ranking Leaderboard</span>
                    <span className="text-[9px] text-zinc-500">Allows users to see live ranks</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.visible}
                    onChange={(e) => handleInputChange('visible', e.target.checked)}
                    className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                  />
                  <div>
                    <span className="font-bold text-white block">Arena Public Visibility</span>
                    <span className="text-[9px] text-zinc-500">Unlocks access to target cohorts</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Target Batches */}
          <div className="border-t border-[#1F1F23] pt-6 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#10B981] flex items-center gap-2">
                <Lock size={15} />
                Access Control & Batches
              </h3>
              <p className="text-[10px] text-zinc-500 font-medium mt-1">
                Select target batches to limit access. Leaving all unchecked opens this contest globally to all platform students.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {batches.map((batch) => {
                const isSelected = formData.target_batches.includes(batch.id);
                return (
                  <button
                    type="button"
                    key={batch.id}
                    onClick={() => handleBatchToggle(batch.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#10B981]/5 text-white border-[#10B981]/30 shadow-md shadow-[#10B981]/5'
                        : 'bg-[#0F0F12] border-[#1F1F23] text-zinc-400 hover:text-white hover:border-zinc-800'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare size={14} className="text-[#10B981] shrink-0" />
                    ) : (
                      <Square size={14} className="text-zinc-600 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold truncate text-[11px]">{batch.name}</p>
                      <p className="text-[9px] text-zinc-500 truncate font-mono">{batch.organization_name || 'Global Organization'}</p>
                    </div>
                  </button>
                );
              })}
              {batches.length === 0 && (
                <p className="text-zinc-600 font-mono text-[10px]">No batch records found to display.</p>
              )}
            </div>
          </div>

          {/* Network IP Range Locking */}
          <div className="border-t border-[#1F1F23] pt-6 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-amber-500 flex items-center gap-2">
                <Globe size={15} />
                IP Range Restrictions
              </h3>
              <p className="text-[10px] text-zinc-500 font-medium mt-1">
                Restricts contest environment requests to designated CIDR networks (e.g. 192.168.1.0/24). Leave blank to allow any internet origin.
              </p>
            </div>

            <div className="space-y-3 max-w-xl">
              {formData.allowed_ip_ranges.map((range, index) => (
                <div key={index} className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="e.g. 10.0.0.0/8"
                    value={range.value}
                    onChange={(e) => handleIpRangeChange(index, e.target.value)}
                    className="flex-1 bg-[#0F0F12] border border-[#1F1F23]/80 focus:border-[#6366F1]/50 rounded-xl py-2 px-3 text-white font-mono outline-none"
                  />
                  <button
                    type="button"
                    onClick={addIpRange}
                    className="p-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all"
                    title="Add network range"
                  >
                    <PlusCircle size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeIpRange(index)}
                    className="p-2 bg-zinc-900 border border-rose-950/20 hover:bg-rose-950/25 text-rose-400 rounded-lg cursor-pointer transition-all"
                    title="Remove range"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </form>
      </div>
    </AdminLayout>
  );
}
