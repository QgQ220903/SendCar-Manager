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
  Eye,
  ExternalLink,
  Activity,
  Signal,
  Power,
  DoorOpen,
  Thermometer,
  Fuel,
  Wifi,
  Play,
  Square
} from 'lucide-react';
import { formatDate } from '../utils/format';

// ==================== COMPONENTS ====================

// Status Badge
const StatusBadge: React.FC<{ status: any }> = ({ status }) => {
  if (!status) return null;
  
  const isAccOn = status.Status === 1 || status.Status === 3 || status.Status === 7 || status.Status === 15;
  const isMoving = status.Speed > 0;
  
  let label = 'Không xác định';
  let color = 'bg-[#9CA3AF]';
  let textColor = 'text-[#9CA3AF]';
  
  if (!isAccOn) {
    label = 'Đã tắt máy';
    color = 'bg-[#EF4444]';
    textColor = 'text-[#EF4444]';
  } else if (isMoving) {
    label = 'Đang di chuyển';
    color = 'bg-[#22C55E]';
    textColor = 'text-[#22C55E]';
  } else {
    label = 'Đang nổ máy - Dừng';
    color = 'bg-[#F59E0B]';
    textColor = 'text-[#F59E0B]';
  }

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2.5 h-2.5 rounded-full ${color} animate-pulse`}></span>
      <span className={`text-sm font-medium ${textColor}`}>{label}</span>
    </div>
  );
};

// Info Card
const InfoCard: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  value: React.ReactNode;
  className?: string;
}> = ({ icon, label, value, className = '' }) => (
  <div className={`bg-[#F6F8FB] rounded-lg p-3 ${className}`}>
    <div className="flex items-center gap-2 text-[#9CA3AF] text-xs">
      {icon}
      {label}
    </div>
    <div className="text-base font-semibold text-[#1F2937] mt-0.5">{value}</div>
  </div>
);

// ==================== MAIN PAGE ====================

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

  const selectedVehicle = vehicles.find(v => v.Id === selectedVehicleId);

  // Get event text
  const getEventText = (eventId: number): string => {
    const events: Record<number, string> = {
      41: 'Mất nguồn ắc quy',
      43: 'Có nguồn ắc quy trở lại',
      46: 'Mất nguồn pin',
      47: 'Có nguồn pin trở lại',
    };
    return events[eventId] || 'Bình thường';
  };

  // Get sensor label
  const getSensorLabel = (typeId: number): { label: string; unit: string } => {
    const fuelTypes = [10, 20, 21, 22, 26, 29, 30];
    const tempTypes = [11, 17, 18, 19, 27, 28, 34, 35];
    
    if (fuelTypes.includes(typeId)) return { label: `Nhiên liệu ${typeId}`, unit: 'L' };
    if (tempTypes.includes(typeId)) return { label: `Nhiệt độ ${typeId}`, unit: '°C' };
    if (typeId === 31) return { label: 'Đồng hồ taxi', unit: '' };
    return { label: `Cảm biến ${typeId}`, unit: '' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937] flex items-center gap-2">
            <Activity className="w-6 h-6 text-[#005BAA]" />
            Theo dõi xe trực tuyến
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">Giám sát vị trí và trạng thái phương tiện</p>
        </div>
        {status && <StatusBadge status={status} />}
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-[#4B5563] mb-1">
              <Truck className="w-3.5 h-3.5 inline mr-1" />
              Chọn xe
            </label>
            <select
              value={selectedVehicleId || ''}
              onChange={(e) => handleVehicleChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
            >
              {isLoadingVehicles ? (
                <option>Đang tải...</option>
              ) : (
                vehicles.map((v) => (
                  <option key={v.Id} value={v.Id}>
                    {v.Plate} - {v.BrandName || 'Xe'}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#4B5563]">Tự động:</span>
              <select
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                disabled={!autoRefresh}
                className="px-2 py-1 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937] disabled:opacity-50"
              >
                <option value={10}>10s</option>
                <option value={30}>30s</option>
                <option value={60}>1m</option>
                <option value={120}>2m</option>
                <option value={300}>5m</option>
              </select>
            </div>

            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors text-sm ${
                autoRefresh
                  ? 'border-[#005BAA] bg-[#E8F0FE] text-[#005BAA]'
                  : 'border-[#D9E2EC] bg-white text-[#4B5563] hover:bg-[#F6F8FB]'
              }`}
            >
              {autoRefresh ? <Play size={14} /> : <Square size={14} />}
              {autoRefresh ? 'Đang tự động' : 'Thủ công'}
            </button>

            <button
              onClick={handleRefresh}
              disabled={isLoadingStatus}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D9E2EC] bg-white text-[#4B5563] hover:bg-[#F6F8FB] transition-colors text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingStatus ? 'animate-spin' : ''}`} />
              Làm mới
            </button>

            {lastUpdate && (
              <span className="text-xs text-[#9CA3AF]">
                {lastUpdate.toLocaleTimeString('vi-VN')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoadingStatus ? (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 flex items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : !status ? (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 text-center">
          <Truck className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3 opacity-50" />
          <p className="text-[#4B5563]">Chọn xe để theo dõi</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#D9E2EC] bg-[#F8FAFC]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#EF4444]" />
                <span className="text-sm font-medium text-[#1F2937] truncate">
                  {status.Address || 'Đang xác định...'}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center py-8 px-4 bg-[#F8FAFC]" style={{ minHeight: '200px' }}>
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-[#E8F0FE] flex items-center justify-center shadow-lg border-4 border-white">
                  <Truck className="w-10 h-10 text-[#005BAA]" />
                </div>
                {status.Heading > 0 && (
                  <div 
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#005BAA] rounded-full flex items-center justify-center"
                    style={{ transform: `translateX(-50%) rotate(${status.Heading}deg)` }}
                  >
                    <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-white"></div>
                  </div>
                )}
              </div>
              <div className="mt-4 text-center">
                <p className="text-xs text-[#9CA3AF]">
                  Tọa độ: {status.X?.toFixed(6)}, {status.Y?.toFixed(6)}
                </p>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  GPS: {formatDate(status.GpsTime)}
                </p>
              </div>
            </div>

            <div className="p-3 border-t border-[#D9E2EC] bg-[#F8FAFC]">
              {status.Url && (
                <a
                  href={status.Url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#005BAA] text-white rounded-lg text-sm font-medium hover:bg-[#004A88] transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  Xem bản đồ
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Basic Info */}
            <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <InfoCard 
                  icon={<Gauge className="w-3.5 h-3.5" />}
                  label="Tốc độ"
                  value={`${status.Speed} km/h`}
                />
                <InfoCard 
                  icon={<Navigation className="w-3.5 h-3.5" />}
                  label="Hướng"
                  value={`${status.Heading}°`}
                />
                <InfoCard 
                  icon={<Clock className="w-3.5 h-3.5" />}
                  label="GPS"
                  value={formatDate(status.GpsTime)}
                />
                <InfoCard 
                  icon={<FileText className="w-3.5 h-3.5" />}
                  label="Quãng đường"
                  value={status.Distance ? `${(status.Distance / 1000).toFixed(1)} km` : '---'}
                />
              </div>
            </div>

            {/* Driver & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#E8F0FE] flex items-center justify-center">
                    <User className="w-5 h-5 text-[#005BAA]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#1F2937]">{status.Driver || 'Chưa có tài xế'}</p>
                    <p className="text-xs text-[#9CA3AF]">GPLX: {status.LicenseNo || '---'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[10px] text-[#9CA3AF] uppercase">Sự kiện</p>
                    <p className="text-sm font-medium text-[#1F2937]">{getEventText(status.EventId)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#9CA3AF] uppercase">Trạng thái</p>
                    <p className="text-sm font-medium text-[#1F2937]">
                      {status.Status === 0 ? 'Tắt máy' : 'Nổ máy'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sensors */}
            {status.Sensors && status.Sensors.length > 0 && (
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
                <p className="text-xs font-medium text-[#4B5563] mb-3 flex items-center gap-2">
                  <Wifi className="w-3.5 h-3.5" />
                  Cảm biến
                  <span className="text-[#9CA3AF]">({status.Sensors.length})</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {status.Sensors.map((sensor: any, index: number) => {
                    const info = getSensorLabel(sensor.SensorTypeId);
                    const isFuel = [10, 20, 21, 22, 26, 29, 30].includes(sensor.SensorTypeId);
                    const isTemp = [11, 17, 18, 19, 27, 28, 34, 35].includes(sensor.SensorTypeId);
                    return (
                      <div 
                        key={index} 
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm ${
                          isFuel ? 'bg-[#FEF3C7] text-[#F59E0B]' :
                          isTemp ? 'bg-[#FEE2E2] text-[#EF4444]' :
                          'bg-[#F6F8FB] text-[#4B5563]'
                        }`}
                      >
                        {isFuel && <Fuel className="w-3.5 h-3.5" />}
                        {isTemp && <Thermometer className="w-3.5 h-3.5" />}
                        <span>{info.label}:</span>
                        <span className="font-medium">
                          {sensor.Value} {info.unit}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Container Info */}
            {(status.ContainerId || status.ContainerName) && (
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm">
                <p className="text-xs font-medium text-[#4B5563] mb-2">Thông tin container</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  {status.ContainerId && (
                    <div>
                      <span className="text-[#9CA3AF]">ID: </span>
                      <span className="font-medium text-[#1F2937]">{status.ContainerId}</span>
                    </div>
                  )}
                  {status.ContainerName && (
                    <div>
                      <span className="text-[#9CA3AF]">Tên: </span>
                      <span className="font-medium text-[#1F2937]">{status.ContainerName}</span>
                    </div>
                  )}
                  {status.ContainerSerial && (
                    <div>
                      <span className="text-[#9CA3AF]">Serial: </span>
                      <span className="font-medium text-[#1F2937]">{status.ContainerSerial}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveTrackingPage;