import { create } from 'zustand';
import api from '../utils/api';

const useProblemsStore = create((set, get) => ({
  problems: [],
  total: 0,
  loading: false,
  error: null,
  offset: 0,
  limit: 15,
  filters: {
    difficulty: '',
    keyword: '', // search query
    tag: '',
  },

  fetchProblems: async (customOffset = null) => {
    const { limit, filters } = get();
    const activeOffset = customOffset !== null ? customOffset : get().offset;
    
    set({ loading: true, error: null });
    try {
      const searchParams = {};
      if (filters.difficulty) searchParams.difficulty = filters.difficulty;
      if (filters.keyword) searchParams.keyword = filters.keyword;
      if (filters.tag) searchParams.tag = filters.tag;

      const data = await api.getProblemList(activeOffset, limit, searchParams);
      
      set({
        problems: data.results || [],
        total: data.total || 0,
        offset: activeOffset,
        loading: false,
      });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  setFilter: (key, value) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value,
      },
    }));
    // Reset offset to 0 and re-fetch for new filters
    get().fetchProblems(0);
  },

  resetFilters: () => {
    set({
      filters: {
        difficulty: '',
        keyword: '',
        tag: '',
      },
    });
    get().fetchProblems(0);
  },

  setPage: (pageIndex) => {
    const { limit } = get();
    const newOffset = pageIndex * limit;
    get().fetchProblems(newOffset);
  },
}));

export default useProblemsStore;
