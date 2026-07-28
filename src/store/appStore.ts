import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ApiKeyType = 'FENC' | 'POLYTEX';

interface AppState {
  sidebarOpen: boolean;
  currentPage: string;
  selectedApiKey: ApiKeyType;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCurrentPage: (page: string) => void;
  setSelectedApiKey: (key: ApiKeyType) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      currentPage: 'dashboard',
      selectedApiKey: (import.meta.env.VITE_API_KEY_DEFAULT as ApiKeyType) || 'FENC',
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCurrentPage: (page) => set({ currentPage: page }),
      setSelectedApiKey: (key) => set({ selectedApiKey: key }),
    }),
    {
      name: 'app-storage', // lưu vào localStorage
    }
  )
);