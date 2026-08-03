import * as XLSX from 'xlsx';
import { GPSHistoryItem } from '../types/vehicle';
import { formatDate } from './format';

interface VehicleInfo {
  Id: number;
  Plate: string;
  BrandName?: string;
}

export const exportGPSHistory = (data: any[], vehicles: any[]) => {
  if (!data || data.length === 0) {
    alert('Không có dữ liệu để xuất!');
    return;
  }

  const vehicleMap: Record<number, any> = {};
  vehicles.forEach(v => { vehicleMap[v.Id] = v; });

  // Tạo dữ liệu Excel từ dữ liệu đã gom nhóm
  const excelData = data.map(item => {
    const vehicle = vehicleMap[item.vehicleId];
    return {
      'Plate': vehicle?.Plate || `Xe ${item.vehicleId}`,
      'From': item.startTime ? new Date(item.startTime).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }) : '---',
      'To': item.endTime ? new Date(item.endTime).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }) : '---',
      'Address': item.address || '---',
      'Số điểm': item.count || 1,
    };
  });

  // Sắp xếp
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
    { wch: 12 }, // Số điểm
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'GPS Data');
  
  const fileName = `GPS_Data_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};