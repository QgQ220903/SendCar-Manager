import React from 'react';
import { Vehicle } from '../../types/vehicle';
import { formatDate, formatNumber } from '../../utils/format';
import { Calendar, Gauge, Fuel, Users, Tag } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle }) => {
  return (
    <div className="group bg-white rounded-xl border border-gray-200/80 p-5 hover:border-[#2A7DE1]/30 hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-[#0A1628]">{vehicle.Plate}</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E8F0FE] text-[#2A7DE1]">
              {vehicle.VehicleTypeName || 'Xe'}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-sm text-gray-500">{vehicle.BrandName || 'Không xác định'}</p>
            {vehicle.ProductYear && (
              <>
                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                <p className="text-sm text-gray-400">{vehicle.ProductYear}</p>
              </>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">ID</p>
          <p className="text-sm font-medium text-gray-600">#{vehicle.Id}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Nhóm</p>
            <p className="text-sm font-medium text-gray-700 truncate">{vehicle.GroupName || '---'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Tốc độ tối đa</p>
            <p className="text-sm font-medium text-gray-700">{formatNumber(vehicle.MaxSpeed)} km/h</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Fuel className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Nhiên liệu</p>
            <p className="text-sm font-medium text-gray-700">{vehicle.FuelPer100km || '---'} L/100km</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Đăng ký</p>
            <p className="text-sm font-medium text-gray-700">{formatDate(vehicle.RegisterDate)}</p>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
        <span className="text-gray-400 truncate">VIN: {vehicle.Vin || '---'}</span>
        <span className="text-gray-400">{vehicle.ActualPlate || vehicle.Plate}</span>
      </div>
    </div>
  );
};

export default VehicleCard;