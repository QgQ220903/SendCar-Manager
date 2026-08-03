import apiClient from './client';
import { VehiclesResponse, GPSHistoryResponse } from '../types/vehicle';

// ✅ Thêm type cho Vehicle Status
export interface VehicleStatusResponse {
  Data: {
    Id: number;
    GpsTime: string;
    SysTime: string;
    X: number;
    Y: number;
    Status: number;
    Speed: number;
    Heading: number;
    EventId: number;
    Distance: number;
    Driver: string;
    LicenseNo: string;
    Sensors: Array<{ SensorTypeId: number; Value: number }>;
    Address: string;
    Url: string;
    ContainerId?: string;
    ContainerName?: string;
    ContainerSerial?: string;
  }[];
}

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

  // API 2: Lấy trạng thái GPS tức thời (theo id)
  getVehicleStatus: async (id: number): Promise<VehicleStatusResponse> => {
    const response = await apiClient.get<VehicleStatusResponse>('/getvehiclestatuses', {
      params: { id, ticks: 0 }
    });
    return response.data;
  },

  // API 2b: Lấy trạng thái GPS tức thời (theo plate)
  getVehicleStatusByPlate: async (plate: string): Promise<VehicleStatusResponse> => {
    const response = await apiClient.get<VehicleStatusResponse>('/GetVehicleStatus', {
      params: { plate }
    });
    return response.data;
  },
};