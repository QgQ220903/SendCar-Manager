import React, { useState, useEffect } from 'react';
import { useVehicles } from '../hooks/useVehicles';
import { useVehicleStatus } from '../hooks/useVehicleStatus';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  MapPin, 
  Gauge, 
  Clock, 
  User, 
  FileText, 
  AlertCircle,
  RefreshCw,
  Navigation,
  Truck,
  Thermometer,
  Fuel,
  Wifi,
  WifiOff,
  Play,
  Square,
  Eye,
  ChevronDown,
  ChevronUp,
  Activity,
  Database,
  Signal,
  Car,
  Info
} from 'lucide-react';
import { formatDate } from '../utils/format';
import { VehicleStatus } from '../types/vehicle';

// ==================== SUB-COMPONENTS ====================

// 1. Map Component
const MapComponent: React.FC<{ status: VehicleStatus | null; isLoading: boolean }> = ({ 
  status, 
  isLoading 
}) => {
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#F6F8FB] rounded-lg">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-[#D9E2EC] border-t-[#005BAA] rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm text-[#9CA3AF]">Đang tải vị trí...</p>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="h-full flex items-center justify-center bg-[#F6F8FB] rounded-lg">
        <div className="text-center">
          <div className="w-16 h-16 bg-[#E8F0FE] rounded-full flex items-center justify-center mx-auto mb-3">
            <MapPin className="w-8 h-8 text-[#005BAA]" />
          </div>
          <p className="text-sm font-medium text-[#1F2937]">Chọn xe để xem vị trí</p>
          <p className="text-xs text-[#9CA3AF] mt-1">Chọn một xe từ danh sách bên trên</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#F6F8FB] rounded-lg relative">
      {/* Status Badge */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-[#D9E2EC]">
        <div className={`w-2 h-2 rounded-full animate-pulse ${
          status.Status === 0 ? 'bg-[#EF4444]' : 
          status.Speed > 0 ? 'bg-[#22C55E]' : 'bg-[#F59E0B]'
        }`}></div>
        <span className="text-xs font-medium text-[#1F2937]">
          {status.Status === 0 ? 'Đã tắt máy' : 
           status.Speed > 0 ? 'Đang di chuyển' : 'Đang nổ máy - Dừng'}
        </span>
        <span className="text-xs text-[#9CA3AF]">
          {status.Speed} km/h
        </span>
      </div>

      {/* Map Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Vehicle Icon */}
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-[#E8F0FE] flex items-center justify-center shadow-lg border-4 border-white">
            <Truck className="w-12 h-12 text-[#005BAA]" />
          </div>
          {/* Direction indicator */}
          {status.Heading > 0 && (
            <div 
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#005BAA] rounded-full flex items-center justify-center"
              style={{ transform: `translateX(-50%) rotate(${status.Heading}deg)` }}
            >
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-white"></div>
            </div>
          )}
        </div>

        {/* Address */}
        <div className="mt-4 text-center">
          <div className="flex items-center gap-2 justify-center">
            <MapPin className="w-4 h-4 text-[#EF4444]" />
            <span className="font-medium text-[#1F2937]">
              {status.Address || 'Đang xác định vị trí...'}
            </span>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Tọa độ: {status.X?.toFixed(6)}, {status.Y?.toFixed(6)}
          </p>
          <p className="text-xs text-[#9CA3AF]">
            GPS: {formatDate(status.GpsTime)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="absolute bottom-3 right-3 z-10 flex gap-2">
        <a
          href={status.Url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-[#005BAA] text-white rounded-lg text-sm font-medium hover:bg-[#004A88] transition-colors shadow-sm"
        >
          <Eye className="w-4 h-4" />
          Xem bản đồ
        </a>
      </div>
    </div>
  );
};

// 2. Status Info Card
const StatusInfoCard: React.FC<{ status: VehicleStatus | null; isLoading: boolean }> = ({ 
  status, 
  isLoading 
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
        <div className="flex items-center justify-center py-8">
          <div className="w-8 h-8 border-2 border-[#D9E2EC] border-t-[#005BAA] rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
        <div className="text-center py-8">
          <Database className="w-12 h-12 text-[#9CA3AF] mx-auto mb-2" />
          <p className="text-sm text-[#9CA3AF]">Chưa có dữ liệu</p>
          <p className="text-xs text-[#9CA3AF] mt-1">Vui lòng chọn xe để theo dõi</p>
        </div>
      </div>
    );
  }

  const getEventText = (eventId: number): string => {
    const events: Record<number, string> = {
      41: 'Mất nguồn ắc quy',
      43: 'Có nguồn ắc quy trở lại',
      46: 'Mất nguồn pin',
      47: 'Có nguồn pin trở lại',
    };
    return events[eventId] || 'Bình thường';
  };

  const infoItems = [
    { 
      icon: <Gauge className="w-4 h-4" />, 
      label: 'Tốc độ', 
      value: `${status.Speed} km/h`,
      highlight: status.Speed > 0
    },
    { 
      icon: <Clock className="w-4 h-4" />, 
      label: 'GPS', 
      value: formatDate(status.GpsTime)
    },
    { 
      icon: <Navigation className="w-4 h-4" />, 
      label: 'Hướng', 
      value: `${status.Heading}°`
    },
    { 
      icon: <AlertCircle className="w-4 h-4" />, 
      label: 'Sự kiện', 
      value: getEventText(status.EventId)
    },
    { 
      icon: <FileText className="w-4 h-4" />, 
      label: 'Quãng đường', 
      value: status.Distance ? `${(status.Distance / 1000).toFixed(2)} km` : '---'
    },
    { 
      icon: <Signal className="w-4 h-4" />, 
      label: 'Trạng thái', 
      value: status.Status === 0 ? 'Tắt máy' : 'Nổ máy',
      highlight: status.Status === 1
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
      <h3 className="font-medium text-[#1F2937] mb-4 flex items-center gap-2">
        <Activity className="w-4 h-4 text-[#005BAA]" />
        Thông tin trạng thái
      </h3>
      <div className="space-y-1">
        {infoItems.map((item, index) => (
          <div 
            key={index} 
            className={`flex items-center justify-between py-2 ${
              index < infoItems.length - 1 ? 'border-b border-[#D9E2EC]' : ''
            }`}
          >
            <span className="text-sm text-[#4B5563] flex items-center gap-2">
              {item.icon}
              {item.label}
            </span>
            <span className={`text-sm font-medium ${
              item.highlight ? 'text-[#005BAA]' : 'text-[#1F2937]'
            }`}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. Driver & Sensors Card
const DriverSensorsCard: React.FC<{ status: VehicleStatus | null; isLoading: boolean }> = ({ 
  status, 
  isLoading 
}) => {
  const [showAllSensors, setShowAllSensors] = useState(false);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
        <div className="flex items-center justify-center py-8">
          <div className="w-8 h-8 border-2 border-[#D9E2EC] border-t-[#005BAA] rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
        <div className="text-center py-8">
          <User className="w-12 h-12 text-[#9CA3AF] mx-auto mb-2" />
          <p className="text-sm text-[#9CA3AF]">Chưa có dữ liệu</p>
        </div>
      </div>
    );
  }

  const hasSensors = status.Sensors && status.Sensors.length > 0;
  const displaySensors = showAllSensors ? status.Sensors : status.Sensors?.slice(0, 4);

  // Phân loại cảm biến
  const getSensorLabel = (typeId: number) => {
    const sensorMap: Record<number, { label: string; icon: React.ReactNode; unit: string }> = {
      10: { label: 'Nhiên liệu 1', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      11: { label: 'Nhiệt độ 1', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      17: { label: 'Nhiệt độ 2', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      18: { label: 'Nhiệt độ 3', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      19: { label: 'Nhiệt độ 4', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      20: { label: 'Nhiên liệu 2', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      21: { label: 'Nhiên liệu 3', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      22: { label: 'Nhiên liệu 4', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      26: { label: 'Nhiên liệu 5', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      27: { label: 'Nhiệt độ 5', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      28: { label: 'Nhiệt độ 6', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      29: { label: 'Nhiên liệu 6', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      30: { label: 'Nhiên liệu 7', icon: <Fuel className="w-3.5 h-3.5" />, unit: ' L' },
      31: { label: 'Đồng hồ taxi', icon: <Car className="w-3.5 h-3.5" />, unit: '' },
      34: { label: 'Nhiệt độ 7', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
      35: { label: 'Nhiệt độ 8', icon: <Thermometer className="w-3.5 h-3.5" />, unit: ' °C' },
    };
    return sensorMap[typeId] || { label: `Cảm biến ${typeId}`, icon: <Wifi className="w-3.5 h-3.5" />, unit: '' };
  };

  return (
    <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
      {/* Driver Info */}
      <div className="mb-4 pb-4 border-b border-[#D9E2EC]">
        <h3 className="font-medium text-[#1F2937] mb-3 flex items-center gap-2">
          <User className="w-4 h-4 text-[#005BAA]" />
          Tài xế
        </h3>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#E8F0FE] flex items-center justify-center">
            <User className="w-5 h-5 text-[#005BAA]" />
          </div>
          <div>
            <p className="font-medium text-[#1F2937]">{status.Driver || '---'}</p>
            <p className="text-xs text-[#9CA3AF]">
              <span className="font-medium">GPLX:</span> {status.LicenseNo || '---'}
            </p>
          </div>
        </div>
      </div>

      {/* Sensors */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-[#1F2937] flex items-center gap-2">
            <Database className="w-4 h-4 text-[#005BAA]" />
            Cảm biến
            {hasSensors && (
              <span className="text-xs font-normal text-[#9CA3AF]">
                ({status.Sensors.length})
              </span>
            )}
          </h3>
          {hasSensors && status.Sensors.length > 4 && (
            <button
              onClick={() => setShowAllSensors(!showAllSensors)}
              className="text-xs text-[#005BAA] hover:text-[#004A88] transition-colors flex items-center gap-1"
            >
              {showAllSensors ? (
                <>Thu gọn <ChevronUp className="w-3 h-3" /></>
              ) : (
                <>Xem tất cả <ChevronDown className="w-3 h-3" /></>
              )}
            </button>
          )}
        </div>

        {hasSensors ? (
          <div className="grid grid-cols-2 gap-2">
            {displaySensors?.map((sensor, index) => {
              const info = getSensorLabel(sensor.SensorTypeId);
              return (
                <div key={index} className="bg-[#F6F8FB] rounded-lg p-2.5">
                  <div className="flex items-center gap-1.5 text-xs text-[#4B5563]">
                    {info.icon}
                    {info.label}
                  </div>
                  <p className="text-sm font-medium text-[#1F2937] mt-0.5">
                    {sensor.Value}
                    {info.unit}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4">
            <WifiOff className="w-8 h-8 text-[#9CA3AF] mx-auto mb-1" />
            <p className="text-sm text-[#9CA3AF]">Không có dữ liệu cảm biến</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================

const LiveTrackingPage: React.FC = () => {
  const { data: vehiclesData, isLoading: isLoadingVehicles } = useVehicles();
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshInterval, setRefreshInterval] = useState<number>(30);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const { data: statusData, isLoading: isLoadingStatus, refetch } = useVehicleStatus(
    selectedVehicleId
  );

  const vehicles = vehiclesData?.Data || [];
  const status = statusData?.Data?.[0] || null;

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh || !selectedVehicleId) return;
    
    const interval = setInterval(() => {
      refetch();
      setLastUpdate(new Date());
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, selectedVehicleId, refetch]);

  // Chọn xe đầu tiên mặc định
  useEffect(() => {
    if (vehicles.length > 0 && selectedVehicleId === null) {
      setSelectedVehicleId(vehicles[0].Id);
    }
  }, [vehicles, selectedVehicleId]);

  const handleRefresh = () => {
    refetch();
    setLastUpdate(new Date());
  };

  const handleVehicleChange = (id: string) => {
    setSelectedVehicleId(Number(id));
    setLastUpdate(new Date());
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937] flex items-center gap-2">
            <Navigation className="w-7 h-7 text-[#005BAA]" />
            Theo dõi xe trực tuyến
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Giám sát vị trí và trạng thái của phương tiện theo thời gian thực
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isLoadingStatus}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D9E2EC] bg-white text-[#4B5563] hover:bg-[#F6F8FB] transition-colors text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingStatus ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors text-sm ${
              autoRefresh
                ? 'border-[#005BAA] bg-[#E8F0FE] text-[#005BAA]'
                : 'border-[#D9E2EC] bg-white text-[#4B5563] hover:bg-[#F6F8FB]'
            }`}
          >
            {autoRefresh ? <Play className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            {autoRefresh ? 'Đang tự động' : 'Tự động'}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
              <Truck className="w-3.5 h-3.5 inline mr-1" />
              Chọn xe theo dõi
            </label>
            <select
              value={selectedVehicleId || ''}
              onChange={(e) => handleVehicleChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] focus:ring-2 focus:ring-[#005BAA]/10 text-[#1F2937]"
            >
              {isLoadingVehicles ? (
                <option>Đang tải danh sách xe...</option>
              ) : (
                vehicles.map((v) => (
                  <option key={v.Id} value={v.Id}>
                    {v.Plate} - {v.BrandName || 'Xe'}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#4B5563]">Tự động làm mới:</span>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                disabled={!autoRefresh}
                className="px-2 py-1 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>1m</option>
                <option value={120}>2m</option>
                <option value={300}>5m</option>
              </select>
            </div>
            {lastUpdate && (
              <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                <Clock className="w-3.5 h-3.5" />
                <span>Cập nhật: {lastUpdate.toLocaleTimeString('vi-VN')}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm" style={{ minHeight: '500px' }}>
          <MapComponent status={status} isLoading={isLoadingStatus} />
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-1 space-y-4">
          <StatusInfoCard status={status} isLoading={isLoadingStatus} />
          <DriverSensorsCard status={status} isLoading={isLoadingStatus} />
        </div>
      </div>
    </div>
  );
};

export default LiveTrackingPage;