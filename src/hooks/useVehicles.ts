import { useQuery } from '@tanstack/react-query';
import { vehiclesApi } from '../api/vehicles';
import { useAppStore } from '../store/appStore';

export const useVehicles = () => {
  const { selectedApiKey } = useAppStore();
  
  return useQuery({
    queryKey: ['vehicles', selectedApiKey], // Thêm selectedApiKey vào queryKey
    queryFn: vehiclesApi.getVehicles,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};