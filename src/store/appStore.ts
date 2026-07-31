import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ApiKeyType = 'FENC' | 'POLYTEX';

interface AppState {
  // API Key
  selectedApiKey: ApiKeyType;
  setSelectedApiKey: (key: ApiKeyType) => void;
  
  // Sidebar
  sidebarOpen: boolean;
  currentPage: string;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setCurrentPage: (page: string) => void;
}

// Lấy API key mặc định từ env
const getDefaultApiKey = (): ApiKeyType => {
  const defaultKey = import.meta.env.VITE_API_KEY_DEFAULT;
  if (defaultKey === 'POLYTEX') return 'POLYTEX';
  return 'FENC';
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // API Key
      selectedApiKey: getDefaultApiKey(),
      setSelectedApiKey: (key: ApiKeyType) => set({ selectedApiKey: key }),
      
      // Sidebar
      sidebarOpen: true,
      currentPage: 'gps-history',
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setCurrentPage: (page: string) => set({ currentPage: page }),
    }),
    {
      name: 'app-storage',
    }
  )
);