// API 1: Danh sách xe
export interface Vehicle {
  Id: number;
  Plate: string;
  ActualPlate: string;
  GroupId: number;
  GroupName: string;
  VehicleTypeId: number;
  VehicleTypeName: string;
  Capacity?: number;
  Vin?: string;
  BrandName?: string;
  ProductYear?: string;
  RegisterDate?: string;
  NextRegisterDate?: string;
  MaxSpeed: number;
  FuelPer100km: number;
  FuelPerIdleHour: number;
  FuelPerIgnitionHour: number;
  EmissionsHour: number;
}

// API 3: Lịch sử GPS
export interface GPSHistoryItem {
  Id: number;
  GpsTime: string;
  SysTime: string;
  X: number;
  Y: number;
  Status: number;
  Speed: number;
  Heading: number;
  Address: string;
  Distance: number;
  DriverName: string;
  LicenseNo: string;
  Sensors: any[];
  Plate?: string;
}

export interface ApiResponse<T> {
  Data: T[];
}

export type VehiclesResponse = ApiResponse<Vehicle>;
export type GPSHistoryResponse = ApiResponse<GPSHistoryItem>;