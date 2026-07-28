import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import Layout from './components/common/Layout';
import DashboardPage from './pages/DashboardPage';
import VehiclesPage from './pages/VehiclesPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import { useAppStore } from './store/appStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const AppContent: React.FC = () => {
  const { currentPage } = useAppStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'vehicles':
        return <VehiclesPage />;
      case 'live-tracking':
        return <LiveTrackingPage />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded-xl border border-[#D9E2EC]">
            <div className="w-16 h-16 bg-[#F6F8FB] rounded-full flex items-center justify-center mb-3">
              <span className="text-2xl">🚧</span>
            </div>
            <p className="text-[#4B5563] font-medium">Đang phát triển</p>
            <p className="text-sm text-[#9CA3AF] mt-1">Tính năng này sẽ sớm được cập nhật</p>
          </div>
        );
    }
  };

  return <Layout>{renderPage()}</Layout>;
};

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default App;