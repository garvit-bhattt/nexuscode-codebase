import { create } from 'zustand';
import api from '../utils/api';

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

  loadProblem: async (problemId) => {
    set({ loading: true, error: null, activeProblem: null });
    try {
      const data = await api.getProblem(problemId);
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
          const mapResultStatus = (result) => {
            switch (result) {
              case 0: return 'Accepted';
              case -1: return 'Wrong Answer';
              case -2: return 'Compile Error';
              case 1:
              case 2: return 'Time Limit Exceeded';
              case 3: return 'Memory Limit Exceeded';
              case 4: return 'Runtime Error';
              case 5: return 'System Error';
              case 6: return 'Pending';
              case 7: return 'Judging';
              case 8: return 'Partially Accepted';
              default: return 'Failed';
            }
          };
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
  }
}));

export default useWorkspaceStore;
