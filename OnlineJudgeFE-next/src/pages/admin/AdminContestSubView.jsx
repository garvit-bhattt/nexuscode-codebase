import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ListOrdered, Megaphone, Activity, ShieldCheck,
  ArrowLeft, Trophy, RefreshCw
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

const VIEW_META = {
  problems: {
    label: 'Contest Problems',
    icon: ListOrdered,
    description: 'Manage problems assigned to this contest',
    accent: 'text-sky-400',
    border: 'border-sky-500/20',
    bg: 'bg-sky-500/10',
  },
  announcements: {
    label: 'Announcements',
    icon: Megaphone,
    description: 'Contest announcements and notifications',
    accent: 'text-amber-400',
    border: 'border-amber-500/20',
    bg: 'bg-amber-500/10',
  },
  'live-monitor': {
    label: 'Live Monitor',
    icon: Activity,
    description: 'Real-time contest monitoring dashboard',
    accent: 'text-emerald-400',
    border: 'border-emerald-500/20',
    bg: 'bg-emerald-500/10',
  },
  'proctor-logs': {
    label: 'Proctoring Logs',
    icon: ShieldCheck,
    description: 'View proctoring session logs for this contest',
    accent: 'text-rose-400',
    border: 'border-rose-500/20',
    bg: 'bg-rose-500/10',
  },
};

export default function AdminContestSubView({ contestId, view }) {
  const meta = VIEW_META[view];
  const Icon = meta?.icon || Trophy;
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!contestId) return;
    fetchContest();
  }, [contestId]);

  const fetchContest = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminContest(contestId);
      setContest(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout activeTab="admin-contests">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-xs font-bold border backdrop-blur-md transition-all duration-300 ${
          toast.type === 'error'
            ? 'bg-rose-500/20 border-rose-500/30 text-rose-300'
            : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="p-6 space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={() => window.history.pushState(null, '', '/admin/contests')}
            className="flex items-center gap-1.5 text-[#A1A1AA] hover:text-white transition-colors font-medium"
          >
            <ArrowLeft size={14} />
            Contests
          </button>
          <span className="text-[#3A3A40]">/</span>
          <span className="text-white font-bold">Contest #{contestId}</span>
          <span className="text-[#3A3A40]">/</span>
          <span className={meta?.accent || 'text-white'}>{meta?.label || view}</span>
        </div>

        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden"
        >
          <div className="p-6 flex items-center gap-5">
            <div className={`w-12 h-12 rounded-xl ${meta?.bg || 'bg-zinc-500/10'} flex items-center justify-center ${meta?.accent || 'text-zinc-400'}`}>
              <Icon size={22} />
            </div>
            <div className="flex-1">
              <h1 className="text-lg font-extrabold text-white tracking-tight">
                {loading ? 'Loading...' : contest?.title || `Contest #${contestId}`}
              </h1>
              <p className="text-xs text-[#A1A1AA] mt-0.5">{meta?.description || ''}</p>
            </div>
            <button
              onClick={fetchContest}
              className="p-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </motion.div>

        {/* Content Area */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden"
        >
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Icon size={48} className={`mb-4 opacity-30 ${meta?.accent || 'text-[#A1A1AA]'}`} />
            <h2 className="text-base font-bold text-white mb-2">{meta?.label || view}</h2>
            <p className="text-xs text-[#A1A1AA] max-w-md leading-relaxed">
              This section is under development. The legacy Vue page for {meta?.label || view} 
              has not yet been ported to React. 
            </p>
            {contest && (
              <div className="mt-6 flex items-center gap-4 text-[10px] text-[#A1A1AA] font-mono">
                <span>ID: {contest.id}</span>
                <span className="w-1 h-1 rounded-full bg-[#3A3A40]" />
                <span>Type: {contest.rule_type}</span>
                <span className="w-1 h-1 rounded-full bg-[#3A3A40]" />
                <span>Access: {contest.contest_type}</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
