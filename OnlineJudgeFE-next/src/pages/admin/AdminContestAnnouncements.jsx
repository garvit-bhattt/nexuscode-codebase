import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Megaphone, ArrowLeft, RefreshCw, Plus, Edit, Trash2, X
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminContestAnnouncements({ contestId }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [contest, setContest] = useState(null);
  const [toast, setToast] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mode, setMode] = useState('create');
  const [currentId, setCurrentId] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', visible: true });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAdminContestAnnouncementList(contestId);
      setAnnouncements(res || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [contestId, showToast]);

  useEffect(() => {
    api.getAdminContest(contestId).then(setContest).catch(() => {});
    fetchAnnouncements();
  }, [contestId]);

  const openDialog = (id = null) => {
    if (id !== null) {
      const item = announcements.find(a => a.id === id);
      if (item) {
        setForm({ title: item.title, content: item.content, visible: item.visible });
        setCurrentId(id);
        setMode('edit');
      }
    } else {
      setForm({ title: '', content: '', visible: true });
      setCurrentId(null);
      setMode('create');
    }
    setDialogOpen(true);
  };

  const submitAnnouncement = async () => {
    if (!form.title) { showToast('Title is required', 'error'); return; }
    try {
      const data = {
        id: currentId,
        contest_id: contestId,
        title: form.title,
        content: form.content,
        visible: form.visible,
      };
      if (mode === 'edit') {
        await api.updateAdminContestAnnouncement(data);
      } else {
        await api.createAdminContestAnnouncement(data);
      }
      setDialogOpen(false);
      showToast(mode === 'edit' ? 'Announcement updated' : 'Announcement created');
      fetchAnnouncements();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    setLoading(true);
    try {
      await api.deleteAdminContestAnnouncement(id);
      showToast('Announcement deleted');
      fetchAnnouncements();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleVisible = async (row) => {
    try {
      await api.updateAdminContestAnnouncement({
        id: row.id,
        contest_id: contestId,
        title: row.title,
        content: row.content,
        visible: !row.visible,
      });
      fetchAnnouncements();
    } catch (err) {
      showToast(err.message, 'error');
    }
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
          <span className="text-amber-400">Announcements</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white">Contest Announcements</h2>
              <div className="flex items-center gap-2">
                <button onClick={fetchAnnouncements} className="p-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                </button>
                <button onClick={() => openDialog(null)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-all">
                  <Plus size={12} /> Create
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-3 px-3 font-medium">ID</th>
                    <th className="text-left py-3 px-3 font-medium">Title</th>
                    <th className="text-left py-3 px-3 font-medium">Create Time</th>
                    <th className="text-left py-3 px-3 font-medium">Last Update</th>
                    <th className="text-left py-3 px-3 font-medium">Author</th>
                    <th className="text-left py-3 px-3 font-medium">Visible</th>
                    <th className="text-left py-3 px-3 font-medium">Option</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="7" className="text-center py-12 text-[#3A3A40]">Loading...</td></tr>
                  ) : announcements.length === 0 ? (
                    <tr><td colSpan="7" className="text-center py-12 text-[#3A3A40]">No announcements yet</td></tr>
                  ) : announcements.map(a => (
                    <tr key={a.id} className="border-b border-[#1F1F23] hover:bg-[#151518]/50 transition-colors">
                      <td className="py-3 px-3 text-white">{a.id}</td>
                      <td className="py-3 px-3 text-white font-medium">{a.title}</td>
                      <td className="py-3 px-3 text-[#A1A1AA]">{a.create_time ? new Date(a.create_time).toLocaleString() : '-'}</td>
                      <td className="py-3 px-3 text-[#A1A1AA]">{a.last_update_time ? new Date(a.last_update_time).toLocaleString() : '-'}</td>
                      <td className="py-3 px-3 text-[#A1A1AA]">{a.created_by?.username || '-'}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => toggleVisible(a)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${a.visible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
                        >
                          {a.visible ? 'ON' : 'OFF'}
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => openDialog(a.id)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-amber-400 hover:bg-amber-500/10 transition-all" title="Edit">
                            <Edit size={12} />
                          </button>
                          <button onClick={() => deleteAnnouncement(a.id)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-rose-400 hover:bg-rose-500/10 transition-all" title="Delete">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-lg rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white">{mode === 'edit' ? 'Edit Announcement' : 'Create Announcement'}</h2>
              <button onClick={() => setDialogOpen(false)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                <X size={14} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-[#A1A1AA] mb-1 font-medium">Title</label>
                <input
                  value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Announcement Title"
                  className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-amber-500/30 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-[#A1A1AA] mb-1 font-medium">Content</label>
                <textarea
                  value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                  rows={5}
                  placeholder="Announcement content"
                  className="w-full px-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-amber-500/30 transition-colors resize-none"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#A1A1AA] font-medium">Visible</span>
                <button
                  onClick={() => setForm(p => ({ ...p, visible: !p.visible }))}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${form.visible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
                >
                  {form.visible ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setDialogOpen(false)} className="px-4 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] text-xs hover:text-white transition-all">Cancel</button>
              <button onClick={submitAnnouncement} className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-all">{mode === 'edit' ? 'Update' : 'Create'}</button>
            </div>
          </motion.div>
        </div>
      )}
    </AdminLayout>
  );
}
