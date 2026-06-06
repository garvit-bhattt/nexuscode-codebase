import React, { useState, useEffect } from 'react';
import { Mic, Calendar, Shield, Cpu, HelpCircle, Upload, Trash2, CheckCircle, AlertTriangle, ArrowLeft, RefreshCw, Sparkles, X, Award } from 'lucide-react';
import AdminLayout from '../AdminLayout';
import api from '../../../utils/api';

export default function VivaCreate() {
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // File Upload states
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Subjects & Mentors dropdown data
  const [subjects, setSubjects] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [docLoading, setDocLoading] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form Fields
  const [form, setForm] = useState({
    subject_id: '',
    voice_profile_id: '',
    title: 'DBMS Viva',
    description: '',
    scheduled_start: '',
    scheduled_end: '',
    total_questions: 3,
    easy_questions: 1,
    medium_questions: 1,
    hard_questions: 1,
    time_per_question: 300,
    require_proctoring: true,
    proctoring_strict_mode: false,
    ai_provider: 'groq',
    model_name: 'meta-llama/llama-4-scout-17b-16e-instruct',
    model_path: '',
    temperature: 0.7,
    max_tokens: 2048,
    n_ctx: 4096,
    n_gpu_layers: -1,
    passing_percentage: 40,
    max_retakes: 1,
  });

  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Extract edit ID from window.location.search
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const editId = queryParams.get('edit');
    if (editId) {
      setEditing(true);
      setEditingId(Number(editId));
    }
  }, []);

  const loadAll = async () => {
    try {
      await Promise.all([loadSubjects(), loadMentors()]);
    } catch (e) {
      showNotification('Failed to load pre-requisites: ' + e.message, 'error');
    }
  };

  const loadSubjects = async () => {
    const data = await api.vivaGetSubjects();
    const list = data || [];
    setSubjects(list);
    if (list.length > 0) {
      // Find DBMS or pick first
      const dbms = list.find(s => s.title.toLowerCase() === 'dbms');
      const fallbackId = dbms ? dbms.id : list[0].id;
      
      setSelectedSubjectId(prev => prev || fallbackId);
      setForm(prev => ({ ...prev, subject_id: prev.subject_id || fallbackId }));
    } else {
      await ensureDBMSSubject();
    }
  };

  const ensureDBMSSubject = async () => {
    try {
      const dbmsSubject = await api.vivaCreateSubject({ title: 'DBMS', description: 'Database Management Systems' });
      if (dbmsSubject) {
        setSubjects([dbmsSubject]);
        setSelectedSubjectId(dbmsSubject.id);
        setForm(prev => ({ ...prev, subject_id: dbmsSubject.id }));
        
        // Seed default voice profile for this subject
        await api.vivaSaveVoiceProfile({
          subject_id: dbmsSubject.id,
          greeting_message: "Hello! I'm your AI mentor for DBMS. Let's begin the viva.",
          voice_tone: 'professional',
        });
      }
    } catch (e) {
      showNotification('Could not pre-seed DBMS subject: ' + e.message, 'error');
    }
  };

  const loadMentors = async () => {
    const data = await api.vivaGetMentors();
    setMentors(data || []);
  };

  const loadDocuments = async (subjectId) => {
    if (!subjectId) return;
    setDocLoading(true);
    try {
      const docs = await api.vivaGetDocuments(subjectId);
      setDocuments(docs || []);
    } catch (e) {
      console.error('Error loading documents:', e);
    } finally {
      setDocLoading(false);
    }
  };

  // Sync edit values
  const loadEditingSession = async (editId) => {
    try {
      const s = await api.vivaGetSession(editId);
      if (s) {
        // Format ISO times to local datetime picker format: YYYY-MM-DDTHH:MM
        const startLocal = s.scheduled_start ? s.scheduled_start.slice(0, 16) : '';
        const endLocal = s.scheduled_end ? s.scheduled_end.slice(0, 16) : '';

        setForm({
          subject_id: s.subject || '',
          voice_profile_id: s.voice_profile || '',
          title: s.title || '',
          description: s.description || '',
          scheduled_start: startLocal,
          scheduled_end: endLocal,
          total_questions: s.total_questions || 3,
          easy_questions: s.easy_questions || 1,
          medium_questions: s.medium_questions || 1,
          hard_questions: s.hard_questions || 1,
          time_per_question: s.time_per_question || 300,
          require_proctoring: s.require_proctoring ?? true,
          proctoring_strict_mode: s.proctoring_strict_mode ?? false,
          ai_provider: s.ai_provider || 'groq',
          model_name: s.model_name || 'meta-llama/llama-4-scout-17b-16e-instruct',
          model_path: s.model_path || '',
          temperature: s.temperature || 0.7,
          max_tokens: s.max_tokens || 2048,
          n_ctx: s.n_ctx || 4096,
          n_gpu_layers: s.n_gpu_layers ?? -1,
          passing_percentage: s.passing_percentage || 40,
          max_retakes: s.max_retakes || 1,
        });

        setSelectedSubjectId(s.subject);
        loadDocuments(s.subject);
      }
    } catch (e) {
      showNotification('Failed to fetch session detail: ' + e.message, 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (editingId) {
      loadEditingSession(editingId);
    }
  }, [editingId]);

  useEffect(() => {
    if (selectedSubjectId) {
      loadDocuments(selectedSubjectId);
    }
  }, [selectedSubjectId]);

  const handleFieldChange = (key, value) => {
    setForm(prev => {
      const next = { ...prev, [key]: value };
      
      // Auto-validate question sum when numbers change
      if (key === 'total_questions') {
        // Recalculate simple distribution
        const easy = Math.floor(value / 3);
        const medium = Math.floor(value / 3);
        const hard = value - (easy + medium);
        next.easy_questions = easy;
        next.medium_questions = medium;
        next.hard_questions = hard;
      }
      return next;
    });
  };

  const handleSubjectChange = (e) => {
    const id = Number(e.target.value);
    setSelectedSubjectId(id);
    handleFieldChange('subject_id', id);
  };

  const diffTotal = form.easy_questions + form.medium_questions + form.hard_questions;
  const diffWarning = diffTotal !== form.total_questions;

  // Custom File Uploader implementation
  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (!selectedSubjectId) {
      showNotification('Please select or create a subject first before uploading.', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    const formData = new FormData();
    formData.append('subject_id', selectedSubjectId);
    formData.append('file', files[0]);

    try {
      setUploadProgress(40);
      // Native Axios post for multipart upload
      const response = await api.vivaCreateSession && await requestUpload(selectedSubjectId, files[0]);
      showNotification('Document uploaded successfully!');
      loadDocuments(selectedSubjectId);
    } catch (err) {
      showNotification(err.message || 'File upload failed', 'error');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // Helper request since api.js doesn't have file upload method natively defined
  const requestUpload = async (subjectId, file) => {
    const formData = new FormData();
    formData.append('subject_id', subjectId);
    formData.append('file', file);
    
    // axios default configuration matches backend csrf
    const importAxios = (await import('axios')).default;
    const client = importAxios.create({
      baseURL: '/api',
      xsrfHeaderName: 'X-CSRFToken',
      xsrfCookieName: 'csrftoken',
      withCredentials: true,
    });
    
    const res = await client.post('viva/document/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });

    if (res.data && res.data.error !== null) {
      throw new Error(res.data.data || 'Failed to upload');
    }
    return res.data;
  };

  const deleteDocument = async (docId) => {
    if (!window.confirm('Delete this reference document from vector memory?')) return;
    try {
      await api.vivaDeleteDocument(docId);
      showNotification('Document deleted');
      loadDocuments(selectedSubjectId);
    } catch (e) {
      showNotification(e.message || 'Failed to delete document', 'error');
    }
  };

  const buildIndex = async () => {
    setIndexing(true);
    try {
      await api.vivaBuildIndex({ subject_id: selectedSubjectId });
      showNotification('Textbook vector index build successfully complete! AI has ingested documents.');
      loadDocuments(selectedSubjectId);
    } catch (e) {
      showNotification('Build index failed: ' + e.message, 'error');
    } finally {
      setIndexing(false);
    }
  };

  const createSession = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showNotification('Session title is required', 'error');
      return;
    }
    if (!form.scheduled_start || !form.scheduled_end) {
      showNotification('Start and End times are required', 'error');
      return;
    }
    if (diffWarning) {
      showNotification(`Difficulty sum (${diffTotal}) must equal Total Questions (${form.total_questions})`, 'error');
      return;
    }

    setCreating(true);
    try {
      const payload = {
        ...form,
        subject_id: Number(form.subject_id),
        voice_profile_id: form.voice_profile_id ? Number(form.voice_profile_id) : null
      };

      if (editing) {
        await api.vivaUpdateSession({ id: editingId, ...payload });
        showNotification('Viva session updated successfully!');
      } else {
        await api.vivaCreateSession(payload);
        showNotification('Viva session scheduled successfully!');
      }
      handleNavigate('/admin/viva');
    } catch (e) {
      showNotification('Failed to save session: ' + e.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <AdminLayout activeTab="admin-viva-create">
      <div className="p-6 md:p-8 space-y-8 max-w-4xl mx-auto w-full relative">
        {/* Floating Notification */}
        {notification && (
          <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-300 animate-slide-in ${
            notification.type === 'error' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <span className="text-xs font-bold">{notification.message}</span>
            <button onClick={() => setNotification(null)} className="hover:text-white">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Back Link */}
        <button
          onClick={() => handleNavigate('/admin/viva')}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#A1A1AA] hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </button>

        {/* Title */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={14} className="text-[#6366F1]" />
            <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Scheduler Workspace</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            {editing ? 'Modify Scheduled Viva' : 'Schedule a New Viva Session'}
          </h1>
        </div>

        {/* Main form container */}
        <form onSubmit={createSession} className="space-y-8">
          {/* Card 1: Core Configuration */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 pb-3 border-b border-[#1F1F23]/60 flex items-center gap-2">
              <HelpCircle size={15} /> Core Information
            </h3>

            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Session Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="e.g. Database Midterm Viva"
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Subject Domain</label>
                  <select
                    value={form.subject_id || ''}
                    onChange={handleSubjectChange}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] cursor-pointer"
                  >
                    <option value="" disabled>Select Subject</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">AI Viva Mentor Profile</label>
                  <select
                    value={form.voice_profile_id || ''}
                    onChange={(e) => handleFieldChange('voice_profile_id', e.target.value)}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] cursor-pointer"
                  >
                    <option value="">Default AI System Voice</option>
                    {mentors.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.mentor_name || m.mentor_username} {m.sample_count > 0 ? '🎙️ (Voice Ready)' : '⚠️ (No Voice Sample)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => handleFieldChange('description', e.target.value)}
                  placeholder="Explain instructions or goals for students taking this oral examination..."
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Start Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.scheduled_start}
                    onChange={(e) => handleFieldChange('scheduled_start', e.target.value)}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">End Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.scheduled_end}
                    onChange={(e) => handleFieldChange('scheduled_end', e.target.value)}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Question & Difficulty Allocation */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 pb-3 border-b border-[#1F1F23]/60 flex items-center gap-2">
              <Sparkles size={15} /> Assessment Difficulty Weights
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Total Questions</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.total_questions}
                  onChange={(e) => handleFieldChange('total_questions', Number(e.target.value))}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Easy Weight</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={form.easy_questions}
                  onChange={(e) => handleFieldChange('easy_questions', Number(e.target.value))}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Medium Weight</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={form.medium_questions}
                  onChange={(e) => handleFieldChange('medium_questions', Number(e.target.value))}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Hard Weight</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={form.hard_questions}
                  onChange={(e) => handleFieldChange('hard_questions', Number(e.target.value))}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>

            {diffWarning && (
              <div className="p-3.5 rounded-xl border border-rose-500/20 bg-rose-500/5 text-xs text-rose-400 flex items-center gap-2">
                <AlertTriangle size={14} className="shrink-0" />
                <span>
                  Allocation Alert: Easy ({form.easy_questions}) + Medium ({form.medium_questions}) + Hard ({form.hard_questions}) = {diffTotal}. It must sum up exactly to Total Questions ({form.total_questions}).
                </span>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Time Limit per Question (seconds)</label>
              <input
                type="number"
                min={30}
                step={30}
                value={form.time_per_question}
                onChange={(e) => handleFieldChange('time_per_question', Number(e.target.value))}
                className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] max-w-[200px]"
              />
            </div>
          </div>

          {/* Card 3: AI Inference Providers */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#6366F1] pb-3 border-b border-[#1F1F23]/60 flex items-center gap-2">
              <Cpu size={15} /> AI Inference Engines
            </h3>

            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">LLM Provider</label>
                <select
                  value={form.ai_provider}
                  onChange={(e) => handleFieldChange('ai_provider', e.target.value)}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] max-w-md cursor-pointer"
                >
                  <option value="groq">Groq Cloud API (Llama 4 Scout 17B) — Recommended</option>
                  <option value="local_llama_cpp">llama-cpp-python (Local GGUF Sandbox)</option>
                  <option value="local_hf">HuggingFace Transformers (Local Pytorch)</option>
                </select>
              </div>

              {form.ai_provider === 'groq' ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-xs text-emerald-400 flex items-center gap-2">
                    <CheckCircle size={14} className="shrink-0" />
                    <span>Cloud API Acceleration Active: Runs on Groq high-speed hardware nodes. No local engine download required.</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">API Model Identifier</label>
                      <input
                        type="text"
                        value={form.model_name}
                        onChange={(e) => handleFieldChange('model_name', e.target.value)}
                        placeholder="meta-llama/llama-4-scout-17b-16e-instruct"
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Temperature</label>
                      <input
                        type="number"
                        min={0}
                        max={1.5}
                        step={0.1}
                        value={form.temperature}
                        onChange={(e) => handleFieldChange('temperature', Number(e.target.value))}
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl border border-[#6366F1]/20 bg-[#6366F1]/5 text-xs text-indigo-400 flex items-center gap-2">
                    <Cpu size={14} className="shrink-0" />
                    <span>Local Air-Gapped Inference: Runs locally on host computer without outbound API queries.</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Model File Name (.gguf)</label>
                      <input
                        type="text"
                        value={form.model_name}
                        onChange={(e) => handleFieldChange('model_name', e.target.value)}
                        placeholder="llama-3.1-8b-instruct.Q4_K_M.gguf"
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Model System Path</label>
                      <input
                        type="text"
                        value={form.model_path}
                        onChange={(e) => handleFieldChange('model_path', e.target.value)}
                        placeholder="e.g. /models/llama-3.1-8b.gguf"
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Temperature</label>
                      <input
                        type="number"
                        min={0}
                        max={1.5}
                        step={0.1}
                        value={form.temperature}
                        onChange={(e) => handleFieldChange('temperature', Number(e.target.value))}
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Context Limit (n_ctx)</label>
                      <input
                        type="number"
                        min={512}
                        max={32768}
                        step={512}
                        value={form.n_ctx}
                        onChange={(e) => handleFieldChange('n_ctx', Number(e.target.value))}
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">GPU Offload Layers</label>
                      <input
                        type="number"
                        min={-1}
                        value={form.n_gpu_layers}
                        onChange={(e) => handleFieldChange('n_gpu_layers', Number(e.target.value))}
                        className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 4: Reference Textbooks / Embeddings builder */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#F59E0B] pb-3 border-b border-[#1F1F23]/60 flex items-center gap-2">
              <Upload size={15} /> Textbook Reference & Vector Embeddings
            </h3>

            <div className="p-4 rounded-xl border border-zinc-500/10 bg-zinc-500/5 text-xs text-zinc-400">
              Upload PDF, DOCX, TXT, or PPTX textbook resources. The system parses content and builds a LlamaIndex vector store for dynamic contextual RAG question generators.
            </div>

            {/* Custom file upload layout */}
            <div className="relative border-2 border-dashed border-[#1F1F23] hover:border-[#6366F1]/50 rounded-2xl p-8 flex flex-col items-center justify-center bg-[#070709]/40 hover:bg-[#0A0A0C]/80 transition-all group">
              <input
                type="file"
                accept=".pdf,.docx,.txt,.pptx"
                onChange={handleFileUpload}
                disabled={uploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <Upload size={28} className="text-[#A1A1AA] group-hover:text-white mb-3 transition-colors" />
              <p className="text-xs font-bold text-white mb-1">Click or Drag textbook files here</p>
              <p className="text-[10px] text-[#A1A1AA]">PDF, DOCX, PPTX, or TXT formats (Max 50MB)</p>

              {uploading && (
                <div className="absolute inset-0 bg-[#030303]/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center space-y-3">
                  <div className="h-6 w-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-bold text-amber-500">Uploading File ({uploadProgress}%)</span>
                </div>
              )}
            </div>

            {/* Documents List */}
            {docLoading ? (
              <div className="p-6 flex justify-center">
                <div className="h-6 w-6 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : documents.length > 0 ? (
              <div className="overflow-hidden border border-[#1F1F23] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#1F1F23] text-[#A1A1AA] font-bold bg-[#0D0D11]/60">
                      <th className="px-4 py-3">File Name</th>
                      <th className="px-4 py-3 w-20">Type</th>
                      <th className="px-4 py-3 w-20">Size</th>
                      <th className="px-4 py-3 w-24">Processed</th>
                      <th className="px-4 py-3 w-12 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F23]/60 bg-[#111114]/20">
                    {documents.map((doc) => (
                      <tr key={doc.id} className="hover:bg-[#111114]/50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-white max-w-xs truncate">{doc.title}</td>
                        <td className="px-4 py-3 uppercase font-bold text-[#A1A1AA]">{doc.file_type}</td>
                        <td className="px-4 py-3 text-[#A1A1AA]">{(doc.file_size / 1024).toFixed(1)} KB</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            doc.is_processed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                          }`}>
                            {doc.is_processed ? 'Ready' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteDocument(doc.id)}
                            className="p-1 rounded hover:bg-rose-500/15 text-[#A1A1AA] hover:text-rose-500 transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-[#A1A1AA] text-xs font-semibold">No reference materials linked to subject domain.</div>
            )}

            <div className="flex items-center gap-4 pt-2">
              <button
                type="button"
                onClick={buildIndex}
                disabled={documents.length === 0 || indexing}
                className="bg-[#F59E0B]/10 hover:bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/25 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all rounded-lg text-xs font-bold px-4 py-2 flex items-center gap-2"
              >
                {indexing ? <RefreshCw size={14} className="animate-spin" /> : <Cpu size={14} />}
                Rebuild Document Vector Index
              </button>
              <span className="text-[10px] font-bold text-[#A1A1AA]">Required after uploading new textbooks to re-train the AI grading models.</span>
            </div>
          </div>

          {/* Card 5: Proctoring & Rules */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 pb-3 border-b border-[#1F1F23]/60 flex items-center gap-2">
              <Shield size={15} /> Assessment Proctoring & Validation
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-[#111114]/60 border border-[#1F1F23] rounded-xl">
                <div>
                  <div className="text-xs font-bold text-white uppercase tracking-wider">Require Web & Voice Proctoring</div>
                  <div className="text-[10px] text-[#A1A1AA] font-semibold mt-0.5">Captures browser focus loss and checks speech patterns.</div>
                </div>
                <input
                  type="checkbox"
                  checked={form.require_proctoring}
                  onChange={(e) => handleFieldChange('require_proctoring', e.target.checked)}
                  className="w-4 h-4 rounded text-[#6366F1] bg-[#111114] border-[#1F1F23] focus:ring-0 outline-none cursor-pointer"
                />
              </div>

              {form.require_proctoring && (
                <div className="flex items-center justify-between p-3.5 bg-[#111114]/60 border border-[#1F1F23] rounded-xl animate-fade-in">
                  <div>
                    <div className="text-xs font-bold text-white uppercase tracking-wider">Strict Mode Auto-Flag</div>
                    <div className="text-[10px] text-[#A1A1AA] font-semibold mt-0.5">Flags examination immediately upon first window blur or speech issue.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.proctoring_strict_mode}
                    onChange={(e) => handleFieldChange('proctoring_strict_mode', e.target.checked)}
                    className="w-4 h-4 rounded text-[#6366F1] bg-[#111114] border-[#1F1F23] focus:ring-0 outline-none cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Card 6: Scoring bounds */}
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#EC4899] pb-3 border-b border-[#1F1F23]/60 flex items-center gap-2">
              <Award size={15} /> Grading & Retakes Thresholds
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Passing Percentage (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={form.passing_percentage}
                  onChange={(e) => handleFieldChange('passing_percentage', Number(e.target.value))}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Maximum Retakes Allowed</label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  value={form.max_retakes}
                  onChange={(e) => handleFieldChange('max_retakes', Number(e.target.value))}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={creating || diffWarning}
              className="bg-[#6366F1] text-white border border-[#6366F1]/30 hover:bg-[#6366F1]/80 hover:shadow-lg disabled:opacity-50 hover:shadow-[#6366F1]/20 transition-all rounded-lg text-xs font-bold px-6 py-3 flex items-center gap-2"
            >
              {creating ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle size={14} />}
              {editing ? 'Update Session' : 'Schedule Assessment'}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('/admin/viva')}
              className="bg-[#111114] text-[#A1A1AA] border border-[#1F1F23] hover:text-white hover:bg-[#151518] transition-all rounded-lg text-xs font-bold px-6 py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
