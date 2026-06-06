import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers, Plus, Pencil, Trash2, Search, Upload, X, Users,
  Trophy, UserPlus, UserMinus, RefreshCw, ChevronLeft, ChevronRight,
  Building2, Hash, ExternalLink
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminBatchManagement() {
  const [loading, setLoading] = useState(false);
  const [batches, setBatches] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrgId, setSelectedOrgId] = useState('');
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = 10;
  const [toast, setToast] = useState(null);

  // Dialog
  const [showDialog, setShowDialog] = useState(false);
  const [isCreate, setIsCreate] = useState(true);
  const [activeTab, setActiveTab] = useState('basic');
  const [currentBatch, setCurrentBatch] = useState({ name: '', slug: '', organization_id: '' });

  // Admin mgmt
  const [batchAdmins, setBatchAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [managerSearchKeyword, setManagerSearchKeyword] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userSuggestions, setUserSuggestions] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  // Onboarding
  const [showOnboardDialog, setShowOnboardDialog] = useState(false);
  const [selectedBatchId, setSelectedBatchId] = useState(null);
  const [selectedBatchName, setSelectedBatchName] = useState('');
  const [parsedStudents, setParsedStudents] = useState([]);
  const [onboarding, setOnboarding] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    fetchOrganizations();
    fetchBatches();
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [selectedOrgId, offset]);

  useEffect(() => {
    if (!keyword && offset === 0) fetchBatches();
    else if (!keyword) return;
    const timer = setTimeout(() => { setOffset(0); fetchBatches(); }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  const fetchOrganizations = async () => {
    try {
      const res = await api.getAdminOrganizationList(0, 100);
      setOrganizations(res?.results || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminBatchList(offset, limit, selectedOrgId || null, keyword);
      if (res) {
        setBatches(res.results || []);
        setTotal(res.total || 0);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  const openCreateDialog = () => {
    if (!selectedOrgId) {
      showToast('Please select an organization first', 'error');
      return;
    }
    setIsCreate(true);
    setActiveTab('basic');
    setCurrentBatch({ name: '', slug: '', organization_id: selectedOrgId });
    setShowDialog(true);
  };

  const openEditDialog = (batch) => {
    setIsCreate(false);
    setActiveTab('basic');
    setCurrentBatch({ ...batch });
    setBatchAdmins([]);
    setShowDialog(true);
    fetchBatchAdmins(batch.id);
  };

  const saveBatch = async () => {
    try {
      if (isCreate) {
        await api.createAdminBatch(currentBatch);
      } else {
        await api.editAdminBatch(currentBatch);
      }
      showToast('Success');
      setShowDialog(false);
      fetchBatches();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteBatch = async (id) => {
    try {
      await api.deleteAdminBatch(id);
      showToast('Deleted');
      fetchBatches();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const fetchBatchAdmins = async (batchId) => {
    setLoadingAdmins(true);
    try {
      const res = await api.getAdminBatchAdmins(batchId);
      setBatchAdmins(res || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingAdmins(false);
    }
  };

  const searchUsers = async (query) => {
    if (!query || query.length < 2) {
      setUserSuggestions([]);
      return;
    }
    setSearchingUsers(true);
    try {
      const res = await api.searchAdminBatchUsers(query);
      setUserSuggestions(res || []);
    } catch {
      setUserSuggestions([]);
    } finally {
      setSearchingUsers(false);
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setManagerSearchKeyword(user.username);
    setUserSuggestions([]);
  };

  const appointSelectedUser = async () => {
    if (!selectedUser) return;
    try {
      await api.appointAdminBatchAdmin({
        batch_id: currentBatch.id,
        user_id: selectedUser.id,
        role: 'Manager',
      });
      showToast('Appointed successfully');
      setSelectedUser(null);
      setManagerSearchKeyword('');
      fetchBatchAdmins(currentBatch.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeManager = async (id) => {
    try {
      await api.removeAdminBatchAdmin(id);
      showToast('Removed');
      fetchBatchAdmins(currentBatch.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openOnboardDialog = (batch) => {
    setSelectedBatchId(batch.id);
    setSelectedBatchName(batch.name);
    setParsedStudents([]);
    setShowOnboardDialog(true);
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      const lines = text.split('\n').filter((l) => l.trim());
      const rows = lines.map((l) => l.split(',').map((c) => c.trim())).filter((r) => r.length >= 3 && r[0]);
      setParsedStudents(rows);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const submitOnboarding = async () => {
    setOnboarding(true);
    try {
      const batch = batches.find((b) => b.id === selectedBatchId);
      if (!batch) { setOnboarding(false); return; }
      await api.bulkUserCreate({
        batch_slug: batch.slug,
        users: parsedStudents.map((row) => row.slice(0, 4)),
      });
      showToast('Onboarding Successful');
      setShowOnboardDialog(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setOnboarding(false);
    }
  };

  return (
    <AdminLayout activeTab="admin-batches">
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
        <div className="flex items-center gap-3">
          <Layers size={22} className="text-[#6366F1]" />
          <h1 className="text-lg font-extrabold text-white tracking-tight">Batch Management</h1>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-4 flex-wrap">
          <select
            value={selectedOrgId}
            onChange={(e) => { setSelectedOrgId(e.target.value); setOffset(0); }}
            className="px-4 py-2.5 rounded-xl bg-[#0F0F11] border border-[#1F1F23] text-xs text-white focus:outline-none focus:border-[#6366F1]/50 transition-colors appearance-none min-w-[200px]"
          >
            <option value="">All Organizations</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>{org.name}</option>
            ))}
          </select>
          <button
            onClick={openCreateDialog}
            disabled={!selectedOrgId}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#6366F1] text-white hover:bg-[#5354D4] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Plus size={14} />
            Create Batch
          </button>
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search batches..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0F0F11] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
            />
          </div>
          <button onClick={() => { setOffset(0); fetchBatches(); }} className="p-2.5 rounded-xl bg-[#0F0F11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
            <RefreshCw size={14} />
          </button>
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw size={20} className="animate-spin text-[#6366F1]" />
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1F1F23]">
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">ID</th>
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Batch Name</th>
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Slug</th>
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Organization</th>
                  <th className="text-right py-3 px-4 text-[#A1A1AA] font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {batches.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-20 text-[#A1A1AA] text-xs">No batches found</td>
                  </tr>
                ) : batches.map((batch) => (
                  <tr key={batch.id} className="border-b border-[#1F1F23]/50 hover:bg-[#151518] transition-colors">
                    <td className="py-3 px-4 text-[#A1A1AA]">{batch.id}</td>
                    <td className="py-3 px-4">
                      <span className="text-[#6366F1] font-bold cursor-pointer hover:underline">{batch.name}</span>
                    </td>
                    <td className="py-3 px-4 text-[#D4D4D8]">{batch.slug}</td>
                    <td className="py-3 px-4 text-[#D4D4D8]">{batch.organization_name}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEditDialog(batch)} className="p-1.5 rounded-lg hover:bg-[#6366F1]/10 text-[#A1A1AA] hover:text-[#6366F1] transition-all">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => openOnboardDialog(batch)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-[#A1A1AA] hover:text-emerald-400 transition-all">
                          <Upload size={14} />
                        </button>
                        <button onClick={() => deleteBatch(batch.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[#A1A1AA] hover:text-rose-400 transition-all">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setOffset(Math.max(0, offset - limit))}
              disabled={offset === 0}
              className="p-2 rounded-lg bg-[#0F0F11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setOffset(i * limit)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  currentPage === i + 1
                    ? 'bg-[#6366F1] text-white'
                    : 'bg-[#0F0F11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setOffset(Math.min((totalPages - 1) * limit, offset + limit))}
              disabled={offset + limit >= total}
              className="p-2 rounded-lg bg-[#0F0F11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-30 transition-all"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <AnimatePresence>
        {showDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl rounded-2xl border border-[#1F1F23] bg-[#0F0F11] shadow-2xl overflow-hidden"
            >
              {/* Dialog Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F1F23]">
                <h2 className="text-sm font-bold text-white">
                  {isCreate ? 'Create New Batch' : 'Edit Batch / Managers'}
                </h2>
                <button onClick={() => setShowDialog(false)} className="p-1 rounded-lg hover:bg-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                  <X size={16} />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 px-6 pt-4 pb-0 border-b border-[#1F1F23]">
                <button
                  onClick={() => setActiveTab('basic')}
                  className={`px-4 py-2 rounded-t-lg text-xs font-bold transition-all ${
                    activeTab === 'basic' ? 'bg-[#151518] text-white border border-[#1F1F23] border-b-transparent' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  Basic Info
                </button>
                {!isCreate && (
                  <button
                    onClick={() => setActiveTab('managers')}
                    className={`px-4 py-2 rounded-t-lg text-xs font-bold transition-all ${
                      activeTab === 'managers' ? 'bg-[#151518] text-white border border-[#1F1F23] border-b-transparent' : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    Batch Managers
                  </button>
                )}
              </div>

              {/* Dialog Body */}
              <div className="p-6">
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Batch Name <span className="text-rose-400">*</span></label>
                      <input
                        type="text"
                        value={currentBatch.name}
                        onChange={(e) => setCurrentBatch({ ...currentBatch, name: e.target.value })}
                        placeholder="e.g. CS 2026 - Section A"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Slug (optional)</label>
                      <input
                        type="text"
                        value={currentBatch.slug}
                        onChange={(e) => setCurrentBatch({ ...currentBatch, slug: e.target.value })}
                        placeholder="batch-identifier"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'managers' && (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={managerSearchKeyword}
                          onChange={(e) => {
                            setManagerSearchKeyword(e.target.value);
                            searchUsers(e.target.value);
                          }}
                          placeholder="Type username or email to search..."
                          className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                        />
                        {userSuggestions.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-1 rounded-xl bg-[#151518] border border-[#1F1F23] shadow-2xl z-10 overflow-hidden">
                            {userSuggestions.map((u) => (
                              <button
                                key={u.id}
                                onClick={() => handleUserSelect(u)}
                                className="w-full px-4 py-2.5 text-left text-xs text-white hover:bg-[#1F1F23] transition-colors flex items-center gap-2"
                              >
                                <Users size={12} className="text-[#A1A1AA]" />
                                <span className="font-bold">{u.username}</span>
                                <span className="text-[#A1A1AA]">{u.email}</span>
                                {u.real_name && <span className="text-[#A1A1AA]/60">({u.real_name})</span>}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={appointSelectedUser}
                        disabled={!selectedUser}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-600 transition-all disabled:opacity-30"
                      >
                        <UserPlus size={14} />
                        Appoint
                      </button>
                    </div>

                    <div className="rounded-xl border border-[#1F1F23] overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-[#1F1F23]">
                            <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Username</th>
                            <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Role</th>
                            <th className="text-right py-3 px-4 text-[#A1A1AA] font-semibold">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loadingAdmins ? (
                            <tr><td colSpan={3} className="text-center py-8"><RefreshCw size={14} className="animate-spin mx-auto text-[#6366F1]" /></td></tr>
                          ) : batchAdmins.length === 0 ? (
                            <tr><td colSpan={3} className="text-center py-8 text-[#A1A1AA]">No managers appointed</td></tr>
                          ) : batchAdmins.map((admin) => (
                            <tr key={admin.id} className="border-b border-[#1F1F23]/50">
                              <td className="py-3 px-4 text-white font-bold">{admin.user?.username}</td>
                              <td className="py-3 px-4 text-[#D4D4D8]">{admin.role}</td>
                              <td className="py-3 px-4 text-right">
                                <button onClick={() => removeManager(admin.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[#A1A1AA] hover:text-rose-400 transition-all">
                                  <UserMinus size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Dialog Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-[#1F1F23]">
                <button onClick={() => setShowDialog(false)} className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:text-white transition-all">
                  Cancel
                </button>
                <button onClick={saveBatch} className="px-6 py-2 rounded-xl text-xs font-bold bg-[#6366F1] text-white hover:bg-[#5354D4] transition-all">
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Onboarding Dialog */}
      <AnimatePresence>
        {showOnboardDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl rounded-2xl border border-[#1F1F23] bg-[#0F0F11] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F1F23]">
                <h2 className="text-sm font-bold text-white">Bulk Student Onboarding</h2>
                <button onClick={() => setShowOnboardDialog(false)} className="p-1 rounded-lg hover:bg-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="px-4 py-3 rounded-xl bg-sky-500/5 border border-sky-500/10 text-xs text-[#D4D4D8]">
                  <p>Upload a CSV file with the following columns: <span className="font-bold text-white">username, real_name, email, password</span></p>
                  <p className="mt-1">These students will be automatically enrolled in: <span className="font-bold text-[#6366F1]">{selectedBatchName}</span></p>
                </div>
                <label className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#6366F1] text-xs font-bold cursor-pointer hover:bg-[#6366F1]/20 transition-all w-fit">
                  <Upload size={14} />
                  Select CSV File
                  <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
                </label>
                {parsedStudents.length > 0 && (
                  <div className="rounded-xl border border-[#1F1F23] overflow-hidden max-h-60 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#1F1F23]">
                          <th className="text-left py-2 px-3 text-[#A1A1AA] font-semibold">Username</th>
                          <th className="text-left py-2 px-3 text-[#A1A1AA] font-semibold">Real Name</th>
                          <th className="text-left py-2 px-3 text-[#A1A1AA] font-semibold">Email</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedStudents.map((row, idx) => (
                          <tr key={idx} className="border-b border-[#1F1F23]/50">
                            <td className="py-2 px-3 text-white">{row[0]}</td>
                            <td className="py-2 px-3 text-[#D4D4D8]">{row[1]}</td>
                            <td className="py-2 px-3 text-[#D4D4D8]">{row[2]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between px-6 py-4 border-t border-[#1F1F23]">
                <button onClick={() => setShowOnboardDialog(false)} className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:text-white transition-all">
                  Cancel
                </button>
                <button
                  onClick={submitOnboarding}
                  disabled={!parsedStudents.length || onboarding}
                  className="flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-600 transition-all disabled:opacity-30"
                >
                  {onboarding ? 'Enrolling...' : 'Confirm and Enroll'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
