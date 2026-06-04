import React, { useState, useEffect } from 'react';
import { PlusCircle, Save, ArrowLeft, Plus, Trash2, ShieldAlert, Cpu, Sparkles, FileText, Code2, ListPlus, Database, CloudUpload } from 'lucide-react';
import AdminLayout from './AdminLayout';
import api from '../../utils/api';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import { buildHelloNexusStarterFiles, buildHelloNexusJudgeSuite } from './nodeProblemScaffold';

export default function AdminProblemEditor({ problemId }) {
  const isEdit = !!problemId;
  const [activeTab, setActiveTab] = useState('details');
  const [loading, setLoading] = useState(isEdit);
  const [languagesList, setLanguagesList] = useState([]);
  const [spjLanguagesList, setSpjLanguagesList] = useState([]);
  const [selectedTemplateLanguage, setSelectedTemplateLanguage] = useState('');
  
  // Test case workspace state
  const [testCaseMode, setTestCaseMode] = useState('native'); // 'native' | 'zip'
  const [testCaseList, setTestCaseList] = useState([]);
  const [uploadingZip, setUploadingZip] = useState(false);
  const [compilingSpj, setCompilingSpj] = useState(false);

  // Form states matching backend keys
  const [formData, setFormData] = useState({
    _id: '',
    title: '',
    description: '',
    input_description: '',
    output_description: '',
    time_limit: 1000,
    memory_limit: 256,
    difficulty: 'Low',
    visible: true,
    share_submission: false,
    tags: [],
    languages: [],
    template: {},
    samples: [{ input: '', output: '' }],
    constraints: '',
    spj: false,
    spj_language: 'C',
    spj_code: '',
    spj_compile_ok: false,
    test_case_id: '',
    test_case_score: [],
    rule_type: 'ACM',
    hint: '',
    editorial: '',
    source: '',
    io_mode: { io_mode: 'Standard IO', input: 'input.txt', output: 'output.txt' },
    problem_type: 'DSA',
    template_files: {},
    judge_suite: {},
    base_environment: 'Node.js 20'
  });

  const [tagInput, setTagInput] = useState('');

  // Fetch languages and problem details (if edit)
  useEffect(() => {
    const initData = async () => {
      try {
        const langResp = await api.getLanguages();
        setLanguagesList(langResp.languages || []);
        setSpjLanguagesList(langResp.spj_languages || []);

        if (isEdit) {
          const problemData = await api.getAdminProblem(problemId);
          // Standardize parameters
          if (!problemData.spj_code) problemData.spj_code = '';
          if (!problemData.spj_language) problemData.spj_language = 'C';
          if (!problemData.languages) problemData.languages = [];
          if (!problemData.template) problemData.template = {};
          if (!problemData.samples) problemData.samples = [{ input: '', output: '' }];
          
          setFormData(problemData);

          // If classic problem, fetch test case worksheet detail
          if (['DSA', 'SQL'].includes(problemData.problem_type)) {
            try {
              const tcDetail = await api.getTestCaseDetail(problemId);
              if (tcDetail && tcDetail.test_cases) {
                setTestCaseList(tcDetail.test_cases);
                setTestCaseMode('native');
              } else if (problemData.test_case_score && problemData.test_case_score.length > 0) {
                setTestCaseMode('zip');
              }
            } catch (err) {
              console.warn('Orphan or zip-based test cases for this challenge:', err);
              if (problemData.test_case_score && problemData.test_case_score.length > 0) {
                setTestCaseMode('zip');
              }
            }
          }
        }
      } catch (err) {
        console.error('Failure initializing admin editor:', err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [problemId]);

  // Adjust defaults when problem_type changes
  useEffect(() => {
    const type = formData.problem_type || 'DSA';
    const updated = { ...formData };
    
    if (type === 'Project') {
      if (!updated.template_files || Object.keys(updated.template_files).length === 0) {
        updated.template_files = buildHelloNexusStarterFiles();
      }
      if (!updated.judge_suite || Object.keys(updated.judge_suite).length === 0) {
        updated.judge_suite = buildHelloNexusJudgeSuite();
      }
      updated.languages = ['JavaScript'];
      updated.time_limit = 5000;
      updated.samples = [];
      setFormData(updated);
    } else if (type === 'SQL') {
      updated.languages = ['SQL'];
      updated.samples = [];
      setFormData(updated);
    } else {
      // DSA / default
      if (languagesList.length > 0 && (!updated.languages || updated.languages.length === 0)) {
        updated.languages = languagesList.map(l => l.name);
      }
      if (!updated.samples || updated.samples.length === 0) {
        updated.samples = [{ input: '', output: '' }];
      }
      setFormData(updated);
    }
  }, [formData.problem_type, languagesList]);

  // Sync templates selection with problem.languages selection
  useEffect(() => {
    if (formData.languages.length > 0 && !selectedTemplateLanguage) {
      setSelectedTemplateLanguage(formData.languages[0]);
    }
  }, [formData.languages]);

  const handleInputChange = (key, val) => {
    setFormData(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleIoModeChange = (key, val) => {
    setFormData(prev => ({
      ...prev,
      io_mode: {
        ...prev.io_mode,
        [key]: val
      }
    }));
  };

  // Add/Remove problem tags
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  // Samples logic (DSA)
  const addSample = () => {
    setFormData(prev => ({
      ...prev,
      samples: [...prev.samples, { input: '', output: '' }]
    }));
  };

  const deleteSample = (index) => {
    setFormData(prev => ({
      ...prev,
      samples: prev.samples.filter((_, i) => i !== index)
    }));
  };

  const handleSampleChange = (index, key, value) => {
    const newSamples = [...formData.samples];
    newSamples[index][key] = value;
    setFormData(prev => ({
      ...prev,
      samples: newSamples
    }));
  };

  // Native testcase editor logic
  const addTestCase = () => {
    setTestCaseList(prev => [...prev, { input: '', output: '', score: '10' }]);
  };

  const deleteTestCase = (index) => {
    setTestCaseList(prev => prev.filter((_, i) => i !== index));
  };

  const handleTestCaseChange = (index, key, value) => {
    const updated = [...testCaseList];
    updated[index][key] = value;
    setTestCaseList(updated);
  };

  // Special Judge Compile endpoint call
  const handleCompileSpj = async () => {
    if (!formData.spj_code) {
      alert('Special Judge code cannot be empty.');
      return;
    }
    setCompilingSpj(true);
    try {
      const resp = await api.compileSpj({
        problem_id: formData.id || 'temp',
        spj_code: formData.spj_code,
        spj_language: formData.spj_language
      });
      if (resp && resp.status === 'ok') {
        alert('SPJ Code compiled successfully!');
        setFormData(prev => ({ ...prev, spj_compile_ok: true }));
      } else {
        alert('SPJ Compilation Error: ' + (resp?.message || 'Check terminal logs.'));
        setFormData(prev => ({ ...prev, spj_compile_ok: false }));
      }
    } catch (err) {
      console.error('Compilation failed:', err);
      alert('Compilation error: ' + err.message);
      setFormData(prev => ({ ...prev, spj_compile_ok: false }));
    } finally {
      setCompilingSpj(false);
    }
  };

  // Zip upload handler for test cases
  const handleZipUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingZip(true);
    const data = new FormData();
    data.append('file', file);
    data.append('spj', formData.spj ? 'true' : 'false');

    try {
      const res = await axios.post('/api/admin/test_case', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      if (res.data && res.data.error === null) {
        setFormData(prev => ({
          ...prev,
          test_case_id: res.data.data.id,
          test_case_score: res.data.data.test_case_score
        }));
        alert('Test case archive uploaded successfully!');
      } else {
        throw new Error(res.data?.data || 'Zip extraction validation failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error uploading test case zip: ' + err.message);
    } finally {
      setUploadingZip(false);
    }
  };

  // Save/Publish button action
  const handleSaveProblem = async () => {
    // Form Validations
    if (!formData._id.trim()) {
      alert('Display ID is required.');
      return;
    }
    if (!formData.title.trim()) {
      alert('Title is required.');
      return;
    }

    try {
      let finalProblemData = { ...formData };

      // Set standard rules
      if (finalProblemData.problem_type === 'DSA') {
        if (!finalProblemData.languages || finalProblemData.languages.length === 0) {
          alert('Select at least one supported language for DSA.');
          return;
        }
        if (finalProblemData.spj && !finalProblemData.spj_compile_ok) {
          alert('Special Judge enabled but code has not been compiled successfully.');
          return;
        }
      }

      // Handle Native worksheet mapping
      if (['DSA', 'SQL'].includes(finalProblemData.problem_type) && testCaseMode === 'native') {
        if (testCaseList.length === 0) {
          alert('Native Worksheet selected but test case list is empty.');
          return;
        }

        // Save problem record first to get a real ID if it is a new problem
        if (!isEdit) {
          finalProblemData.test_case_id = 'temp_' + Math.random().toString(36).substring(7);
          const newProb = await api.createAdminProblem(finalProblemData);
          finalProblemData.id = newProb.id;
        }

        // Save worksheet values
        const tcRes = await api.saveTestCaseDetail({
          problem_id: finalProblemData.id,
          test_cases: testCaseList,
          spj: finalProblemData.spj
        });

        finalProblemData.test_case_id = tcRes.id || tcRes.data?.id || finalProblemData.test_case_id;
        finalProblemData.test_case_score = tcRes.test_case_score || tcRes.data?.test_case_score || [];
      }

      // Final db sync
      if (isEdit) {
        await api.updateAdminProblem(finalProblemData);
      } else {
        await api.createAdminProblem(finalProblemData);
      }

      alert('Challenge configurations saved successfully!');
      window.history.pushState(null, '', '/admin/problems');
    } catch (err) {
      console.error(err);
      alert('Save operation encountered errors: ' + err.message);
    }
  };

  if (loading) {
    return (
      <AdminLayout activeTab="admin-problems">
        <div className="flex-1 flex flex-col items-center justify-center bg-[#030303]">
          <div className="h-10 w-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#A1A1AA]">Syncing configurations...</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activeTab="admin-problems">
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full select-none flex-1 flex flex-col min-h-0">
        
        {/* Editor Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1F23]/80 pb-6 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.history.pushState(null, '', '/admin/problems')}
              className="p-2 rounded-lg bg-[#0D0D11] border border-[#1F1F23] text-[#A1A1AA] hover:text-white transition-all hover:border-indigo-500/20"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <ShieldAlert size={14} className="text-indigo-400" />
                <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-widest">
                  {isEdit ? 'Modify Challenge Config' : 'Register New Challenge'}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                {isEdit ? `Edit: ${formData.title}` : 'Create Challenge'}
              </h1>
            </div>
          </div>

          <button
            onClick={handleSaveProblem}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all text-xs font-bold shadow-md shadow-indigo-600/10 shrink-0"
          >
            <Save size={15} />
            Save Configurations
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#1F1F23] shrink-0">
          {[
            { id: 'details', label: 'Details', icon: ListPlus },
            { id: 'description', label: 'Description', icon: FileText },
            { id: 'templates', label: 'Templates', icon: Code2, hide: formData.problem_type !== 'DSA' },
            { id: 'spj', label: 'Special Judge', icon: Cpu, hide: formData.problem_type !== 'DSA' },
            { id: 'testcases', label: 'Test Case Manager', icon: Database, hide: !['DSA', 'SQL'].includes(formData.problem_type) }
          ].map(tab => {
            if (tab.hide) return null;
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'border-indigo-500 text-white'
                    : 'border-transparent text-[#A1A1AA] hover:text-white hover:border-[#1F1F23]'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Workspace views based on activeTab */}
        <div className="flex-1 overflow-y-auto bg-[#0A0A0C]/90 border border-[#1F1F23] rounded-2xl p-6 min-h-0 flex flex-col">
          
          {/* TAB 1: DETAILS */}
          {activeTab === 'details' && (
            <div className="space-y-6 max-w-4xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Display ID (Display Slug)</label>
                  <input
                    type="text"
                    value={formData._id}
                    onChange={(e) => handleInputChange('_id', e.target.value)}
                    placeholder="e.g. 1001 or two-sum"
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Challenge Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="e.g. Subarray Sum Equals K"
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Difficulty Level</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => handleInputChange('difficulty', e.target.value)}
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Mid">Mid</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Problem Core Category</label>
                  <select
                    value={formData.problem_type}
                    onChange={(e) => handleInputChange('problem_type', e.target.value)}
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="DSA">DSA Coding</option>
                    <option value="SQL">Database SQL</option>
                    <option value="OS">Operating Systems</option>
                    <option value="CN">Computer Networks</option>
                    <option value="Viva">Viva Mentor Session</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Source (Attribution)</label>
                  <input
                    type="text"
                    value={formData.source}
                    onChange={(e) => handleInputChange('source', e.target.value)}
                    placeholder="e.g. LeetCode 121"
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              {formData.problem_type === 'DSA' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Time Limit (ms)</label>
                    <input
                      type="number"
                      value={formData.time_limit}
                      onChange={(e) => handleInputChange('time_limit', parseInt(e.target.value) || 1000)}
                      className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Memory Limit (MB)</label>
                    <input
                      type="number"
                      value={formData.memory_limit}
                      onChange={(e) => handleInputChange('memory_limit', parseInt(e.target.value) || 256)}
                      className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              {/* Tags Editor */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block">Challenge Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map(tag => (
                    <span 
                      key={tag} 
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 rounded-md text-[10px] font-extrabold"
                    >
                      {tag}
                      <button 
                        type="button" 
                        onClick={() => removeTag(tag)}
                        className="text-[#A1A1AA] hover:text-white font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Type tag and press enter"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2 outline-none focus:border-indigo-500 transition-colors flex-1"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-3.5 py-2 bg-[#111114] hover:bg-[#151518] text-xs font-bold text-white border border-[#1F1F23] rounded-lg transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex gap-6 border-t border-[#1F1F23] pt-6 max-w-md">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.visible}
                    onChange={(e) => handleInputChange('visible', e.target.checked)}
                    className="rounded border-[#1F1F23] bg-[#111114] text-indigo-600 focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">Publish Visibility</p>
                    <p className="text-[10px] text-[#A1A1AA] font-semibold">Make challenge accessible in public lobby</p>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.share_submission}
                    onChange={(e) => handleInputChange('share_submission', e.target.checked)}
                    className="rounded border-[#1F1F23] bg-[#111114] text-indigo-600 focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">Share Submissions</p>
                    <p className="text-[10px] text-[#A1A1AA] font-semibold">Permit users to view peer submissions</p>
                  </div>
                </label>
              </div>

            </div>
          )}

          {/* TAB 2: DESCRIPTION */}
          {activeTab === 'description' && (
            <div className="space-y-5 max-w-4xl flex-1 flex flex-col">
              <div className="space-y-1.5 flex-1 min-h-[160px] flex flex-col">
                <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block shrink-0">Problem Statement Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Paste details/markdown of problem statement here..."
                  className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors flex-1 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1 min-h-[120px]">
                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block shrink-0">Input Constraints Specification</label>
                  <textarea
                    value={formData.input_description}
                    onChange={(e) => handleInputChange('input_description', e.target.value)}
                    placeholder="Describe inputs..."
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors flex-1 resize-none"
                  />
                </div>

                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block shrink-0">Output Limits Specification</label>
                  <textarea
                    value={formData.output_description}
                    onChange={(e) => handleInputChange('output_description', e.target.value)}
                    placeholder="Describe outputs..."
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors flex-1 resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 flex-1 min-h-[100px]">
                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block shrink-0">Constraints Text block</label>
                  <textarea
                    value={formData.constraints}
                    onChange={(e) => handleInputChange('constraints', e.target.value)}
                    placeholder="e.g. 1 <= nums.length <= 10^5"
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors flex-1 resize-none"
                  />
                </div>

                <div className="space-y-1.5 flex flex-col">
                  <label className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider block shrink-0">Hint Content block</label>
                  <textarea
                    value={formData.hint}
                    onChange={(e) => handleInputChange('hint', e.target.value)}
                    placeholder="Leave tips for solving here..."
                    className="w-full bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3.5 py-2.5 outline-none focus:border-indigo-500 transition-colors flex-1 resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CODE TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="flex-1 flex flex-col min-h-0 space-y-4">
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[10px] uppercase font-bold text-[#A1A1AA] tracking-wider">Select Lang Template to Edit:</span>
                <select
                  value={selectedTemplateLanguage}
                  onChange={(e) => setSelectedTemplateLanguage(e.target.value)}
                  className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3 py-1.5 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  {formData.languages.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>

                {selectedTemplateLanguage && (
                  <label className="flex items-center gap-2 cursor-pointer ml-4">
                    <input
                      type="checkbox"
                      checked={!!formData.template[selectedTemplateLanguage]}
                      onChange={(e) => {
                        const updatedTemplate = { ...formData.template };
                        if (e.target.checked) {
                          // Initialize default template if empty
                          const matchedLang = languagesList.find(l => l.name === selectedTemplateLanguage);
                          updatedTemplate[selectedTemplateLanguage] = matchedLang?.config?.template || '// Write code template';
                        } else {
                          delete updatedTemplate[selectedTemplateLanguage];
                        }
                        handleInputChange('template', updatedTemplate);
                      }}
                      className="rounded border-[#1F1F23] bg-[#111114] text-indigo-600 focus:ring-0 w-3.5 h-3.5"
                    />
                    <span className="text-xs font-bold text-white">{selectedTemplateLanguage} Enabled</span>
                  </label>
                )}
              </div>

              {selectedTemplateLanguage && formData.template[selectedTemplateLanguage] !== undefined ? (
                <div className="flex-1 border border-[#1F1F23] rounded-xl overflow-hidden min-h-[300px]">
                  <Editor
                    height="100%"
                    theme="vs-dark"
                    language={selectedTemplateLanguage.toLowerCase() === 'python3' ? 'python' : selectedTemplateLanguage.toLowerCase()}
                    value={formData.template[selectedTemplateLanguage] || ''}
                    onChange={(val) => {
                      const updatedTemplate = { ...formData.template };
                      updatedTemplate[selectedTemplateLanguage] = val;
                      handleInputChange('template', updatedTemplate);
                    }}
                    options={{
                      fontSize: 12,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      tabSize: 4
                    }}
                  />
                </div>
              ) : (
                <div className="flex-grow flex items-center justify-center border border-dashed border-[#1F1F23] rounded-xl text-xs text-[#A1A1AA] py-20 bg-[#111114]/20">
                  Select a language and check the checkbox to configure a template.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SPECIAL JUDGE */}
          {activeTab === 'spj' && (
            <div className="flex-1 flex flex-col min-h-0 space-y-4">
              <div className="flex items-center justify-between shrink-0">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.spj}
                    onChange={(e) => handleInputChange('spj', e.target.checked)}
                    className="rounded border-[#1F1F23] bg-[#111114] text-indigo-600 focus:ring-0 w-4 h-4"
                  />
                  <div>
                    <span className="text-xs font-bold text-white">Enable Special Judge (SPJ) Mode</span>
                    <span className="text-[10px] text-[#A1A1AA] block font-semibold">Allows C++ or Python validation scripts to grade complex layouts</span>
                  </div>
                </label>

                {formData.spj && (
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase font-bold text-[#A1A1AA]">SPJ Engine:</span>
                    <select
                      value={formData.spj_language}
                      onChange={(e) => handleInputChange('spj_language', e.target.value)}
                      className="bg-[#111114] border border-[#1F1F23] rounded-lg text-xs text-white px-3 py-1.5 outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                      {spjLanguagesList.map(lang => (
                        <option key={lang.name} value={lang.name}>{lang.name}</option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={compilingSpj}
                      onClick={handleCompileSpj}
                      className="px-3.5 py-1.5 bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/20 hover:bg-[#6366F1]/20 rounded-lg text-xs font-bold transition-all disabled:opacity-40"
                    >
                      {compilingSpj ? 'Compiling...' : 'Compile SPJ Code'}
                    </button>
                  </div>
                )}
              </div>

              {formData.spj ? (
                <div className="flex-1 border border-[#1F1F23] rounded-xl overflow-hidden min-h-[300px] flex flex-col">
                  <div className="flex-grow">
                    <Editor
                      height="100%"
                      theme="vs-dark"
                      language={formData.spj_language?.toLowerCase() === 'python' ? 'python' : 'cpp'}
                      value={formData.spj_code}
                      onChange={(val) => handleInputChange('spj_code', val)}
                      options={{
                        fontSize: 12,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        tabSize: 4
                      }}
                    />
                  </div>
                  <div className="bg-[#0D0D11] border-t border-[#1F1F23] px-4 py-2 flex items-center justify-between text-[10px] font-bold text-[#A1A1AA]">
                    <span>Current Compile Status:</span>
                    <span className={`px-2 py-0.5 rounded border ${
                      formData.spj_compile_ok 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {formData.spj_compile_ok ? 'COMPILED OK' : 'PENDING COMPILATION'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex-grow flex items-center justify-center border border-dashed border-[#1F1F23] rounded-xl text-xs text-[#A1A1AA] py-20 bg-[#111114]/20">
                  Toggle the SPJ mode checkbox to enable and author custom judge validators.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: TEST CASES */}
          {activeTab === 'testcases' && (
            <div className="flex-grow flex flex-col min-h-0 space-y-4">
              <div className="flex items-center justify-between shrink-0">
                <div className="flex bg-[#111114] border border-[#1F1F23] rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setTestCaseMode('native')}
                    className={`px-4 py-1.5 rounded-md text-[10px] uppercase font-bold tracking-wider transition-all ${
                      testCaseMode === 'native'
                        ? 'bg-[#1F1F23] text-white'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    Native Worksheet
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestCaseMode('zip')}
                    className={`px-4 py-1.5 rounded-md text-[10px] uppercase font-bold tracking-wider transition-all ${
                      testCaseMode === 'zip'
                        ? 'bg-[#1F1F23] text-white'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    Zip Upload
                  </button>
                </div>

                {testCaseMode === 'native' && (
                  <button
                    type="button"
                    onClick={addTestCase}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-600/10"
                  >
                    <Plus size={14} />
                    Add Worksheet Pair
                  </button>
                )}
              </div>

              {testCaseMode === 'zip' ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 border border-dashed border-[#1F1F23] rounded-2xl bg-[#0D0D11]/30">
                  <CloudUpload size={40} className="text-[#A1A1AA] mb-4 animate-bounce" />
                  <p className="text-xs text-white font-bold mb-1">Upload TestCase Zip Archive</p>
                  <p className="text-[10px] text-[#A1A1AA] font-bold max-w-sm text-center leading-relaxed mb-6">
                    Archive should contain matched inputs/outputs with extensions like .in and .out (e.g. 1.in, 1.out, 2.in, 2.out).
                  </p>

                  <div className="flex items-center gap-3">
                    <label className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer shadow-md shadow-indigo-600/10">
                      {uploadingZip ? 'Uploading...' : 'Choose Zip File'}
                      <input
                        type="file"
                        accept=".zip"
                        disabled={uploadingZip}
                        onChange={handleZipUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {formData.test_case_id && (
                    <div className="mt-6 p-4 rounded-xl bg-[#111114]/80 border border-[#1F1F23] text-[10px] font-bold text-[#A1A1AA] space-y-1 w-full max-w-md">
                      <div className="flex justify-between">
                        <span>Database Token:</span>
                        <span className="text-white font-mono">{formData.test_case_id}</span>
                      </div>
                      <div className="flex justify-between border-t border-[#1F1F23] pt-1.5 mt-1.5">
                        <span>Total Test Cases Uploaded:</span>
                        <span className="text-white font-mono">{formData.test_case_score.length} cases</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-grow overflow-y-auto space-y-4 pr-1">
                  {testCaseList.map((tc, idx) => (
                    <div key={idx} className="p-4 bg-[#111114]/40 border border-[#1F1F23] rounded-xl relative group">
                      <button
                        type="button"
                        onClick={() => deleteTestCase(idx)}
                        className="absolute top-4 right-4 p-2 rounded-lg bg-[#0D0D11] border border-[#1F1F23] text-[#A1A1AA] hover:text-rose-400 hover:border-rose-500/20 transition-all"
                      >
                        <Trash2 size={13} />
                      </button>

                      <div className="text-[10px] font-black text-indigo-400 uppercase tracking-wider mb-3">Worksheet Pair #{idx + 1}</div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA]">Worksheet Input</label>
                          <textarea
                            value={tc.input}
                            onChange={(e) => handleTestCaseChange(idx, 'input', e.target.value)}
                            placeholder="e.g. 5\n1 2 3 4 5"
                            rows={3}
                            className="w-full bg-[#0D0D11] border border-[#1F1F23] rounded-lg text-xs text-white p-2.5 outline-none focus:border-indigo-500 transition-colors resize-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA]">Expected Output</label>
                          <textarea
                            value={tc.output}
                            onChange={(e) => handleTestCaseChange(idx, 'output', e.target.value)}
                            placeholder="e.g. 15"
                            rows={3}
                            className="w-full bg-[#0D0D11] border border-[#1F1F23] rounded-lg text-xs text-white p-2.5 outline-none focus:border-indigo-500 transition-colors resize-none"
                          />
                        </div>
                      </div>

                      {formData.rule_type === 'OI' && (
                        <div className="mt-3 max-w-[120px] space-y-1">
                          <label className="text-[9px] uppercase font-bold text-[#A1A1AA]">Case Score Weight</label>
                          <input
                            type="number"
                            value={tc.score || '10'}
                            onChange={(e) => handleTestCaseChange(idx, 'score', e.target.value)}
                            className="w-full bg-[#0D0D11] border border-[#1F1F23] rounded-lg text-xs text-white px-3 py-1.5 outline-none focus:border-indigo-500"
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  {testCaseList.length === 0 && (
                    <div className="flex-grow flex items-center justify-center border border-dashed border-[#1F1F23] rounded-xl text-xs text-[#A1A1AA] py-20 bg-[#111114]/20">
                      No Native Worksheet test cases created. Click the button to add.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </AdminLayout>
  );
}
