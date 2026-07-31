import apiClient from './client';
import { VehiclesResponse, GPSHistoryResponse } from '../types/vehicle';

export const vehiclesApi = {
  // API 1: Lấy danh sách xe
  getVehicles: async (): Promise<VehiclesResponse> => {
    const response = await apiClient.get<VehiclesResponse>('/getvehicles');
    return response.data;
  },

  // API 3: Lịch sử GPS (theo id)
  getVehicleHistory: async (id: number, from: string, to: string): Promise<GPSHistoryResponse> => {
    const response = await apiClient.get<GPSHistoryResponse>('/getvehiclehistory', {
      params: { id, from, to }
    });
    return response.data;
  },
};