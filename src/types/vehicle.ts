// Types cho API 1 - Danh sách xe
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

// Types cho API 2 - Trạng thái GPS
export interface SensorData {
  SensorTypeId: number;
  Value: number;
}

export interface VehicleStatus {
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
  Sensors: SensorData[];
  Address: string;
  Url: string;
  ContainerId?: string;
  ContainerName?: string;
  ContainerSerial?: string;
}

// Response wrapper
export interface ApiResponse<T> {
  Data: T[];
}

export type VehiclesResponse = ApiResponse<Vehicle>;
export type VehicleStatusResponse = ApiResponse<VehicleStatus>;