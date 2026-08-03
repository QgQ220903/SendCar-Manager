import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import GPSHistoryPage from './pages/GPSHistoryPage';
import VehiclesPage from './pages/VehiclesPage';
import { useAppStore } from './store/appStore';
import Layout from './components/common/Layout';
import LiveTrackingPage from './pages/LiveTrackingPage';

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
      case 'vehicles':
        return <VehiclesPage />;
      case 'gps-history':
        return <GPSHistoryPage />;

      case 'live-tracking':
        return <LiveTrackingPage/>
      default:
        return <GPSHistoryPage />;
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