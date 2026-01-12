import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
 persist(
  (set, get) => ({
   user: null,
   token: null,
   isAuthenticated: false,
   isLoading: true,

   login: (user, token) => set({
    user,
    token,
    isAuthenticated: true,
    isLoading: false
   }),

   logout: () => {
    set({
     user: null,
     token: null,
     isAuthenticated: false,
     isLoading: false
    });
   },

   updateUser: (userData) => set((state) => ({
    user: { ...state.user, ...userData }
   })),

   setLoading: (isLoading) => set({ isLoading }),

   checkAuth: async () => {
    const { token } = get();
    if (!token) {
     set({ isLoading: false, isAuthenticated: false });
     return;
    }

    try {
     const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
     });

     if (res.ok) {
      const data = await res.json();
      set({ user: data.user, isAuthenticated: true, isLoading: false });
     } else {
      set({ user: null, token: null, isAuthenticated: false, isLoading: false });
     }
    } catch (error) {
     set({ isLoading: false });
    }
   },
  }),
  {
   name: 'auth-storage',
   partialize: (state) => ({ token: state.token }),
  }
 )
);
