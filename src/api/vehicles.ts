import apiClient from './client';
import { VehiclesResponse, GPSHistoryResponse } from '../types/vehicle';

export const vehiclesApi = {
  // API 1: Lấy danh sách xe
  getVehicles: async (): Promise<VehiclesResponse> => {
    const response = await apiClient.get<VehiclesResponse>('/getvehicles');
    return response.data;
  },

  // API 3: Lịch sử GPS
  getVehicleHistory: async (id: number, from: string, to: string): Promise<GPSHistoryResponse> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await apiClient.get<GPSHistoryResponse>('/getvehiclehistory', {
        params: { id, from, to },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response.data;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  },

  // API 2: Trạng thái GPS
  getVehicleStatusById: async (id: number): Promise<any> => {
    const response = await apiClient.get('/getvehiclestatuses', {
      params: { id, ticks: 0 }
    });
    return response.data;
    
  },

    // API 2b: Lấy trạng thái GPS tức thời (theo plate)
  getVehicleStatusByPlate: async (plate: string): Promise<any> => {
    const response = await apiClient.get('/GetVehicleStatus', {
      params: { plate }
    });
    return response.data;
  },
};