import * as XLSX from 'xlsx';
import { GPSHistoryItem } from '../types/vehicle';
import { formatDate } from './format';

interface VehicleInfo {
  Id: number;
  Plate: string;
  BrandName?: string;
}

export const exportGPSHistory = (data: GPSHistoryItem[], vehicles: VehicleInfo[]) => {
  if (!data || data.length === 0) {
    alert('Không có dữ liệu để xuất!');
    return;
  }

  const vehicleMap: Record<number, VehicleInfo> = {};
  vehicles.forEach(v => { vehicleMap[v.Id] = v; });

  // Tạo dữ liệu Excel
  const excelData = data.map(item => {
    const vehicle = vehicleMap[item.Id];
    return {
      'Plate': vehicle?.Plate || `Xe ${item.Id}`,
      'From': item.GpsTime ? formatDate(item.GpsTime) : '---',
      'To': item.SysTime ? formatDate(item.SysTime) : '---',
      'Address': item.Address || '---',
    };
  });

  // Sắp xếp theo Plate và thời gian
  excelData.sort((a, b) => {
    if (a.Plate !== b.Plate) return a.Plate.localeCompare(b.Plate);
    return a.From.localeCompare(b.From);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(excelData);

  ws['!cols'] = [
    { wch: 16 }, // Plate
    { wch: 22 }, // From
    { wch: 22 }, // To
    { wch: 50 }, // Address
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'GPS Data');
  
  const fileName = `GPS_Data_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};