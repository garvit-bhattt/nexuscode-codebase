import React, { useState, useEffect } from 'react';
import { Sparkles, Plus, Mic, Trash2, ShieldAlert, Check, X, ArrowLeft, RefreshCw, Upload, FileText, CheckCircle, Volume2 } from 'lucide-react';
import AdminLayout from '../AdminLayout';
import api from '../../../utils/api';

export default function VivaMentors() {
  const [activeTab, setActiveTab] = useState('list');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mentors, setMentors] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Voice Upload Steps: 0 = Choose file, 1 = Uploading, 2 = Cloned Success
  const [voiceStep, setVoiceStep] = useState(0);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form Fields for new Mentor
  const [form, setForm] = useState({
    mentor_name: '',
    subject_id: '',
    greeting_message: "Hello! I'm your AI mentor for this viva.",
    voice_tone: 'professional',
    speaking_style: '',
  });

  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      await Promise.all([loadMentors(), loadSubjects()]);
    } catch (e) {
      showNotification(e.message || 'Failed to load mentors info', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMentors = async () => {
    const data = await api.vivaGetMentors();
    setMentors(data || []);
  };

  const loadSubjects = async () => {
    const data = await api.vivaGetSubjects();
    const list = data || [];
    setSubjects(list);
    if (list.length === 0) {
      await ensureDBMSSubject();
    }
  };

  const ensureDBMSSubject = async () => {
    try {
      const dbmsSubject = await api.vivaCreateSubject({ title: 'DBMS', description: 'Database Management Systems' });
      if (dbmsSubject) {
        setSubjects([dbmsSubject]);
      }
    } catch (e) {
      console.error('Pre-seeding error:', e);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleFieldChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const addMentor = async (e) => {
    e.preventDefault();
    if (!form.mentor_name.trim()) {
      showNotification('Mentor Name is required', 'error');
      return;
    }

    setSaving(true);
    try {
      const data = { ...form };
      if (!data.subject_id) {
        delete data.subject_id;
      } else {
        data.subject_id = Number(data.subject_id);
      }
      await api.vivaSaveVoiceProfile(data);
      showNotification('Mentor added successfully!');
      setActiveTab('list');
      setForm({
        mentor_name: '',
        subject_id: '',
        greeting_message: "Hello! I'm your AI mentor for this viva.",
        voice_tone: 'professional',
        speaking_style: '',
      });
      loadMentors();
    } catch (e) {
      showNotification(e.message || 'Failed to save mentor profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const uploadVoice = (mentor) => {
    setSelectedMentor(mentor);
    setVoiceStep(0);
    setUploadProgress(0);
    setActiveTab('voice');
  };

  const handleVoiceUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (!selectedMentor) return;

    setVoiceStep(1);
    setUploadProgress(30);

    try {
      const formData = new FormData();
      formData.append('profile_id', selectedMentor.id);
      formData.append('is_primary', 'true');
      formData.append('audio_file', files[0]);

      setUploadProgress(60);
      
      const importAxios = (await import('axios')).default;
      const client = importAxios.create({
        baseURL: '/api',
        xsrfHeaderName: 'X-CSRFToken',
        xsrfCookieName: 'csrftoken',
        withCredentials: true,
      });

      const res = await client.post('viva/voice_samples/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      if (res.data && res.data.error !== null) {
        throw new Error(res.data.data || 'Failed to upload voice sample');
      }

      setUploadProgress(100);
      setVoiceStep(2);
      showNotification('Voice sample cloned successfully!');
      loadMentors();
    } catch (err) {
      showNotification(err.message || 'Voice cloning failed', 'error');
      setVoiceStep(0);
    }
  };

  const deleteMentor = async (mentor) => {
    if (!window.confirm(`Delete mentor "${mentor.mentor_name || mentor.mentor_username}"? Cloned voice samples will be deleted from system memory.`)) return;
    try {
      await api.vivaDeleteVoiceProfile(mentor.id);
      showNotification('Mentor deleted successfully');
      loadMentors();
    } catch (e) {
      showNotification(e.message || 'Failed to delete mentor profile', 'error');
    }
  };

  const backToList = () => {
    setSelectedMentor(null);
    setVoiceStep(0);
    setActiveTab('list');
  };

  return (
    <AdminLayout activeTab="admin-viva-mentors">
      <div className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto w-full relative">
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

        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={14} className="text-[#6366F1]" />
              <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">Mentor Administration</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white">
              AI Voice Cloning & Mentor Manager
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('add')}
              className="bg-[#6366F1] text-white border border-[#6366F1]/30 hover:bg-[#6366F1]/80 hover:shadow-lg hover:shadow-[#6366F1]/20 transition-all rounded-lg text-xs font-bold px-4 py-2.5 flex items-center gap-2"
            >
              <Plus size={14} />
              Add Mentor
            </button>
            <button
              onClick={loadAll}
              className="bg-[#111114] text-[#A1A1AA] border border-[#1F1F23] hover:text-white hover:bg-[#151518] transition-all rounded-lg p-2.5"
              title="Refresh"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#1F1F23] gap-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('list')}
            className={`pb-3 relative transition-all ${
              activeTab === 'list' ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Mentors List
            {activeTab === 'list' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#6366F1]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`pb-3 relative transition-all ${
              activeTab === 'add' ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Add Mentor Profile
            {activeTab === 'add' && (
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#6366F1]" />
            )}
          </button>
          {activeTab === 'voice' && selectedMentor && (
            <button
              className="pb-3 relative text-white"
              disabled
            >
              Cloning Voice ({selectedMentor.mentor_name || selectedMentor.mentor_username})
              <span className="absolute bottom-0 left-0 w-full h-[2px] bg-amber-500" />
            </button>
          )}
        </div>

        {/* Tab Contents */}
        {activeTab === 'list' && (
          <div className="rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md overflow-hidden animate-fade-in">
            {loading ? (
              <div className="p-12 flex flex-col items-center justify-center">
                <div className="h-8 w-8 border-2 border-[#6366F1] border-t-transparent rounded-full animate-spin mb-4" />
                <span className="text-xs text-[#A1A1AA] font-bold uppercase tracking-wider">Syncing Mentor Directory...</span>
              </div>
            ) : mentors.length === 0 ? (
              <div className="p-16 text-center text-[#A1A1AA] text-xs font-semibold space-y-3">
                <p>No custom AI mentors registered yet.</p>
                <button
                  onClick={() => setActiveTab('add')}
                  className="bg-[#111114] border border-[#1F1F23] hover:text-white px-4 py-2 rounded-lg text-xs font-bold"
                >
                  Create Your First Mentor
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#1F1F23] text-[#A1A1AA] uppercase font-bold tracking-wider bg-[#08080A]/20">
                      <th className="px-6 py-4">Mentor Name</th>
                      <th className="px-6 py-4">Created by</th>
                      <th className="px-6 py-4">Subject</th>
                      <th className="px-6 py-4 text-center">Voice Status</th>
                      <th className="px-6 py-4">Tone Presets</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1F1F23]/60">
                    {mentors.map((mentor) => (
                      <tr key={mentor.id} className="hover:bg-[#111114]/40 transition-colors">
                        <td className="px-6 py-4.5 font-bold text-white flex items-center gap-2">
                          <Volume2 size={14} className="text-[#6366F1]" />
                          {mentor.mentor_name || 'System Auto-Voice'}
                        </td>
                        <td className="px-6 py-4.5 text-[#A1A1AA] font-semibold">@{mentor.mentor_username || 'admin'}</td>
                        <td className="px-6 py-4.5 text-[#A1A1AA] font-medium">{mentor.subject_title || 'General (Global)'}</td>
                        <td className="px-6 py-4.5 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] uppercase font-bold border ${
                            mentor.sample_count > 0
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                          }`}>
                            {mentor.sample_count || 0} samples
                          </span>
                        </td>
                        <td className="px-6 py-4.5 font-semibold text-white capitalize">{mentor.voice_tone || 'professional'}</td>
                        <td className="px-6 py-4.5 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => uploadVoice(mentor)}
                              className="bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/25 hover:bg-[#6366F1]/20 rounded text-xs font-bold px-3 py-1.5 flex items-center gap-1"
                            >
                              <Upload size={12} /> Clone Voice
                            </button>
                            <button
                              onClick={() => deleteMentor(mentor)}
                              className="bg-rose-500/10 text-rose-500 border border-rose-500/25 hover:bg-rose-500/20 rounded p-1.5"
                              title="Delete Profile"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'add' && (
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-6 animate-fade-in">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">Add a New Mentor Profile</h3>
              <p className="text-[11px] text-[#A1A1AA] font-bold mt-1">Configure personalized greeting styles and custom speech metrics.</p>
            </div>

            <form onSubmit={addMentor} className="space-y-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Mentor Name</label>
                <input
                  type="text"
                  required
                  value={form.mentor_name}
                  onChange={(e) => handleFieldChange('mentor_name', e.target.value)}
                  placeholder="e.g. Dr. Anant Pandey"
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Assigned Subject (optional)</label>
                  <select
                    value={form.subject_id}
                    onChange={(e) => handleFieldChange('subject_id', e.target.value)}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] cursor-pointer"
                  >
                    <option value="">General Subject (Applies to all)</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Speaking Voice Tone</label>
                  <select
                    value={form.voice_tone}
                    onChange={(e) => handleFieldChange('voice_tone', e.target.value)}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] cursor-pointer"
                  >
                    <option value="professional">Professional / Scholarly</option>
                    <option value="friendly">Friendly / Colloquial</option>
                    <option value="strict">Strict / Evaluative</option>
                    <option value="encouraging">Encouraging / Coaching</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Greeting message</label>
                <textarea
                  rows={2}
                  value={form.greeting_message}
                  onChange={(e) => handleFieldChange('greeting_message', e.target.value)}
                  placeholder="Hello! I'm your AI mentor for this DBMS exam session..."
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all resize-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Speaking Style Instructions (prompt)</label>
                <input
                  type="text"
                  value={form.speaking_style}
                  onChange={(e) => handleFieldChange('speaking_style', e.target.value)}
                  placeholder='e.g. "Like a professor with 20 years of experience, slow paced and professional"'
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-4 py-2.5 outline-none focus:border-[#6366F1] transition-all"
                />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#6366F1] text-white border border-[#6366F1]/30 hover:bg-[#6366F1]/80 hover:shadow-lg disabled:opacity-50 transition-all rounded-lg text-xs font-bold px-6 py-2.5 flex items-center gap-2"
                >
                  {saving ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                  Add Mentor Profile
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('list')}
                  className="bg-[#111114] text-[#A1A1AA] border border-[#1F1F23] hover:text-white hover:bg-[#151518] transition-all rounded-lg text-xs font-bold px-6 py-2.5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'voice' && selectedMentor && (
          <div className="p-6 rounded-2xl border border-[#1F1F23] bg-[#0A0A0C]/90 backdrop-blur-md space-y-8 animate-fade-in">
            <button
              onClick={backToList}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#A1A1AA] hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Back to Mentors list
            </button>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-amber-500">Train Voice for "{selectedMentor.mentor_name || selectedMentor.mentor_username}"</h3>
              <p className="text-[11px] text-[#A1A1AA] font-bold mt-1">Record or upload a 3-10 second clear voice sample file.</p>
            </div>

            {/* Step Indicators */}
            <div className="grid grid-cols-3 gap-2 border border-[#1F1F23] rounded-xl p-3 bg-[#08080A]/60">
              <div className={`text-center py-2 rounded-lg text-xs font-bold ${voiceStep === 0 ? 'bg-[#6366F1]/10 text-[#6366F1]' : 'text-[#A1A1AA]'}`}>1. Select Sample</div>
              <div className={`text-center py-2 rounded-lg text-xs font-bold ${voiceStep === 1 ? 'bg-amber-500/10 text-amber-500 animate-pulse' : 'text-[#A1A1AA]'}`}>2. Uploading</div>
              <div className={`text-center py-2 rounded-lg text-xs font-bold ${voiceStep === 2 ? 'bg-emerald-500/10 text-emerald-400' : 'text-[#A1A1AA]'}`}>3. Ready!</div>
            </div>

            {voiceStep === 0 && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl border border-zinc-500/10 bg-zinc-500/5 text-xs text-zinc-400 leading-relaxed space-y-2">
                  <p className="font-bold text-white">Suggested Recording Script:</p>
                  <p className="italic">"Hello! I am your AI mentor for this viva. I will guide you through the questions today. Let's do our best!"</p>
                  <p className="text-[10px] text-[#A1A1AA] pt-1">Ensure clear audio, normal pitch, and minimal ambient room noise.</p>
                </div>

                <div className="relative border-2 border-dashed border-[#1F1F23] hover:border-[#6366F1]/50 rounded-2xl p-8 flex flex-col items-center justify-center bg-[#070709]/40 hover:bg-[#0A0A0C]/80 transition-all group">
                  <input
                    type="file"
                    accept=".wav,.mp3,.m4a,.ogg,.flac"
                    onChange={handleVoiceUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Mic size={28} className="text-[#A1A1AA] group-hover:text-white mb-3 transition-colors" />
                  <p className="text-xs font-bold text-white mb-1">Select Voice Clip</p>
                  <p className="text-[10px] text-[#A1A1AA]">WAV, MP3, M4A, OGG or FLAC formats (3-10 seconds)</p>
                </div>
              </div>
            )}

            {voiceStep === 1 && (
              <div className="p-12 flex flex-col items-center justify-center space-y-4">
                <div className="h-8 w-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-amber-500 font-bold uppercase tracking-widest">Training speech cloning profile ({uploadProgress}%)...</span>
              </div>
            )}

            {voiceStep === 2 && (
              <div className="p-12 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                  <Check size={28} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Voice Cloned & Registered!</h4>
                  <p className="text-xs text-[#A1A1AA] mt-1.5">The AI mentor will now speak with this cloned vocal signature during evaluation exams.</p>
                </div>
                <button
                  onClick={backToList}
                  className="bg-[#111114] text-[#A1A1AA] border border-[#1F1F23] hover:text-white px-5 py-2 rounded-lg text-xs font-bold transition-all mx-auto inline-block"
                >
                  Return to Mentors
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
