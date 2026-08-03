import { useQuery } from '@tanstack/react-query';
import { vehiclesApi } from '../api/vehicles';
import { useAppStore } from '../store/appStore';
import { GPSHistoryItem } from '../types/vehicle';

interface GPSQueryConfig {
  vehicleId: number;
  days: number[];
  month: number;
  year: number;
}

export const useGPSHistory = (configs: GPSQueryConfig[], shouldFetch: boolean = false) => {
  const { selectedApiKey } = useAppStore();

  return useQuery<GPSHistoryItem[]>({
    queryKey: ['gpsHistory', configs, selectedApiKey],
    queryFn: async () => {
      if (!configs || configs.length === 0) return [];

      const allResults: GPSHistoryItem[] = [];

      for (const config of configs) {
        for (const day of config.days) {
          try {
            const from = `${config.year}${String(config.month).padStart(2, '0')}${String(day).padStart(2, '0')}000000`;
            const to = `${config.year}${String(config.month).padStart(2, '0')}${String(day).padStart(2, '0')}235959`;
            
            const response = await vehiclesApi.getVehicleHistory(config.vehicleId, from, to);
            allResults.push(...response.Data);
          } catch (error) {
            console.error(`Failed to fetch GPS for vehicle ${config.vehicleId} on day ${day}:`, error);
          }
        }
      }

      allResults.sort((a, b) => new Date(a.GpsTime).getTime() - new Date(b.GpsTime).getTime());
      return allResults;
    },
    enabled: shouldFetch && configs.length > 0 && configs.some(c => c.days.length > 0),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};