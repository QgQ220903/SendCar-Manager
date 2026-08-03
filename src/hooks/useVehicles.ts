import { useQuery } from '@tanstack/react-query';
import { vehiclesApi } from '../api/vehicles';
import { useAppStore } from '../store/appStore';

export const useVehicles = () => {
  const { selectedApiKey } = useAppStore();

  return useQuery({
    queryKey: ['vehicles', selectedApiKey],
    queryFn: vehiclesApi.getVehicles,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};