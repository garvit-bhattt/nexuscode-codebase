import { create } from 'zustand';
import api from '../utils/api';

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,

  login: async (username, password) => {
    set({ loading: true, error: null });
    try {
      // 1. Authenticate session cookie
      await api.login(username, password);
      // 2. Fetch full profile details
      const profile = await api.getUserInfo();
      
      const { user: uDetails, ...profDetails } = profile;
      const mergedUser = { ...profDetails, ...uDetails };
      set({ 
        user: mergedUser, 
        isAuthenticated: true, 
        loading: false 
      });
      return mergedUser;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  register: async (registerData) => {
    set({ loading: true, error: null });
    try {
      await api.register(registerData);
      set({ loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await api.logout();
    } catch (err) {
      console.error('Logout request failed on server, cleaning local state', err);
    } finally {
      set({ 
        user: null, 
        isAuthenticated: false, 
        loading: false, 
        error: null 
      });
    }
  },

  checkSession: async () => {
    set({ loading: true });
    try {
      const profile = await api.getUserInfo();
      if (profile && profile.user) {
        const { user: uDetails, ...profDetails } = profile;
        const mergedUser = { ...profDetails, ...uDetails };
        set({ 
          user: mergedUser, 
          isAuthenticated: true, 
          loading: false 
        });
      } else {
        set({ user: null, isAuthenticated: false, loading: false });
      }
    } catch (err) {
      // Not logged in or expired session
      set({ user: null, isAuthenticated: false, loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
