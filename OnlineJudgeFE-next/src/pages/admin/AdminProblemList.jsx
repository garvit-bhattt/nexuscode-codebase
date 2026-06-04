import React, { useState, useEffect } from 'react';
import { Database, Search, PlusCircle, Edit2, Trash2, Download, Eye, EyeOff, ChevronLeft, ChevronRight, FileCode } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminProblemList() {
  const [loading, setLoading] = useState(true);
  const [problems, setProblems] = useState([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [problemToDelete, setProblemToDelete] = useState(null);

  const fetchProblems = async (page = 1) => {
    setLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      const resp = await api.getAdminProblems(offset, pageSize, { keyword: searchQuery });
      // The backend returns results in resp.results and total in resp.total
      setProblems(resp.results || []);
      setTotal(resp.total || 0);
      setCurrentPage(page);
    } catch (err) {
      console.error('Failed to retrieve problems:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems(1);
  }, [searchQuery]);

  const handleToggleVisibility = async (problem) => {
    try {
      const updatedProblem = { ...problem, visible: !problem.visible };
      await api.updateAdminProblem(updatedProblem);
      // Update local state
      setProblems(prev => prev.map(p => p.id === problem.id ? { ...p, visible: !p.visible } : p));
    } catch (err) {
      console.error('Failed to toggle visibility:', err);
      alert('Error updating problem visibility: ' + err.message);
    }
  };

  const handleDeleteClick = (problem) => {
    setProblemToDelete(problem);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!problemToDelete) return;
    try {
      await api.deleteAdminProblem(problemToDelete.id);
      setDeleteModalOpen(false);
      setProblemToDelete(null);
      // Reload current page
      fetchProblems(currentPage);
    } catch (err) {
      console.error('Failed to delete problem:', err);
      alert('Error deleting problem: ' + err.message);
    }
  };

  const getDifficultyBadge = (difficulty) => {
    const d = difficulty?.toLowerCase();
    if (d === 'low' || d === 'easy') {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    }
    if (d === 'mid' || d === 'medium') {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
    return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  };

  const getProblemTypeColor = (type) => {
    const t = type?.toUpperCase();
    if (t === 'DSA') return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    if (t === 'SQL') return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
    if (t === 'OS') return 'text-teal-400 bg-teal-500/10 border-teal-500/20';
    if (t === 'CN') return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
    return 'text-pink-400 bg-pink-500/10 border-pink-500/20'; // Viva or other
  };

  const handleNavigate = (path) => {
    window.history.pushState(null, '', path);
  };

  const totalPages = Math.ceil(total / pageSize) || 1;

  return (
    <AdminLayout activeTab="admin-problems">
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none flex-1 flex flex-col min-h-0">
        
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Database size={14} className="text-indigo-400" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Challenges Database</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Problems Management
            </h1>
          </div>

          <button
            onClick={() => handleNavigate('/admin/problem/create')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-all text-xs font-bold shadow-md shadow-indigo-600/10 shrink-0 self-start sm:self-center"
          >
            <PlusCircle size={15} />
            Create Challenge
          </button>
        </div>

        {/* Filter and Search */}
        <div className="bg-[#0A0A0C]/90 border border-[#1F1F23] rounded-xl p-4 flex items-center gap-3 shrink-0">
          <Search size={16} className="text-[#A1A1AA] shrink-0" />
          <input
            type="text"
            placeholder="Search problems by title, tag, or Display ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-0 outline-none text-xs text-white placeholder-[#52525B] w-full"
          />
        </div>

        {/* Data Table Container */}
        <div className="flex-1 bg-[#0A0A0C]/90 border border-[#1F1F23] rounded-2xl overflow-hidden flex flex-col min-h-0 shadow-lg relative">
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#0D0D11] border-b border-[#1F1F23] text-[#A1A1AA] font-bold select-none h-11">
                  <th className="px-6 font-extrabold tracking-wider">Display ID</th>
                  <th className="px-6 font-extrabold tracking-wider">Title</th>
                  <th className="px-6 font-extrabold tracking-wider">Type</th>
                  <th className="px-6 font-extrabold tracking-wider">Difficulty</th>
                  <th className="px-6 font-extrabold tracking-wider">Visibility</th>
                  <th className="px-6 font-extrabold tracking-wider text-right pr-8">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F23]/60">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-20">
                      <div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">Retrieving Challenges...</span>
                    </td>
                  </tr>
                ) : problems.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-20 text-[#A1A1AA]">
                      No problems found matching filters
                    </td>
                  </tr>
                ) : (
                  problems.map((prob) => (
                    <tr key={prob.id} className="hover:bg-[#15151A]/40 transition-colors h-14 group">
                      <td className="px-6 font-mono font-bold text-[#A1A1AA]">{prob._id}</td>
                      <td className="px-6 font-extrabold text-white group-hover:text-indigo-400 transition-colors">
                        {prob.title}
                      </td>
                      <td className="px-6">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${getProblemTypeColor(prob.problem_type)}`}>
                          {prob.problem_type || 'DSA'}
                        </span>
                      </td>
                      <td className="px-6">
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${getDifficultyBadge(prob.difficulty)}`}>
                          {prob.difficulty}
                        </span>
                      </td>
                      <td className="px-6">
                        <button
                          onClick={() => handleToggleVisibility(prob)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-extrabold border transition-all ${
                            prob.visible
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                              : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20 hover:bg-zinc-500/20'
                          }`}
                        >
                          {prob.visible ? (
                            <>
                              <Eye size={12} />
                              Visible
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} />
                              Hidden
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 text-right pr-8">
                        <div className="inline-flex items-center gap-1">
                          <button
                            title="Edit problem settings"
                            onClick={() => handleNavigate(`/admin/problem/edit/${prob.id}`)}
                            className="p-2 rounded-lg bg-[#111114] border border-[#1F1F23] hover:border-indigo-500/40 text-[#A1A1AA] hover:text-white transition-all"
                          >
                            <Edit2 size={13} />
                          </button>
                          
                          {/* Only show testcase download for Classic Problems (DSA/SQL) */}
                          {['DSA', 'SQL'].includes(prob.problem_type) && (
                            <a
                              title="Download test cases zip file"
                              href={`/api/admin/test_case?problem_id=${prob.id}`}
                              className="p-2 rounded-lg bg-[#111114] border border-[#1F1F23] hover:border-emerald-500/40 text-[#A1A1AA] hover:text-white transition-all flex items-center justify-center"
                            >
                              <Download size={13} />
                            </a>
                          )}

                          <button
                            title="Delete problem"
                            onClick={() => handleDeleteClick(prob)}
                            className="p-2 rounded-lg bg-[#111114] border border-[#1F1F23] hover:border-rose-500/40 text-[#A1A1AA] hover:text-rose-400 transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Pagination */}
          <div className="px-6 py-3.5 border-t border-[#1F1F23] bg-[#0D0D11] flex items-center justify-between shrink-0">
            <span className="text-[10px] text-[#A1A1AA] font-bold">
              Showing {problems.length} of {total} challenges
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1 || loading}
                onClick={() => fetchProblems(currentPage - 1)}
                className="p-1.5 rounded-lg border border-[#1F1F23] hover:bg-[#151518] text-[#A1A1AA] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="text-[10px] font-bold text-white px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages || loading}
                onClick={() => fetchProblems(currentPage + 1)}
                className="p-1.5 rounded-lg border border-[#1F1F23] hover:bg-[#151518] text-[#A1A1AA] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {deleteModalOpen && problemToDelete && (
          <div className="fixed inset-0 bg-[#000000]/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="w-full max-w-md bg-[#0D0D11] border border-[#1F1F23] rounded-2xl shadow-2xl p-6 relative">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-rose-500 mb-2">Delete Problem</h3>
              <p className="text-xs text-white leading-relaxed mb-1.5">
                Are you absolutely sure you want to delete <strong className="text-indigo-400">"{problemToDelete.title}"</strong>?
              </p>
              <p className="text-[10px] text-[#A1A1AA] font-bold leading-relaxed mb-6">
                Warning: This action will permanently delete all metadata, test cases, and student submissions associated with this problem record. This operation is non-reversible.
              </p>
              
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setProblemToDelete(null);
                  }}
                  className="px-4 py-2 rounded-lg border border-[#1F1F23] hover:bg-[#151518] text-xs font-bold text-white transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-all"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminLayout>
  );
}
