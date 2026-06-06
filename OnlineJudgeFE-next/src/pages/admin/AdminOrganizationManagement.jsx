import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Plus, Pencil, Trash2, Search, RefreshCw,
  ChevronLeft, ChevronRight, X, Users, UserPlus, UserMinus
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminOrganizationManagement() {
  const [loading, setLoading] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const limit = 10;
  const [toast, setToast] = useState(null);

  // Dialog
  const [showDialog, setShowDialog] = useState(false);
  const [isCreate, setIsCreate] = useState(true);
  const [activeTab, setActiveTab] = useState('basic');
  const [currentOrg, setCurrentOrg] = useState({ name: '', slug: '', description: '', logo: '' });

  // Admin mgmt
  const [orgAdmins, setOrgAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [adminSearchKeyword, setAdminSearchKeyword] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userSuggestions, setUserSuggestions] = useState([]);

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
  }, [offset]);

  useEffect(() => {
    const timer = setTimeout(() => { setOffset(0); fetchOrganizations(); }, 300);
    return () => clearTimeout(timer);
  }, [keyword]);

  const fetchOrganizations = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminOrganizationList(offset, limit, keyword);
      if (res) {
        setOrganizations(res.results || []);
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
    setIsCreate(true);
    setActiveTab('basic');
    setCurrentOrg({ name: '', slug: '', description: '', logo: '' });
    setShowDialog(true);
  };

  const openEditDialog = (org) => {
    setIsCreate(false);
    setActiveTab('basic');
    setCurrentOrg({ ...org });
    setOrgAdmins([]);
    setSelectedUser(null);
    setAdminSearchKeyword('');
    setShowDialog(true);
    loadOrgAdmins(org.id);
  };

  const saveOrg = async () => {
    try {
      if (isCreate) {
        await api.createAdminOrganization(currentOrg);
      } else {
        await api.editAdminOrganization(currentOrg);
      }
      showToast('Success');
      setShowDialog(false);
      fetchOrganizations();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteOrg = async (id) => {
    try {
      await api.deleteAdminOrganization(id);
      showToast('Deleted');
      fetchOrganizations();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const loadOrgAdmins = async (orgId) => {
    setLoadingAdmins(true);
    try {
      const res = await api.getAdminOrganizationAdmins(orgId);
      setOrgAdmins(res || []);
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
    try {
      const res = await api.searchAdminUsers(query);
      setUserSuggestions(res || []);
    } catch {
      setUserSuggestions([]);
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setAdminSearchKeyword(user.username);
    setUserSuggestions([]);
  };

  const appointSelectedUser = async () => {
    if (!selectedUser) return;
    try {
      await api.appointAdminOrgAdmin({
        organization_id: currentOrg.id,
        user_id: selectedUser.id,
      });
      showToast('Appointed successfully');
      setAdminSearchKeyword('');
      setSelectedUser(null);
      loadOrgAdmins(currentOrg.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const removeAdmin = async (id) => {
    try {
      await api.removeAdminOrgAdmin(id);
      showToast('Removed');
      loadOrgAdmins(currentOrg.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <AdminLayout activeTab="admin-organizations">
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
          <Building2 size={22} className="text-[#6366F1]" />
          <h1 className="text-lg font-extrabold text-white tracking-tight">Organization Management</h1>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-4">
          <button
            onClick={openCreateDialog}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#6366F1] text-white hover:bg-[#5354D4] transition-all"
          >
            <Plus size={14} />
            Create Organization
          </button>
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search organizations..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0F0F11] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
            />
          </div>
          <button onClick={() => { setOffset(0); fetchOrganizations(); }} className="p-2.5 rounded-xl bg-[#0F0F11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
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
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Name</th>
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Slug</th>
                  <th className="text-left py-3 px-4 text-[#A1A1AA] font-semibold">Created At</th>
                  <th className="text-right py-3 px-4 text-[#A1A1AA] font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {organizations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-20 text-[#A1A1AA] text-xs">No organizations found</td>
                  </tr>
                ) : organizations.map((org) => (
                  <tr key={org.id} className="border-b border-[#1F1F23]/50 hover:bg-[#151518] transition-colors">
                    <td className="py-3 px-4 text-[#A1A1AA]">{org.id}</td>
                    <td className="py-3 px-4 text-white font-bold">{org.name}</td>
                    <td className="py-3 px-4 text-[#D4D4D8]">{org.slug}</td>
                    <td className="py-3 px-4 text-[#A1A1AA]">
                      {org.create_time ? new Date(org.create_time).toLocaleDateString() : '-'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEditDialog(org)} className="p-1.5 rounded-lg hover:bg-[#6366F1]/10 text-[#A1A1AA] hover:text-[#6366F1] transition-all">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => deleteOrg(org.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[#A1A1AA] hover:text-rose-400 transition-all">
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
              className="w-full max-w-xl rounded-2xl border border-[#1F1F23] bg-[#0F0F11] shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#1F1F23]">
                <h2 className="text-sm font-bold text-white">
                  {isCreate ? 'Create New Organization' : 'Edit Organization'}
                </h2>
                <button onClick={() => setShowDialog(false)} className="p-1 rounded-lg hover:bg-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                  <X size={16} />
                </button>
              </div>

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
                    onClick={() => setActiveTab('admins')}
                    className={`px-4 py-2 rounded-t-lg text-xs font-bold transition-all ${
                      activeTab === 'admins' ? 'bg-[#151518] text-white border border-[#1F1F23] border-b-transparent' : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    Organization Admins
                  </button>
                )}
              </div>

              <div className="p-6">
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Organization Name <span className="text-rose-400">*</span></label>
                      <input
                        type="text"
                        value={currentOrg.name}
                        onChange={(e) => setCurrentOrg({ ...currentOrg, name: e.target.value })}
                        placeholder="e.g. Nexus University"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Slug <span className="text-rose-400">*</span></label>
                      <input
                        type="text"
                        value={currentOrg.slug}
                        onChange={(e) => setCurrentOrg({ ...currentOrg, slug: e.target.value })}
                        placeholder="unique-identifier"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Description</label>
                      <textarea
                        value={currentOrg.description}
                        onChange={(e) => setCurrentOrg({ ...currentOrg, description: e.target.value })}
                        rows={3}
                        placeholder="Optional description..."
                        className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors resize-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Logo URL</label>
                      <input
                        type="text"
                        value={currentOrg.logo}
                        onChange={(e) => setCurrentOrg({ ...currentOrg, logo: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-4 py-2.5 rounded-xl bg-[#151518] border border-[#1F1F23] text-xs text-white placeholder-[#A1A1AA] focus:outline-none focus:border-[#6366F1]/50 transition-colors"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'admins' && (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={adminSearchKeyword}
                          onChange={(e) => {
                            setAdminSearchKeyword(e.target.value);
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
                          ) : orgAdmins.length === 0 ? (
                            <tr><td colSpan={3} className="text-center py-8 text-[#A1A1AA]">No admins appointed</td></tr>
                          ) : orgAdmins.map((admin) => (
                            <tr key={admin.id} className="border-b border-[#1F1F23]/50">
                              <td className="py-3 px-4 text-white font-bold">{admin.user?.username}</td>
                              <td className="py-3 px-4 text-[#D4D4D8]">{admin.role}</td>
                              <td className="py-3 px-4 text-right">
                                <button onClick={() => removeAdmin(admin.id)} className="p-1.5 rounded-lg hover:bg-rose-500/10 text-[#A1A1AA] hover:text-rose-400 transition-all">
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

              <div className="flex items-center justify-between px-6 py-4 border-t border-[#1F1F23]">
                <button onClick={() => setShowDialog(false)} className="px-4 py-2 rounded-xl text-xs font-bold text-[#A1A1AA] hover:text-white transition-all">
                  Cancel
                </button>
                <button onClick={saveOrg} className="px-6 py-2 rounded-xl text-xs font-bold bg-[#6366F1] text-white hover:bg-[#5354D4] transition-all">
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
