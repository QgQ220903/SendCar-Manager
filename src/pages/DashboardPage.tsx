import React from 'react';
import { useVehicles } from '../hooks/useVehicles';
import { Truck, Activity, AlertTriangle, Clock, ArrowUp, ArrowDown, MoreVertical } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { data, isLoading } = useVehicles();
  const vehicles = data?.Data || [];

  const totalVehicles = vehicles.length;
  const totalGroups = new Set(vehicles.map(v => v.GroupId)).size;
  const brands = new Set(vehicles.map(v => v.BrandName)).size;

  const stats = [
    {
      label: 'Tổng số xe',
      value: totalVehicles,
      change: '+12%',
      trend: 'up',
      icon: Truck,
      color: 'primary'
    },
    {
      label: 'Nhóm xe',
      value: totalGroups,
      change: '+2%',
      trend: 'up',
      icon: Activity,
      color: 'green'
    },
    {
      label: 'Thương hiệu',
      value: brands,
      change: '0%',
      trend: 'neutral',
      icon: Clock,
      color: 'purple'
    },
    {
      label: 'Cảnh báo',
      value: 0,
      change: '-8%',
      trend: 'down',
      icon: AlertTriangle,
      color: 'red'
    },
  ];

  const colorClasses = {
    primary: 'bg-[#E8F0FE] text-[#2A7DE1]',
    green: 'bg-[#E6F7E6] text-[#22C55E]',
    purple: 'bg-[#F0EBFF] text-[#8B5CF6]',
    red: 'bg-[#FEE2E2] text-[#EF4444]',
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0A1628]">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Tổng quan về hệ thống quản lý phương tiện</p>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl border border-gray-200 p-5 hover:border-[#2A7DE1]/30 hover:shadow-md transition-all duration-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-[#0A1628] mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-3">
              {stat.trend === 'up' && <ArrowUp className="w-3.5 h-3.5 text-[#22C55E]" />}
              {stat.trend === 'down' && <ArrowDown className="w-3.5 h-3.5 text-[#EF4444]" />}
              <span className={`text-xs font-medium ${stat.trend === 'up' ? 'text-[#22C55E]' : stat.trend === 'down' ? 'text-[#EF4444]' : 'text-gray-500'}`}>
                {stat.change}
              </span>
              <span className="text-xs text-gray-400">so với tuần trước</span>
            </div>
          </div>
        ))}
      </div>

      {/* Vehicle List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-[#0A1628]">Danh sách xe</h2>
            <p className="text-xs text-gray-400 mt-0.5">Hiển thị 10 xe gần nhất</p>
          </div>
          <button className="text-sm text-[#2A7DE1] font-medium hover:text-[#1A6BC0] transition-colors">
            Xem tất cả
          </button>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-[#2A7DE1] rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-3 px-5 text-xs font-medium text-gray-500 uppercase tracking-wider">Biển số</th>
                  <th className="text-left py-3 px-5 text-xs font-medium text-gray-500 uppercase tracking-wider">Nhóm</th>
                  <th className="text-left py-3 px-5 text-xs font-medium text-gray-500 uppercase tracking-wider">Thương hiệu</th>
                  <th className="text-left py-3 px-5 text-xs font-medium text-gray-500 uppercase tracking-wider">Loại xe</th>
                  <th className="text-left py-3 px-5 text-xs font-medium text-gray-500 uppercase tracking-wider">Năm SX</th>
                  <th className="text-right py-3 px-5 text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {vehicles.slice(0, 10).map((vehicle) => (
                  <tr key={vehicle.Id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-5">
                      <span className="font-medium text-[#0A1628]">{vehicle.Plate}</span>
                    </td>
                    <td className="py-3 px-5 text-gray-600">{vehicle.GroupName || '---'}</td>
                    <td className="py-3 px-5 text-gray-600">{vehicle.BrandName || '---'}</td>
                    <td className="py-3 px-5">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs bg-[#E8F0FE] text-[#2A7DE1]">
                        {vehicle.VehicleTypeName || 'Xe'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-gray-500">{vehicle.ProductYear || '---'}</td>
                    <td className="py-3 px-5 text-right">
                      <button className="p-1 rounded hover:bg-gray-100 transition-colors">
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;