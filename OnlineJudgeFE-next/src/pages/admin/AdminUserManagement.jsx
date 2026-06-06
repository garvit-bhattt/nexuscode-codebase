import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Search, Filter, PlusCircle, Trash2, Edit2, 
  X, Check, RefreshCw, Key, ChevronLeft, ChevronRight,
  Upload, FileSpreadsheet, Shield, UserPlus, AlertCircle
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination & Filters
  const [offset, setOffset] = useState(0);
  const [limit] = useState(15);
  const [total, setTotal] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedUsers, setSelectedUsers] = useState(new Set());

  // Modal / Drawer States
  const [editDrawerOpen, setEditDrawerOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Form States
  const [editForm, setEditForm] = useState({
    username: '',
    email: '',
    real_name: '',
    admin_type: 'Regular User',
    is_disabled: false,
    password: '',
    open_api: false,
    two_factor_auth: false
  });

  const [generateForm, setGenerateForm] = useState({
    prefix: 'student',
    suffix: '',
    number_from: 1,
    number_to: 10,
    password_length: 8
  });

  const [importText, setImportText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        sort_order: sortOrder,
        user_category: categoryFilter
      };
      if (searchKeyword) params.keyword = searchKeyword;

      const data = await api.getAdminUserList(offset, limit, params);
      if (data && data.results) {
        setUsers(data.results);
        setTotal(data.total || data.results.length);
      } else {
        setUsers([]);
        setTotal(0);
      }
    } catch (err) {
      console.error('Failed to load user directories:', err);
      setError(err.message || 'Failed to sync with auth cluster.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [offset, categoryFilter, sortOrder]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setOffset(0);
    fetchUsers();
  };

  const handleResetFilters = () => {
    setSearchKeyword('');
    setCategoryFilter('all');
    setSortOrder('desc');
    setOffset(0);
  };

  // Delete individual user
  const handleDeleteUser = async (id, username) => {
    if (!window.confirm(`Are you sure you want to deregister user "${username}"?`)) return;
    try {
      await api.deleteAdminUser(id);
      showToast(`User ${username} deleted successfully`);
      fetchUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
      showToast(err.message || 'De-registration failed', 'error');
    }
  };

  // Bulk Delete selected users
  const handleBulkDelete = async () => {
    if (selectedUsers.size === 0) return;
    if (!window.confirm(`Delete ${selectedUsers.size} selected users from database?`)) return;
    try {
      const ids = Array.from(selectedUsers).join(',');
      await api.deleteAdminUser(ids);
      showToast(`Successfully deleted ${selectedUsers.size} users`);
      setSelectedUsers(new Set());
      fetchUsers();
    } catch (err) {
      console.error('Failed to bulk delete users:', err);
      showToast(err.message || 'Bulk deletion failed', 'error');
    }
  };

  // Open Edit Drawer
  const handleOpenEdit = (userItem) => {
    setSelectedUser(userItem);
    setEditForm({
      username: userItem.username || '',
      email: userItem.email || '',
      real_name: userItem.real_name || '',
      admin_type: userItem.admin_type || 'Regular User',
      is_disabled: userItem.is_disabled || false,
      password: '',
      open_api: userItem.open_api || false,
      two_factor_auth: userItem.two_factor_auth || false
    });
    setEditDrawerOpen(true);
  };

  // Submit User Edits
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        id: selectedUser.id,
        username: editForm.username,
        email: editForm.email,
        real_name: editForm.real_name,
        admin_type: editForm.admin_type,
        is_disabled: editForm.is_disabled,
        password: editForm.password || null,
        open_api: editForm.open_api,
        two_factor_auth: editForm.two_factor_auth
      };

      await api.editAdminUser(payload);
      showToast('User profiles synchronized');
      setEditDrawerOpen(false);
      fetchUsers();
    } catch (err) {
      console.error('Failed to update user profiles:', err);
      showToast(err.message || 'Profile edit rejected', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit random generation
  const handleGenerateSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await api.generateAdminUsers(generateForm);
      showToast('Users generated successfully');
      setGenerateModalOpen(false);
      fetchUsers();
      // Prompt download of credentials
      if (res && res.file_id) {
        window.open(`/api/admin/generate_user?file_id=${res.file_id}`, '_blank');
      }
    } catch (err) {
      console.error('Failed to generate credentials:', err);
      showToast(err.message || 'Generation aborted', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit CSV/TXT import
  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!importText.trim()) return;
    setActionLoading(true);
    try {
      // Parse format: username, password, email, real_name (one per line)
      const lines = importText.split('\n');
      const usersToImport = [];
      for (let line of lines) {
        if (!line.trim()) continue;
        const parts = line.split(',').map(p => p.trim());
        if (parts.length < 3) {
          throw new Error('Format must contain at least username, password, and email.');
        }
        // [username, password, email, real_name]
        usersToImport.push([parts[0], parts[1], parts[2], parts[3] || parts[0]]);
      }

      await api.importAdminUsers(usersToImport);
      showToast(`Successfully imported ${usersToImport.length} accounts`);
      setImportModalOpen(false);
      setImportText('');
      fetchUsers();
    } catch (err) {
      console.error('User import failed:', err);
      showToast(err.message || 'CSV Import rejected', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setUsers(prev => {
        setSelectedUsers(new Set(prev.map(u => u.id)));
        return prev;
      });
    } else {
      setSelectedUsers(new Set());
    }
  };

  const handleSelectUser = (id) => {
    setSelectedUsers(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <AdminLayout activeTab="admin-users">
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none flex-1 flex flex-col min-h-0 relative">
        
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

        {/* Header Block */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Shield size={14} className="text-[#6366F1]" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Authority management</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              User Directories
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setImportModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-[#111114] border border-[#1F1F23] hover:border-[#6366F1]/20 hover:bg-[#151518] text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              <Upload size={13} />
              CSV Import
            </button>
            <button
              onClick={() => setGenerateModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-[#6366F1] to-[#4F46E5] hover:shadow-lg hover:shadow-indigo-500/10 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              <UserPlus size={13} />
              Generate Users
            </button>
          </div>
        </div>

        {/* Filters Form Panel */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-[#09090B]/60 border border-[#1F1F23]/80 rounded-2xl p-4 backdrop-blur-sm shadow-xl shrink-0">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Keyword Search</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search username, real name, email..." 
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full text-xs bg-[#0F0F12] border border-[#1F1F23]/80 focus:border-[#6366F1]/50 rounded-xl py-2.5 pl-8 pr-3 text-white placeholder-zinc-600 outline-none transition-all"
              />
              <Search size={13} className="absolute left-3 top-[13px] text-zinc-650" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Category Filter</label>
            <div className="relative">
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full text-xs bg-[#0F0F12] border border-[#1F1F23]/80 focus:border-[#6366F1]/50 rounded-xl py-2.5 px-3 text-white outline-none transition-all cursor-pointer appearance-none"
              >
                <option value="all">All Category</option>
                <option value="real">Real Humans Only</option>
                <option value="noid">Noid Swarms Only</option>
              </select>
              <Filter size={13} className="absolute right-3 top-[14px] text-zinc-500 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">Sorting</label>
            <div className="relative">
              <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full text-xs bg-[#0F0F12] border border-[#1F1F23]/80 focus:border-[#6366F1]/50 rounded-xl py-2.5 px-3 text-white outline-none transition-all cursor-pointer appearance-none"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
              <Filter size={13} className="absolute right-3 top-[14px] text-zinc-500 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button 
              type="submit"
              className="flex-1 text-xs font-bold text-white bg-gradient-to-tr from-[#6366F1] to-[#4F46E5] hover:shadow-lg hover:shadow-indigo-500/15 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <Search size={13} />
              Filter Query
            </button>
            <button 
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold text-zinc-400 bg-zinc-900 border border-[#1F1F23]/85 hover:bg-zinc-850 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Results Grid Table */}
        <div className="bg-[#09090B]/40 border border-[#1F1F23] rounded-2xl overflow-hidden shadow-2xl flex-grow min-h-0 flex flex-col relative">
          
          {selectedUsers.size > 0 && (
            <div className="absolute top-0 inset-x-0 h-12 bg-rose-950/15 border-b border-rose-500/25 px-6 flex items-center justify-between z-20 backdrop-blur-md">
              <span className="text-xs font-semibold text-rose-400 font-mono">
                {selectedUsers.size} users selected for bulk actions
              </span>
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-1 text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg hover:bg-rose-500/20 transition-all cursor-pointer"
              >
                <Trash2 size={12} />
                Bulk Deregister
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 text-zinc-500">
              <RefreshCw size={24} className="animate-spin text-[#6366F1]" />
              <span className="text-xs font-mono">Querying directory logs...</span>
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-20 text-zinc-500 text-center max-w-md mx-auto">
              <AlertCircle size={32} className="text-rose-500" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Directory Sync Failed</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{error}</p>
              </div>
              <button 
                onClick={fetchUsers}
                className="text-xs font-bold text-[#6366F1] bg-[#6366F1]/10 border border-[#6366F1]/20 px-4 py-2 rounded-xl cursor-pointer"
              >
                Retry Query
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-20 text-zinc-500">
              <Users size={24} className="text-zinc-750" />
              <p className="text-xs">No matching credentials found in directory.</p>
            </div>
          ) : (
            <div className="overflow-x-auto flex-1 overflow-y-auto">
              <table className="w-full border-collapse text-left select-text">
                <thead>
                  <tr className="border-b border-[#1F1F23]/80 bg-[#0C0C0E]/40 text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-500">
                    <th className="py-3.5 px-6 w-12 text-center select-none">
                      <input 
                        type="checkbox"
                        checked={users.length > 0 && selectedUsers.size === users.length}
                        onChange={handleSelectAll}
                        className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                      />
                    </th>
                    <th className="py-3.5 px-4">Username</th>
                    <th className="py-3.5 px-4">Real Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Admin Role</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Joined Date</th>
                    <th className="py-3.5 px-6 text-right select-none">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1F1F23]/50 text-xs">
                  {users.map((item) => {
                    const isChecked = selectedUsers.has(item.id);
                    return (
                      <tr 
                        key={item.id} 
                        className={`hover:bg-zinc-900/10 transition-colors ${isChecked ? 'bg-[#6366F1]/5' : ''}`}
                      >
                        <td className="py-3.5 px-6 text-center select-none">
                          <input 
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleSelectUser(item.id)}
                            className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                          />
                        </td>
                        <td className="py-3.5 px-4 font-bold text-white font-mono">
                          {item.username}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-zinc-300">
                          {item.real_name || '--'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-zinc-400">
                          {item.email}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                            item.admin_type === 'Super Admin'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                              : item.admin_type === 'Admin'
                              ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                              : 'bg-zinc-800/10 text-zinc-400 border-zinc-800/20'
                          }`}>
                            {item.admin_type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 text-[9px] font-bold ${
                            item.is_disabled
                              ? 'text-rose-500'
                              : 'text-emerald-400'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${item.is_disabled ? 'bg-rose-500' : 'bg-emerald-400 animate-pulse'}`} />
                            {item.is_disabled ? 'DISABLED' : 'ACTIVE'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[#A1A1AA] text-[10px]">
                          {new Date(item.create_time).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-6 text-right select-none space-x-1.5">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all"
                            title="Edit User"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(item.id, item.username)}
                            className="p-1.5 bg-zinc-900 border border-zinc-850 hover:bg-rose-950/20 text-zinc-400 hover:text-rose-400 hover:border-rose-500/25 rounded-lg cursor-pointer transition-all"
                            title="Deregister User"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Footer / Pagination */}
          {users.length > 0 && (
            <div className="border-t border-[#1F1F23]/80 px-6 py-4 flex items-center justify-between bg-[#0C0C0E]/40 text-xs shrink-0 select-none">
              <span className="text-zinc-550 font-mono">
                Showing {offset + 1}-{Math.min(offset + users.length, total)} of {total} accounts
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
                  disabled={offset + users.length >= total || loading}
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

      {/* Edit Profiles Side Drawer */}
      <AnimatePresence>
        {editDrawerOpen && selectedUser && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-45 cursor-pointer" 
              onClick={() => setEditDrawerOpen(false)}
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-[#09090B] border-l border-zinc-800 shadow-2xl z-50 flex flex-col select-text"
            >
              {/* Header */}
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between shrink-0 bg-[#0C0C0E]">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono font-black text-zinc-500 tracking-wider">Synchronization Pane</span>
                  <h2 className="text-base font-extrabold text-white tracking-tight">
                    Edit Account Profile
                  </h2>
                </div>
                <button
                  onClick={() => setEditDrawerOpen(false)}
                  className="p-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg cursor-pointer transition-all"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Username</label>
                  <input 
                    type="text" 
                    required
                    value={editForm.username}
                    onChange={(e) => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Real Name</label>
                  <input 
                    type="text" 
                    value={editForm.real_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, real_name: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Credentials Reset (Password)</label>
                  <input 
                    type="password" 
                    placeholder="Leave blank to preserve password"
                    value={editForm.password}
                    onChange={(e) => setEditForm(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">Authority Role Type</label>
                  <select 
                    value={editForm.admin_type}
                    onChange={(e) => setEditForm(prev => ({ ...prev, admin_type: e.target.value }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2.5 text-white outline-none focus:border-[#6366F1]/50 transition-all cursor-pointer"
                  >
                    <option value="Regular User">Regular User</option>
                    <option value="Admin">Admin</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>

                {/* Checklist options */}
                <div className="space-y-3 pt-3 border-t border-[#1F1F23] select-none">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={editForm.is_disabled}
                      onChange={(e) => setEditForm(prev => ({ ...prev, is_disabled: e.target.checked }))}
                      className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                    />
                    <div>
                      <p className="font-bold text-white">Disable Account Connection</p>
                      <p className="text-[10px] text-zinc-500">Locks connection authorization token</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={editForm.open_api}
                      onChange={(e) => setEditForm(prev => ({ ...prev, open_api: e.target.checked }))}
                      className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                    />
                    <div>
                      <p className="font-bold text-white">Enable Open Telemetry APIs</p>
                      <p className="text-[10px] text-zinc-500">Allocates API credentials/appkey</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input 
                      type="checkbox"
                      checked={editForm.two_factor_auth}
                      onChange={(e) => setEditForm(prev => ({ ...prev, two_factor_auth: e.target.checked }))}
                      className="cursor-pointer rounded border-[#1F1F23] text-[#6366F1]"
                    />
                    <div>
                      <p className="font-bold text-white">Force Two-Factor MFA Authentication</p>
                      <p className="text-[10px] text-zinc-500">Prompts MFA setup on next verification</p>
                    </div>
                  </label>
                </div>

                {/* Submit button */}
                <div className="pt-6 shrink-0">
                  <button 
                    type="submit"
                    disabled={actionLoading}
                    className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white font-bold transition-all disabled:opacity-40 cursor-pointer shadow-md"
                  >
                    {actionLoading && <RefreshCw size={13} className="animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Generate Users Modal */}
      <AnimatePresence>
        {generateModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl p-6 relative"
            >
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-[#6366F1] mb-4 flex items-center gap-2">
                <Key size={16} />
                Bulk Account Generator
              </h3>
              
              <form onSubmit={handleGenerateSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-zinc-500">Username Prefix</label>
                    <input 
                      type="text" 
                      value={generateForm.prefix}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, prefix: e.target.value }))}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2 font-mono text-white outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-zinc-500">Username Suffix</label>
                    <input 
                      type="text" 
                      value={generateForm.suffix}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, suffix: e.target.value }))}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2 font-mono text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-zinc-500">Sequence From</label>
                    <input 
                      type="number" 
                      required
                      value={generateForm.number_from}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, number_from: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2 text-white outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-zinc-500">Sequence To</label>
                    <input 
                      type="number" 
                      required
                      value={generateForm.number_to}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, number_to: parseInt(e.target.value) || 0 }))}
                      className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2 text-white outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-zinc-500">Password Character Length</label>
                  <input 
                    type="number" 
                    required
                    value={generateForm.password_length}
                    onChange={(e) => setGenerateForm(prev => ({ ...prev, password_length: parseInt(e.target.value) || 8 }))}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-2 text-white outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-[#1F1F23] select-none">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => setGenerateModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
                  >
                    {actionLoading && <RefreshCw size={12} className="animate-spin" />}
                    Generate & Download
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CSV / Txt User Import Modal */}
      <AnimatePresence>
        {importModalOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 select-none">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl p-6 relative"
            >
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-indigo-400 mb-2 flex items-center gap-2">
                <FileSpreadsheet size={16} />
                Bulk Import CSV Parser
              </h3>
              
              <form onSubmit={handleImportSubmit} className="space-y-4 text-xs">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-zinc-400">CSV Raw Payload</label>
                  <p className="text-[10px] text-zinc-500 mb-1">
                    Input format: <code className="text-indigo-400 font-mono">username, password, email, real_name</code> (one row per line).
                  </p>
                  <textarea 
                    rows={8}
                    required
                    placeholder="student1, pass123, s1@example.com, Student One&#10;student2, pass456, s2@example.com, Student Two"
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    className="w-full bg-[#0F0F12] border border-[#1F1F23] rounded-lg p-3 font-mono text-white outline-none focus:border-[#6366F1]/50 transition-all select-text"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2 select-none">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => setImportModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
                  >
                    {actionLoading && <RefreshCw size={12} className="animate-spin" />}
                    Parse & Import
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .bg-grid {
          background-image:
            linear-gradient(rgba(99, 102, 241, 0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.02) 1px, transparent 1px);
          background-size: 32px 32px;
        }
        .bg-noise {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 250 250' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        }
      `}</style>
    </AdminLayout>
  );
}
