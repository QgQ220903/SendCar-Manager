import apiClient from './client';
import { VehiclesResponse, VehicleStatusResponse } from '../types/vehicle';

export const vehiclesApi = {
  // API 1: Lấy danh sách xe
  getVehicles: async (): Promise<VehiclesResponse> => {
    const response = await apiClient.get<VehiclesResponse>('/getvehicles');
    return response.data;
  },

  // API 2a: Lấy trạng thái GPS của xe (theo plate)
  getVehicleStatus: async (plate: string): Promise<VehicleStatusResponse> => {
    const response = await apiClient.get<VehicleStatusResponse>('/GetVehicleStatus', {
      params: { plate }
    });
    return response.data;
  },

  // API 2b: Lấy trạng thái GPS của xe (theo id) - RECOMMENDED
  getVehicleStatusById: async (id: number): Promise<VehicleStatusResponse> => {
    const response = await apiClient.get<VehicleStatusResponse>('/getvehiclestatuses', {
      params: { id, ticks: 0 }
    });
    return response.data;
  },
};