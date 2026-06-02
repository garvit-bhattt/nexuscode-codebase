import { create } from 'zustand';
import api from '../utils/api';

const useWorkspaceStore = create((set, get) => ({
  activeProblem: null,
  sourceCode: '',
  selectedLanguage: 'C++',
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
      const template = data.template?.[get().selectedLanguage] || '// Type your code here...';
      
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
    if (activeProblem?.template?.[lang]) {
      set({ sourceCode: activeProblem.template[lang] });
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
      const data = {
        problem_id: activeProblem.id,
        language: selectedLanguage,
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
          set({
            submissionDetails: details,
            gradingStatus: 'finished',
            gradingResult: resultStatus === 0 ? 'Accepted' : 'Failed'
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
