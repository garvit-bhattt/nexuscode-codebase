import { create } from 'zustand';
import api from '../utils/api';
import { mapResultStatus } from '../utils/statusConfig';

const LANGUAGE_MAP_FE_TO_BE = {
  'python3': 'Python3',
  'cpp': 'C++',
  'java': 'Java',
  'javascript': 'JavaScript',
  'sql': 'SQL'
};

const useWorkspaceStore = create((set, get) => ({
  activeProblem: null,
  sourceCode: '',
  selectedLanguage: 'cpp',
  loading: false,
  error: null,
  
  // Submission & Telemetry
  submissionId: null,
  submissionDetails: null,
  gradingStatus: 'idle', // idle | compiling | running | finished
  gradingResult: null,   // Accepted | Wrong Answer | TLE | CE

  loadProblem: async (problemId, contestId = null) => {
    set({ loading: true, error: null, activeProblem: null });
    try {
      let data;
      if (contestId) {
        data = await api.getContestProblem(problemId, contestId);
      } else {
        data = await api.getProblem(problemId);
      }
      // Load standard template code depending on the languages list
      const feLang = get().selectedLanguage;
      const beLang = LANGUAGE_MAP_FE_TO_BE[feLang] || feLang;
      const template = data.template?.[beLang] || data.template?.[feLang] || '// Type your code here...';
      
      set({ 
        activeProblem: data, 
        sourceCode: template,
        loading: false 
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  setSourceCode: (code) => set({ sourceCode: code }),
  
  setLanguage: (lang) => {
    set({ selectedLanguage: lang });
    const { activeProblem } = get();
    if (activeProblem) {
      const beLang = LANGUAGE_MAP_FE_TO_BE[lang] || lang;
      const template = activeProblem.template?.[beLang] || activeProblem.template?.[lang] || '';
      if (template) {
        set({ sourceCode: template });
      }
    }
  },

  resetCode: () => {
    const { activeProblem, selectedLanguage } = get();
    if (activeProblem) {
      const beLang = LANGUAGE_MAP_FE_TO_BE[selectedLanguage] || selectedLanguage;
      const template = activeProblem.template?.[beLang] || activeProblem.template?.[selectedLanguage] || '// Type your code here...';
      set({ sourceCode: template });
    }
  },

  submitSolution: async () => {
    const { activeProblem, sourceCode, selectedLanguage } = get();
    if (!activeProblem) throw new Error('No active problem loaded');

    set({ 
      gradingStatus: 'compiling', 
      gradingResult: null, 
      submissionId: null, 
      submissionDetails: null 
    });

    try {
      const beLang = LANGUAGE_MAP_FE_TO_BE[selectedLanguage] || selectedLanguage;
      const data = {
        problem_id: activeProblem.id,
        language: beLang,
        code: sourceCode
      };

      const urlParams = new URLSearchParams(window.location.search);
      const contestId = urlParams.get('contestId');
      if (contestId) {
        data.contest_id = parseInt(contestId, 10);
      } else if (activeProblem.contest) {
        data.contest_id = activeProblem.contest;
      }

      const res = await api.submitCode(data);
      const subId = res.submission_id;
      set({ submissionId: subId });

      // Begin polling the submission endpoint (fallback if WS connection is idle)
      get().pollSubmissionStatus(subId);
      return subId;
    } catch (err) {
      set({ gradingStatus: 'idle', error: err.message });
      throw err;
    }
  },

  pollSubmissionStatus: async (subId) => {
    let attempts = 0;
    const maxAttempts = 30; // 30 seconds limit

    const interval = setInterval(async () => {
      attempts++;
      try {
        const details = await api.getSubmission(subId);
        // backend status codes: 0 = Accepted, -1 = WA, -2 = TLE, etc., or dynamic status strings
        const resultStatus = details.result; // e.g. status code or string
        
        // Check if finished compiling/grading
        // Result code 6 or 7 often stands for compiling/pending; 0 and negatives are termination states
        if (resultStatus !== 6 && resultStatus !== 7 && attempts < maxAttempts) {
          clearInterval(interval);
          set({
            submissionDetails: details,
            gradingStatus: 'finished',
            gradingResult: mapResultStatus(resultStatus)
          });
        } else {
          set({ 
            submissionDetails: details,
            gradingStatus: resultStatus === 6 ? 'compiling' : 'running'
          });
        }
      } catch (err) {
        console.error('Error polling submission details', err);
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        set({ gradingStatus: 'idle', error: 'Submission grading timeout' });
      }
    }, 1000);
  },

  customInput: '',
  setCustomInput: (input) => set({ customInput: input }),

  runCodeWithCustomInput: async () => {
    const { activeProblem, sourceCode, selectedLanguage, customInput } = get();
    if (!activeProblem) throw new Error('No active problem loaded');

    set({ 
      gradingStatus: 'running', 
      gradingResult: null, 
      submissionId: null, 
      submissionDetails: null,
      error: null
    });

    try {
      const beLang = LANGUAGE_MAP_FE_TO_BE[selectedLanguage] || selectedLanguage;
      const data = {
        problem_id: activeProblem.id,
        language: beLang,
        code: sourceCode,
        input: customInput
      };

      const res = await api.runCode(data);
      if (res && res.status === 'success') {
        set({
          gradingStatus: 'finished',
          gradingResult: res.result === 0 ? 'Accepted' : mapResultStatus(res.result),
          submissionDetails: {
            result: res.result,
            statistic_info: {
              time_cost: res.cpu_time,
              memory_cost: res.memory,
              err_info: res.error,
              user_output: res.output
            }
          }
        });
      } else {
        throw new Error(res?.error || 'Execution failed');
      }
    } catch (err) {
      set({ gradingStatus: 'idle', error: err.message });
      throw err;
    }
  }
}));

export default useWorkspaceStore;
