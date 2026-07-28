import { useQuery } from '@tanstack/react-query';
import { vehiclesApi } from '../api/vehicles';
import { useAppStore } from '../store/appStore';

export const useVehicleStatus = (vehicleId: number | null) => {
  const { selectedApiKey } = useAppStore();

  return useQuery({
    queryKey: ['vehicleStatus', vehicleId, selectedApiKey],
    queryFn: () => {
      if (!vehicleId) throw new Error('No vehicle selected');
      return vehiclesApi.getVehicleStatusById(vehicleId);
    },
    enabled: !!vehicleId,
    staleTime: 30 * 1000,
    refetchInterval: 30000,
    retry: 2,
  });
};