import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone, Search, PlusCircle, Trash2, Edit2,
  X, Check, RefreshCw, Eye, EyeOff, ChevronLeft, ChevronRight,
  AlertCircle, Clock, FileText
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination
  const [offset, setOffset] = useState(0);
  const [limit] = useState(15);
  const [total, setTotal] = useState(0);

  // Modals & Drawers
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null = create mode
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form State
  const [form, setForm] = useState({
    title: '',
    content: '',
    visible: true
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

  // ─── Data Fetch ─────────────────────────────────────────────
  const fetchAnnouncements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAdminAnnouncementList(offset, limit);
      if (data && data.results) {
        setAnnouncements(data.results);
        setTotal(data.total || data.results.length);
      } else {
        setAnnouncements([]);
        setTotal(0);
      }
    } catch (err) {
      console.error('Failed to fetch announcements:', err);
      setError(err.message || 'Failed to load announcement registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [offset]);

  // ─── Create / Edit ──────────────────────────────────────────
  const openCreateDrawer = () => {
    setEditingItem(null);
    setForm({ title: '', content: '', visible: true });
    setEditorOpen(true);
  };

  const openEditDrawer = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      content: item.content || '',
      visible: item.visible !== undefined ? item.visible : true
    });
    setEditorOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Title cannot be empty', 'error');
      return;
    }
    setActionLoading(true);
    try {
      if (editingItem) {
        // Update
        await api.updateAdminAnnouncement({
          id: editingItem.id,
          title: form.title,
          content: form.content,
          visible: form.visible
        });
        showToast('Announcement updated successfully');
      } else {
        // Create
        await api.createAdminAnnouncement({
          title: form.title,
          content: form.content,
          visible: form.visible
        });
        showToast('Announcement published successfully');
      }
      setEditorOpen(false);
      fetchAnnouncements();
    } catch (err) {
      console.error('Announcement save failed:', err);
      showToast(err.message || 'Operation rejected by server', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ─── Toggle Visibility ─────────────────────────────────────
  const handleToggleVisibility = async (item) => {
    try {
      await api.updateAdminAnnouncement({
        id: item.id,
        title: item.title,
        content: item.content,
        visible: !item.visible
      });
      showToast(`Announcement ${item.visible ? 'hidden' : 'published'}`);
      fetchAnnouncements();
    } catch (err) {
      console.error('Toggle visibility failed:', err);
      showToast(err.message || 'Toggle rejected', 'error');
    }
  };

  // ─── Delete ─────────────────────────────────────────────────
  const handleDelete = async (id) => {
    setActionLoading(true);
    try {
      await api.deleteAdminAnnouncement(id);
      showToast('Announcement removed from registry');
      setDeleteConfirmId(null);
      fetchAnnouncements();
    } catch (err) {
      console.error('Delete failed:', err);
      showToast(err.message || 'Deletion rejected', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // ─── Helpers ────────────────────────────────────────────────
  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }) + ', ' + d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateContent = (text, maxLen = 120) => {
    if (!text) return '--';
    // Strip basic HTML tags for display
    const stripped = text.replace(/<[^>]+>/g, '');
    return stripped.length > maxLen ? stripped.slice(0, maxLen) + '…' : stripped;
  };

  return (
    <AdminLayout activeTab="admin-announcements">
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

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Megaphone size={14} className="text-[#6366F1]" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Broadcast management</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Platform Announcements
            </h1>
          </div>

          <button
            onClick={openCreateDrawer}
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-[#6366F1] to-[#4F46E5] hover:shadow-lg hover:shadow-indigo-500/10 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <PlusCircle size={13} />
            New Announcement
          </button>
        </div>

        {/* Announcements Grid Table */}
        <div className="bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl overflow-hidden shadow-2xl flex-grow min-h-0 flex flex-col relative">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-zinc-500">
              <RefreshCw size={24} className="animate-spin text-[#6366F1]" />
              <span className="text-xs font-mono">Fetching announcement feed…</span>
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-zinc-500 text-center max-w-md mx-auto">
              <AlertCircle size={32} className="text-rose-500" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Feed Sync Failed</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{error}</p>
              </div>
              <button
                onClick={fetchAnnouncements}
                className="text-xs font-bold text-[#6366F1] bg-[#6366F1]/10 border border-[#6366F1]/20 px-4 py-2 rounded-xl cursor-pointer"
              >
                Retry Query
              </button>
            </div>
          ) : announcements.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-zinc-500">
              <Megaphone size={28} className="text-zinc-700" />
              <p className="text-xs">No announcements have been created yet.</p>
              <button
                onClick={openCreateDrawer}
                className="text-xs font-bold text-[#6366F1] bg-[#6366F1]/10 border border-[#6366F1]/20 px-4 py-2 rounded-xl cursor-pointer mt-2"
              >
                Create First Announcement
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto flex-1 overflow-y-auto">
              <table className="w-full border-collapse text-left select-text">
                <thead>
                  <tr className="border-b border-[#1F1F23]/80 bg-[#0C0C0E]/40 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                    <th className="py-3.5 px-6 w-12 text-center">#</th>
                    <th className="py-3.5 px-4">Title</th>
                    <th className="py-3.5 px-4 max-w-xs">Preview</th>
                    <th className="py-3.5 px-4">Created By</th>
                    <th className="py-3.5 px-4">Created</th>
                    <th className="py-3.5 px-4">Last Modified</th>
                    <th className="py-3.5 px-4">Visibility</th>
                    <th className="py-3.5 px-6 text-right select-none">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F1F23]/50 text-xs">
                  {announcements.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-zinc-900/10 transition-colors">
                      <td className="py-3.5 px-6 text-center text-zinc-550 font-mono">
                        {offset + idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white max-w-[220px]">
                        <div className="truncate">{item.title}</div>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400 max-w-xs">
                        <div className="truncate text-[11px] leading-relaxed">
                          {truncateContent(item.content)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-zinc-400">
                        {item.created_by?.username || '--'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#A1A1AA] text-[10px] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock size={11} className="text-zinc-600" />
                          {formatDate(item.create_time)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#A1A1AA] text-[10px] whitespace-nowrap">
                        {formatDate(item.last_update_time)}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleVisibility(item)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] uppercase font-bold border cursor-pointer transition-all ${
                            item.visible
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/15'
                              : 'bg-zinc-800/20 text-zinc-500 border-zinc-700/30 hover:bg-zinc-800/30'
                          }`}
                        >
                          {item.visible ? (
                            <>
                              <Eye size={10} />
                              PUBLIC
                            </>
                          ) : (
                            <>
                              <EyeOff size={10} />
                              HIDDEN
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3.5 px-6 text-right select-none space-x-1.5">
                        <button
                          onClick={() => openEditDrawer(item)}
                          className="p-1.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all"
                          title="Edit Announcement"
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="p-1.5 bg-zinc-900 border border-zinc-850 hover:bg-rose-950/20 text-zinc-400 hover:text-rose-400 hover:border-rose-500/25 rounded-lg cursor-pointer transition-all"
                          title="Delete Announcement"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {announcements.length > 0 && (
            <div className="border-t border-[#1F1F23]/80 px-6 py-4 flex items-center justify-between bg-[#0C0C0E]/40 text-xs shrink-0 select-none">
              <span className="text-zinc-550 font-mono">
                Showing {offset + 1}-{Math.min(offset + announcements.length, total)} of {total} announcements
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
                  disabled={offset + announcements.length >= total || loading}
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

      {/* ─── Create / Edit Side Drawer ────────────────────────── */}
      <AnimatePresence>
        {editorOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-45 cursor-pointer"
              onClick={() => setEditorOpen(false)}
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-lg bg-[#09090B] border-l border-zinc-800 shadow-2xl z-50 flex flex-col select-text"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-[#0C0C0E]">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono font-black text-zinc-500 tracking-wider">
                    {editingItem ? 'Edit Broadcast' : 'New Broadcast'}
                  </span>
                  <h2 className="text-base font-extrabold text-white tracking-tight">
                    {editingItem ? 'Update Announcement' : 'Create Announcement'}
                  </h2>
                </div>
                <button
                  onClick={() => setEditorOpen(false)}
                  className="p-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg cursor-pointer transition-all"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Announcement headline…"
                    value={form.title}
                    onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Content</label>
                  <p className="text-[10px] text-zinc-600 mb-1">
                    Supports HTML formatting. Use &lt;b&gt;, &lt;i&gt;, &lt;a&gt;, &lt;ul&gt;, &lt;ol&gt; tags for rich content.
                  </p>
                  <textarea
                    rows={14}
                    required
                    placeholder="Write the announcement body here. HTML tags are supported…"
                    value={form.content}
                    onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-3 font-mono text-white outline-none focus:border-[#6366F1]/50 transition-all select-text text-[11px] leading-relaxed resize-none"
                  />
                </div>

                {/* Visibility Toggle */}
                <div className="pt-3 border-t border-[#1F1F23] select-none">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.visible}
                      onChange={(e) => setForm(prev => ({ ...prev, visible: e.target.checked }))}
                      className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                    />
                    <div>
                      <p className="font-bold text-white">Publish Immediately</p>
                      <p className="text-[10px] text-zinc-500">
                        When enabled, this announcement is visible on the platform.
                        {' '}When disabled, it acts as a draft.
                      </p>
                    </div>
                  </label>
                </div>

                {/* Content Preview */}
                {form.content && (
                  <div className="pt-3 border-t border-[#1F1F23]">
                    <label className="text-[10px] uppercase font-mono font-bold text-zinc-500 tracking-wider mb-2 block">
                      Live Preview
                    </label>
                    <div
                      className="bg-[#0F0F12] border border-[#1F1F23] rounded-xl p-4 text-[11px] text-zinc-300 leading-relaxed max-h-48 overflow-y-auto prose-invert"
                      dangerouslySetInnerHTML={{ __html: form.content }}
                    />
                  </div>
                )}

                {/* Submit */}
                <div className="pt-6 shrink-0">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-bold transition-all disabled:opacity-40 cursor-pointer shadow-md"
                  >
                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                    {editingItem ? 'Save Changes' : 'Publish Announcement'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ─── Delete Confirmation Modal ────────────────────────── */}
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
                  <h3 className="text-sm font-extrabold text-white">Delete Announcement?</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    This action is permanent. The announcement will be removed from all feeds immediately.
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
                    onClick={() => handleDelete(deleteConfirmId)}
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
