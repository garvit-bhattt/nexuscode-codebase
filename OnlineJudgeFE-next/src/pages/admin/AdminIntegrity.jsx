import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Search, RefreshCw, AlertTriangle, Info, User, FileText } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminIntegrity() {
  const [loading, setLoading] = useState(false);
  const [checkingSimilarity, setCheckingSimilarity] = useState(false);
  const [flaggedUsers, setFlaggedUsers] = useState([]);
  const [submissionId1, setSubmissionId1] = useState('');
  const [submissionId2, setSubmissionId2] = useState('');
  const [comparisonResult, setComparisonResult] = useState(null);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminIntegrityDashboard();
      if (res && res.flagged_users) {
        setFlaggedUsers(res.flagged_users);
      } else {
        setFlaggedUsers([]);
      }
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  const checkSimilarity = async () => {
    if (!submissionId1 || !submissionId2) {
      showToast('Please enter both Submission IDs', 'error');
      return;
    }
    setCheckingSimilarity(true);
    setComparisonResult(null);
    setError(null);
    try {
      const res = await api.checkAdminSubmissionSimilarity(submissionId1, submissionId2);
      setComparisonResult(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCheckingSimilarity(false);
    }
  };

  const severityColor = (severity) => {
    if (severity === 'High') return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
  };

  return (
    <AdminLayout activeTab="admin-integrity">
      {/* Toast */}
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
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldAlert size={22} className="text-[#6366F1]" />
            <h1 className="text-lg font-extrabold text-white tracking-tight">Integrity Center</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20 font-semibold">Beta</span>
          </div>
          <button
            onClick={refreshDashboard}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20 hover:bg-[#6366F1]/20 transition-all disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Section 1: Anomaly Detection */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#1F1F23] flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-400" />
            <span className="text-sm font-bold text-white">Suspicious Activity (Speed Trap)</span>
            <div className="group relative ml-1">
              <Info size={14} className="text-[#A1A1AA] cursor-help" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-lg bg-[#1F1F23] border border-[#3A3A40] text-[10px] text-[#A1A1AA] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                Users with {'>'}3 'Hard' problem submissions in the last 24 hours.
              </div>
            </div>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <RefreshCw size={20} className="animate-spin text-[#6366F1]" />
              </div>
            ) : flaggedUsers.length === 0 ? (
              <div className="text-center py-16 text-[#A1A1AA] text-xs font-medium">
                No suspicious activity detected
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#1F1F23]">
                      <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">User</th>
                      <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Flag Reason</th>
                      <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Severity</th>
                      <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flaggedUsers.map((user, idx) => (
                      <tr key={user.user_id || idx} className="border-b border-[#1F1F23]/50 hover:bg-[#151518] transition-colors">
                        <td className="py-3 px-4">
                          <span className="text-[#6366F1] font-bold cursor-pointer hover:underline">
                            {user.username}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#D4D4D8]">{user.reason}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${severityColor(user.severity)}`}>
                            {user.severity}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button className="text-[#6366F1] hover:underline text-xs font-semibold">
                            Investigate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>

        {/* Section 2: Similarity Check */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#1F1F23] flex items-center gap-2">
            <FileText size={16} className="text-[#6366F1]" />
            <span className="text-sm font-bold text-white">Code Similarity Check</span>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-end gap-4 flex-wrap">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Submission 1 ID</label>
                <input
                  type="text"
                  value={submissionId1}
                  onChange={(e) => setSubmissionId1(e.target.value)}
                  placeholder="e.g. 1024"
                  className="w-40 px-3 py-2 rounded-lg bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Submission 2 ID</label>
                <input
                  type="text"
                  value={submissionId2}
                  onChange={(e) => setSubmissionId2(e.target.value)}
                  placeholder="e.g. 1025"
                  className="w-40 px-3 py-2 rounded-lg bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                />
              </div>
              <button
                onClick={checkSimilarity}
                disabled={checkingSimilarity}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#6366F1] text-white hover:bg-[#5354D4] transition-all disabled:opacity-50"
              >
                <Search size={14} />
                {checkingSimilarity ? 'Comparing...' : 'Compare'}
              </button>
            </div>

            {comparisonResult && (
              <div className="space-y-4">
                <div className={`px-4 py-3 rounded-xl border text-xs font-bold ${
                  comparisonResult.similarity_score > 80
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                    : 'bg-sky-500/10 border-sky-500/20 text-sky-400'
                }`}>
                  Similarity Score: {comparisonResult.similarity_score}%
                </div>

                {comparisonResult.diff_lines && comparisonResult.diff_lines.length > 0 && (
                  <div className="bg-[#0A0A0C] border border-[#1F1F23] rounded-xl overflow-hidden">
                    <div className="px-4 py-2 border-b border-[#1F1F23] text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">
                      Diff Output
                    </div>
                    <div className="p-4 max-h-80 overflow-y-auto font-mono text-xs leading-relaxed">
                      {comparisonResult.diff_lines.map((line, idx) => {
                        let lineStyle = 'text-[#D4D4D8]';
                        if (line.startsWith('+')) lineStyle = 'text-emerald-400 bg-emerald-500/10';
                        else if (line.startsWith('-')) lineStyle = 'text-rose-400 bg-rose-500/10';
                        else if (line.startsWith('---') || line.startsWith('+++') || line.startsWith('@@')) lineStyle = 'text-[#75715E] font-bold';
                        return (
                          <div key={idx} className={`px-3 py-0.5 rounded ${lineStyle}`}>
                            <pre className="m-0 whitespace-pre-wrap">{line}</pre>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
