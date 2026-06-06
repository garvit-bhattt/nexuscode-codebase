import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ListOrdered, ArrowLeft, RefreshCw, Plus, Edit, Trash2,
  Globe, Download, Search, X, Check
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';

export default function AdminContestProblems({ contestId }) {
  const [problems, setProblems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [contest, setContest] = useState(null);
  const [toast, setToast] = useState(null);
  const [addDialog, setAddDialog] = useState(false);
  const [addKeyword, setAddKeyword] = useState('');
  const [publicProblems, setPublicProblems] = useState([]);
  const [publicTotal, setPublicTotal] = useState(0);
  const [publicPage, setPublicPage] = useState(1);
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [inlineEditDialog, setInlineEditDialog] = useState(false);
  const [currentRow, setCurrentRow] = useState(null);
  const pageSize = 10;

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchProblems = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const res = await api.getAdminContestProblemList({
        limit: pageSize,
        offset: (p - 1) * pageSize,
        keyword,
        contest_id: contestId,
      });
      setProblems((res.results || []).map(r => ({ ...r, isEditing: false })));
      setTotal(res.total || 0);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [contestId, keyword, page, pageSize, showToast]);

  useEffect(() => {
    api.getAdminContest(contestId).then(setContest).catch(() => {});
  }, [contestId]);

  useEffect(() => {
    fetchProblems(page);
  }, [page, keyword]);

  const handleDblClick = (row) => {
    setProblems(prev => prev.map(p => p.id === row.id ? { ...p, isEditing: true } : p));
  };

  const handleInlineEdit = (row) => {
    setCurrentRow(row);
    setProblems(prev => prev.map(p => p.id === row.id ? { ...p, isEditing: false } : p));
    setInlineEditDialog(true);
  };

  const confirmInlineEdit = async () => {
    if (!currentRow) return;
    try {
      await api.editAdminContestProblem({
        id: currentRow.id,
        contest_id: contestId,
        _id: currentRow._id,
        title: currentRow.title,
      });
      setInlineEditDialog(false);
      showToast('Problem updated');
      fetchProblems(page);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteProblem = async (id) => {
    if (!window.confirm('Sure to delete this problem? The associated submissions will be deleted as well.')) return;
    try {
      await api.deleteAdminContestProblem(id);
      showToast('Problem deleted');
      fetchProblems(Math.max(page - 1, 1));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const makePublic = async (id) => {
    const displayId = window.prompt('Please input display id for the public problem');
    if (!displayId) return;
    try {
      await api.makeAdminContestProblemPublic({ id, display_id: displayId });
      showToast('Problem made public');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const downloadTestCase = (id) => {
    const url = `/api/admin/test_case?problem_id=${id}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `testcase_${id}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const fetchPublicProblems = async (p = 1) => {
    setLoadingPublic(true);
    try {
      const res = await api.getProblemList((p - 1) * pageSize, pageSize, { keyword: addKeyword });
      setPublicProblems(res.results || []);
      setPublicTotal(res.total || 0);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingPublic(false);
    }
  };

  useEffect(() => {
    if (addDialog) {
      setPublicPage(1);
      fetchPublicProblems(1);
    }
  }, [addDialog]);

  useEffect(() => {
    if (addDialog) fetchPublicProblems(publicPage);
  }, [publicPage, addKeyword, addDialog]);

  const handleAddPublicProblem = async (problemId) => {
    const displayId = window.prompt('Please input display id for the contest problem');
    if (!displayId) return;
    try {
      await api.addAdminProblemFromPublic({
        problem_id: problemId,
        contest_id: contestId,
        display_id: displayId,
      });
      showToast('Problem added');
      fetchProblems(page);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const goEdit = (problemId) => {
    window.history.pushState(null, '', `/admin/contest/${contestId}/problem/${problemId}/edit`);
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
          <span className="text-sky-400">Contest Problems</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-[#1F1F23] bg-[#0F0F11] overflow-hidden">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="relative w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
                <input
                  value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1); }}
                  placeholder="Keywords"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-sky-500/30 transition-colors"
                />
              </div>
              <button onClick={() => fetchProblems(page)} className="p-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-3 px-3 font-medium">ID</th>
                    <th className="text-left py-3 px-3 font-medium">Display ID</th>
                    <th className="text-left py-3 px-3 font-medium">Title</th>
                    <th className="text-left py-3 px-3 font-medium">Author</th>
                    <th className="text-left py-3 px-3 font-medium">Create Time</th>
                    <th className="text-left py-3 px-3 font-medium">Visible</th>
                    <th className="text-left py-3 px-3 font-medium">Operation</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="7" className="text-center py-12 text-[#3A3A40]">Loading...</td></tr>
                  ) : problems.length === 0 ? (
                    <tr><td colSpan="7" className="text-center py-12 text-[#3A3A40]">No problems found</td></tr>
                  ) : problems.map(p => (
                    <tr key={p.id} className="border-b border-[#1F1F23] hover:bg-[#151518]/50 transition-colors" onDoubleClick={() => handleDblClick(p)}>
                      <td className="py-3 px-3 text-white">{p.id}</td>
                      <td className="py-3 px-3">
                        {p.isEditing ? (
                          <input
                            value={p._id}
                            onChange={e => setProblems(prev => prev.map(x => x.id === p.id ? { ...x, _id: e.target.value } : x))}
                            onKeyDown={e => e.key === 'Enter' && handleInlineEdit(p)}
                            className="w-24 px-2 py-1 rounded-lg bg-[#151518] border border-[#1F1F23] text-white text-xs focus:outline-none focus:border-sky-500/30"
                          />
                        ) : (
                          <span className="text-white">{p._id}</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {p.isEditing ? (
                          <input
                            value={p.title}
                            onChange={e => setProblems(prev => prev.map(x => x.id === p.id ? { ...x, title: e.target.value } : x))}
                            onKeyDown={e => e.key === 'Enter' && handleInlineEdit(p)}
                            className="w-48 px-2 py-1 rounded-lg bg-[#151518] border border-[#1F1F23] text-white text-xs focus:outline-none focus:border-sky-500/30"
                          />
                        ) : (
                          <span className="text-white">{p.title}</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[#A1A1AA]">{p.created_by?.username || '-'}</td>
                      <td className="py-3 px-3 text-[#A1A1AA]">{p.create_time ? new Date(p.create_time).toLocaleString() : '-'}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={async () => {
                            try {
                              await api.editAdminContestProblem({
                                id: p.id,
                                contest_id: contestId,
                                _id: p._id,
                                title: p.title,
                                visible: !p.visible,
                              });
                              fetchProblems(page);
                            } catch (err) {
                              showToast(err.message, 'error');
                            }
                          }}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${p.visible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}
                        >
                          {p.visible ? 'ON' : 'OFF'}
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => goEdit(p.id)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-sky-400 hover:bg-sky-500/10 transition-all" title="Edit">
                            <Edit size={12} />
                          </button>
                          <button onClick={() => makePublic(p.id)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-amber-400 hover:bg-amber-500/10 transition-all" title="Make Public">
                            <Globe size={12} />
                          </button>
                          <button onClick={() => downloadTestCase(p.id)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-emerald-400 hover:bg-emerald-500/10 transition-all" title="Download TestCase">
                            <Download size={12} />
                          </button>
                          <button onClick={() => deleteProblem(p.id)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-rose-400 hover:bg-rose-500/10 transition-all" title="Delete">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <button onClick={() => setAddDialog(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold hover:bg-amber-500/20 transition-all">
                  <Plus size={12} /> Add From Public Problem
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-40 transition-all">Prev</button>
                <span className="text-[#A1A1AA]">{page} / {Math.max(1, Math.ceil(total / pageSize))}</span>
                <button disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(p => p + 1)} className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-40 transition-all">Next</button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {inlineEditDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-sm rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6">
            <h2 className="text-sm font-extrabold text-white mb-4">Confirm Update</h2>
            <div className="space-y-2 text-xs text-[#A1A1AA] mb-6">
              <p><span className="text-white">DisplayID:</span> {currentRow?._id}</p>
              <p><span className="text-white">Title:</span> {currentRow?.title}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => { setInlineEditDialog(false); fetchProblems(page); }} className="px-4 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] text-xs hover:text-white transition-all">Cancel</button>
              <button onClick={confirmInlineEdit} className="px-4 py-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-bold hover:bg-sky-500/20 transition-all">Save</button>
            </div>
          </motion.div>
        </div>
      )}

      {addDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-3xl rounded-2xl border border-[#1F1F23] bg-[#0F0F11] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-white">Add Contest Problem</h2>
              <button onClick={() => setAddDialog(false)} className="p-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all">
                <X size={14} />
              </button>
            </div>
            <div className="relative w-full mb-4">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                value={addKeyword} onChange={e => { setAddKeyword(e.target.value); setPublicPage(1); }}
                placeholder="Search public problems..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#151518] border border-[#1F1F23] text-white text-xs placeholder-[#3A3A40] focus:outline-none focus:border-sky-500/30 transition-colors"
              />
            </div>
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#1F1F23] text-[#A1A1AA]">
                    <th className="text-left py-2 px-3 font-medium">ID</th>
                    <th className="text-left py-2 px-3 font-medium">Display ID</th>
                    <th className="text-left py-2 px-3 font-medium">Title</th>
                    <th className="text-center py-2 px-3 font-medium">Add</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingPublic ? (
                    <tr><td colSpan="4" className="text-center py-8 text-[#3A3A40]">Loading...</td></tr>
                  ) : publicProblems.length === 0 ? (
                    <tr><td colSpan="4" className="text-center py-8 text-[#3A3A40]">No problems found</td></tr>
                  ) : publicProblems.map(p => (
                    <tr key={p.id} className="border-b border-[#1F1F23] hover:bg-[#151518]/50 transition-colors">
                      <td className="py-2 px-3 text-white">{p.id}</td>
                      <td className="py-2 px-3 text-white">{p._id}</td>
                      <td className="py-2 px-3 text-[#A1A1AA]">{p.title}</td>
                      <td className="py-2 px-3 text-center">
                        <button onClick={() => handleAddPublicProblem(p.id)} className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all" title="Add">
                          <Plus size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end mt-4">
              <div className="flex items-center gap-2 text-xs">
                <button disabled={publicPage <= 1} onClick={() => setPublicPage(p => Math.max(1, p - 1))} className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-40 transition-all">Prev</button>
                <span className="text-[#A1A1AA]">{publicPage} / {Math.max(1, Math.ceil(publicTotal / pageSize))}</span>
                <button disabled={publicPage >= Math.ceil(publicTotal / pageSize)} onClick={() => setPublicPage(p => p + 1)} className="px-2.5 py-1.5 rounded-lg bg-[#151518] border border-[#1F1F23] text-[#A1A1AA] hover:text-white disabled:opacity-40 transition-all">Next</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AdminLayout>
  );
}
