import React, { useState, useMemo, useEffect } from 'react';
import { useVehicles } from '../hooks/useVehicles';
import { useGPSHistory } from '../hooks/useGPSHistory';
import LoadingSpinner from '../components/common/LoadingSpinner';
import * as XLSX from 'xlsx';
import { 
  Truck, 
  FileSpreadsheet,
  X,
  Plus,
  Trash2,
  MapPin,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { formatDateTime } from '../utils/format';
import { exportGPSHistory } from '../utils/exportExcel';

// ==================== TYPES ====================

interface VehicleDayConfig {
  vehicleId: number;
  days: number[];
}

interface GroupedGPSItem {
  startTime: string;
  endTime: string;
  address: string;
  plate: string;
  vehicleId: number;
  count: number;
}

// ==================== HELPERS ====================

const getVehicleColor = (index: number): string => {
  const colors = ['#005BAA', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];
  return colors[index % colors.length];
};

const getDaysInMonth = (year: number, month: number): number[] => {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => i + 1);
};

// Hàm gom nhóm các điểm GPS theo địa chỉ
const groupGPSByAddress = (items: any[]): GroupedGPSItem[] => {
  if (!items || items.length === 0) return [];

  const groups: GroupedGPSItem[] = [];
  let currentGroup: GroupedGPSItem | null = null;

  for (const item of items) {
    const address = item.Address || 'Không xác định';
    const plate = item.Plate || `Xe ${item.Id}`;
    
    if (!currentGroup) {
      currentGroup = {
        startTime: item.GpsTime,
        endTime: item.GpsTime,
        address: address,
        plate: plate,
        vehicleId: item.Id,
        count: 1
      };
    } else if (
      currentGroup.address === address && 
      currentGroup.plate === plate
    ) {
      currentGroup.endTime = item.GpsTime;
      currentGroup.count += 1;
    } else {
      groups.push({ ...currentGroup });
      currentGroup = {
        startTime: item.GpsTime,
        endTime: item.GpsTime,
        address: address,
        plate: plate,
        vehicleId: item.Id,
        count: 1
      };
    }
  }

  if (currentGroup) {
    groups.push(currentGroup);
  }

  return groups;
};

// ==================== COMPONENTS ====================

// Loading overlay component
const LoadingOverlay: React.FC<{ message?: string }> = ({ message = 'Đang tải dữ liệu...' }) => {
  return (
    <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 flex flex-col items-center justify-center min-h-[300px]">
      <div className="relative">
        <div className="w-12 h-12 border-4 border-[#E8F0FE] border-t-[#005BAA] rounded-full animate-spin"></div>
      </div>
      <p className="mt-4 text-[#4B5563] font-medium">{message}</p>
      <p className="text-sm text-[#9CA3AF] mt-1">Vui lòng chờ trong giây lát...</p>
    </div>
  );
};

// Vehicle Day Selector component
const VehicleDaySelector: React.FC<{
  vehicle: any;
  selectedDays: number[];
  onDaysChange: (days: number[]) => void;
  onRemove: () => void;
  index: number;
  daysInMonth: number[];
  month: number;
  year: number;
  isLoading?: boolean;
}> = ({ vehicle, selectedDays, onDaysChange, onRemove, index, daysInMonth, month, year, isLoading }) => {
  const [showDayPicker, setShowDayPicker] = useState(false);

  const toggleDay = (day: number) => {
    if (isLoading) return;
    if (selectedDays.includes(day)) {
      onDaysChange(selectedDays.filter(d => d !== day));
    } else {
      onDaysChange([...selectedDays, day].sort((a, b) => a - b));
    }
  };

  const color = getVehicleColor(index);

  return (
    <div className="border border-[#D9E2EC] rounded-lg p-3 bg-white hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <span 
            className="w-3 h-3 rounded-full flex-shrink-0" 
            style={{ backgroundColor: color }}
          />
          <span className="font-medium text-[#1F2937]">{vehicle.Plate}</span>
          <span className="text-xs text-[#9CA3AF]">{vehicle.BrandName || 'Xe'}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => !isLoading && setShowDayPicker(!showDayPicker)}
            disabled={isLoading}
            className="text-xs text-[#005BAA] hover:text-[#004A88] transition-colors px-2 py-1 rounded hover:bg-[#E8F0FE] disabled:opacity-50"
          >
            {selectedDays.length > 0 ? `${selectedDays.length} ngày` : 'Chọn ngày'}
          </button>
          <button
            onClick={() => !isLoading && onRemove()}
            disabled={isLoading}
            className="p-1 rounded hover:bg-red-50 text-[#9CA3AF] hover:text-[#EF4444] transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {selectedDays.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {selectedDays.map(day => (
            <span 
              key={day} 
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#E8F0FE] text-[#005BAA] rounded text-xs"
            >
              {day}
              <button 
                onClick={() => !isLoading && toggleDay(day)}
                disabled={isLoading}
                className="hover:text-[#EF4444] transition-colors disabled:opacity-50"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {showDayPicker && !isLoading && (
        <div className="mt-2 p-3 border border-[#D9E2EC] rounded-lg bg-[#F8FAFC]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#4B5563]">
              Tháng {month}/{year}
            </span>
            <button
              onClick={() => {
                if (selectedDays.length === daysInMonth.length) {
                  onDaysChange([]);
                } else {
                  onDaysChange([...daysInMonth]);
                }
              }}
              className="text-xs text-[#005BAA] hover:underline"
            >
              {selectedDays.length === daysInMonth.length ? 'Bỏ chọn' : 'Chọn tất cả'}
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {['T2','T3','T4','T5','T6','T7','CN'].map(d => (
              <div key={d} className="text-center text-[10px] text-[#9CA3AF] font-medium py-0.5">
                {d}
              </div>
            ))}
            {daysInMonth.map(day => {
              const date = new Date(year, month - 1, day);
              const isWeekend = date.getDay() === 0 || date.getDay() === 6;
              const isSelected = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={`
                    py-1 rounded text-sm font-medium transition-colors
                    ${isSelected 
                      ? 'bg-[#005BAA] text-white' 
                      : isWeekend 
                        ? 'text-[#9CA3AF] hover:bg-[#F6F8FB]' 
                        : 'text-[#1F2937] hover:bg-[#F6F8FB]'
                    }
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setShowDayPicker(false)}
            className="mt-2 w-full px-3 py-1.5 bg-[#005BAA] text-white rounded-lg text-sm font-medium hover:bg-[#004A88] transition-colors"
          >
            Xác nhận
          </button>
        </div>
      )}
    </div>
  );
};

// ==================== MAIN PAGE ====================

const GPSHistoryPage: React.FC = () => {
  const { data: vehiclesData, isLoading: isLoadingVehicles } = useVehicles();
  const [configs, setConfigs] = useState<VehicleDayConfig[]>([]);
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [tempVehicleId, setTempVehicleId] = useState<number | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const [shouldFetch, setShouldFetch] = useState(false); // ✅ Thêm state
  const itemsPerPage = 30;

  const vehicles = vehiclesData?.Data || [];
  const daysInMonth = getDaysInMonth(year, month);

  const gpsConfigs = useMemo(() => {
    return configs.map(c => ({
      vehicleId: c.vehicleId,
      days: c.days,
      month,
      year
    }));
  }, [configs, month, year]);

  // ✅ Thêm shouldFetch vào hook
  const { data: gpsData, isLoading: isLoadingGPS, refetch } = useGPSHistory(gpsConfigs, shouldFetch);

  // Group data by date và gom nhóm
  const groupedData = useMemo(() => {
    if (!gpsData) return {};
    const groups: Record<string, GroupedGPSItem[]> = {};
    
    const dateGroups: Record<string, any[]> = {};
    gpsData.forEach(item => {
      const dateKey = item.GpsTime?.split('T')[0] || 'unknown';
      if (!dateGroups[dateKey]) {
        dateGroups[dateKey] = [];
      }
      dateGroups[dateKey].push(item);
    });

    Object.keys(dateGroups).forEach(dateKey => {
      groups[dateKey] = groupGPSByAddress(dateGroups[dateKey]);
    });

    return groups;
  }, [gpsData]);

  const sortedDates = useMemo(() => {
    return Object.keys(groupedData).sort((a, b) => a.localeCompare(b));
  }, [groupedData]);

  // Mở ngày đầu tiên mặc định
  useEffect(() => {
    if (sortedDates.length > 0 && expandedDays.size === 0) {
      setExpandedDays(new Set([sortedDates[0]]));
    }
  }, [sortedDates]);

  // ✅ Reset shouldFetch khi configs thay đổi (user đang chọn xe/ngày)
  useEffect(() => {
    setShouldFetch(false);
  }, [configs]);

  // Handlers
  const handleAddVehicle = () => {
    if (isLoading) return;
    if (!tempVehicleId) return;
    if (configs.some(c => c.vehicleId === tempVehicleId)) {
      alert('Xe này đã được thêm!');
      return;
    }
    setConfigs(prev => [...prev, { vehicleId: tempVehicleId, days: [] }]);
    setTempVehicleId(null);
    setShowAddVehicle(false);
  };

  const handleRemoveVehicle = (vehicleId: number) => {
    if (isLoading) return;
    setConfigs(prev => prev.filter(c => c.vehicleId !== vehicleId));
  };

  const handleUpdateDays = (vehicleId: number, days: number[]) => {
    if (isLoading) return;
    setConfigs(prev =>
      prev.map(c => c.vehicleId === vehicleId ? { ...c, days } : c)
    );
  };

  const handleSearch = async () => {
    if (isLoading) return;
    
    if (configs.length === 0) {
      alert('Vui lòng thêm ít nhất 1 xe!');
      return;
    }
    const hasEmptyDays = configs.some(c => c.days.length === 0);
    if (hasEmptyDays) {
      alert('Vui lòng chọn ngày cho tất cả xe!');
      return;
    }
    
    setIsLoading(true);
    setCurrentPage(1);
    setHasSearched(true);
    setExpandedDays(new Set());
    setShouldFetch(true); // ✅ Bật flag để cho phép fetch
    
    try {
      await refetch();
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (!gpsData || gpsData.length === 0) {
      alert('Không có dữ liệu để xuất!');
      return;
    }
    
    // Xuất TOÀN BỘ dữ liệu đã được gom nhóm
    const exportData: any[] = [];
    
    Object.keys(groupedData).sort((a, b) => a.localeCompare(b)).forEach(dateKey => {
      const groups = groupedData[dateKey] || [];
      const dateDisplay = new Date(dateKey).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      
      groups.forEach(group => {
        exportData.push({
          'Ngày': dateDisplay,
          'Xe': group.plate,
          'Từ': group.startTime ? new Date(group.startTime).toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }) : '---',
          'Đến': group.endTime ? new Date(group.endTime).toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
          }) : '---',
          'Địa chỉ': group.address,
          'Số điểm': group.count,
        });
      });
    });

    exportData.sort((a, b) => {
      if (a['Ngày'] !== b['Ngày']) return a['Ngày'].localeCompare(b['Ngày']);
      return a['Xe'].localeCompare(b['Xe']);
    });

    if (exportData.length === 0) {
      alert('Không có dữ liệu để xuất!');
      return;
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    ws['!cols'] = [
      { wch: 14 }, // Ngày
      { wch: 16 }, // Xe
      { wch: 22 }, // Từ
      { wch: 22 }, // Đến
      { wch: 50 }, // Địa chỉ
      { wch: 12 }, // Số điểm
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'GPS Data');
    const fileName = `GPS_Data_${year}_${String(month).padStart(2, '0')}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // Lọc xe chưa được chọn
  const availableVehicles = vehicles.filter(
    v => !configs.some(c => c.vehicleId === v.Id)
  );

  const totalDays = useMemo(() => {
    const allDays = configs.flatMap(c => c.days);
    return [...new Set(allDays)].length;
  }, [configs]);

  const totalVehicles = configs.length;

  // Pagination
  const paginatedDates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sortedDates.slice(start, end);
  }, [sortedDates, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(sortedDates.length / itemsPerPage);

  const toggleDay = (dateKey: string) => {
    setExpandedDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dateKey)) {
        newSet.delete(dateKey);
      } else {
        newSet.add(dateKey);
      }
      return newSet;
    });
  };

  const isDataLoading = isLoading || isLoadingGPS;

  const totalRawPoints = gpsData?.length || 0;
  const totalGroupedPoints = useMemo(() => {
    let count = 0;
    Object.values(groupedData).forEach(groups => {
      count += groups.length;
    });
    return count;
  }, [groupedData]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Lịch sử GPS</h1>
          <p className="text-sm text-[#4B5563] mt-1">Chọn xe và ngày để xem dữ liệu GPS</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSearch}
            disabled={configs.length === 0 || isDataLoading}
            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              configs.length > 0 && !isDataLoading
                ? 'bg-[#005BAA] text-white hover:bg-[#004A88]'
                : 'bg-[#D9E2EC] text-[#9CA3AF] cursor-not-allowed'
            }`}
          >
            {isDataLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {isDataLoading ? 'Đang tải...' : 'Tra cứu'}
          </button>
          <button
            onClick={handleExport}
            disabled={!gpsData || gpsData.length === 0 || isDataLoading}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors text-sm ${
              gpsData && gpsData.length > 0 && !isDataLoading
                ? 'border-[#22C55E] bg-[#F0FDF4] text-[#22C55E] hover:bg-[#DCFCE7]'
                : 'border-[#D9E2EC] bg-[#F6F8FB] text-[#9CA3AF] cursor-not-allowed'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Xuất Excel
          </button>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-[#4B5563]">Tháng:</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              disabled={isDataLoading}
              className="px-3 py-1.5 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] disabled:opacity-50"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>Tháng {m}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-[#4B5563]">Năm:</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              disabled={isDataLoading}
              className="px-3 py-1.5 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] disabled:opacity-50"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="text-sm text-[#9CA3AF]">
            {totalVehicles} xe · {totalDays} ngày
          </div>
          {isDataLoading && (
            <div className="flex items-center gap-2 text-sm text-[#005BAA]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang xử lý...</span>
            </div>
          )}
        </div>

        {/* Vehicle Selection List */}
        <div className="space-y-3">
          {configs.map((config, index) => {
            const vehicle = vehicles.find(v => v.Id === config.vehicleId);
            if (!vehicle) return null;
            return (
              <VehicleDaySelector
                key={vehicle.Id}
                vehicle={vehicle}
                selectedDays={config.days}
                onDaysChange={(days) => handleUpdateDays(vehicle.Id, days)}
                onRemove={() => handleRemoveVehicle(vehicle.Id)}
                index={index}
                daysInMonth={daysInMonth}
                month={month}
                year={year}
                isLoading={isDataLoading}
              />
            );
          })}

          {/* Add Vehicle Button */}
          {availableVehicles.length > 0 && !isDataLoading && (
            <div className="flex items-center gap-2">
              {!showAddVehicle ? (
                <button
                  onClick={() => setShowAddVehicle(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-[#D9E2EC] text-[#4B5563] hover:border-[#005BAA] hover:text-[#005BAA] transition-colors text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Thêm xe
                </button>
              ) : (
                <div className="flex items-center gap-2 flex-1">
                  <select
                    value={tempVehicleId || ''}
                    onChange={(e) => setTempVehicleId(Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA]"
                  >
                    <option value="">Chọn xe...</option>
                    {availableVehicles.map(v => (
                      <option key={v.Id} value={v.Id}>
                        {v.Plate} - {v.BrandName || 'Xe'}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddVehicle}
                    disabled={!tempVehicleId}
                    className="px-4 py-2 bg-[#005BAA] text-white rounded-lg text-sm font-medium hover:bg-[#004A88] transition-colors disabled:opacity-50"
                  >
                    Thêm
                  </button>
                  <button
                    onClick={() => {
                      setShowAddVehicle(false);
                      setTempVehicleId(null);
                    }}
                    className="px-4 py-2 border border-[#D9E2EC] rounded-lg text-sm hover:bg-[#F6F8FB] transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          )}

          {configs.length === 0 && !isDataLoading && (
            <div className="text-center py-6 text-[#9CA3AF]">
              <Truck className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>Chưa có xe nào được chọn</p>
              <p className="text-sm">Nhấn "Thêm xe" để bắt đầu</p>
            </div>
          )}
        </div>

        {configs.length > 0 && !isDataLoading && (
          <div className="mt-4 pt-4 border-t border-[#D9E2EC]">
            <button
              onClick={() => {
                if (isDataLoading) return;
                setConfigs([]);
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Xóa tất cả
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {isDataLoading ? (
        <LoadingOverlay message="Đang tải dữ liệu GPS..." />
      ) : hasSearched ? (
        <>
          {/* Stats */}
          {gpsData && gpsData.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm text-center">
                <p className="text-xs text-[#9CA3AF]">Điểm GPS gốc</p>
                <p className="text-xl font-bold text-[#1F2937]">{totalRawPoints}</p>
              </div>
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm text-center">
                <p className="text-xs text-[#9CA3AF]">Nhóm dữ liệu</p>
                <p className="text-xl font-bold text-[#1F2937]">{totalGroupedPoints}</p>
              </div>
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm text-center">
                <p className="text-xs text-[#9CA3AF]">Số ngày</p>
                <p className="text-xl font-bold text-[#1F2937]">
                  {Object.keys(groupedData).length}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-[#D9E2EC] p-4 shadow-sm text-center">
                <p className="text-xs text-[#9CA3AF]">Tài xế</p>
                <p className="text-xl font-bold text-[#1F2937]">
                  {new Set(gpsData.map(item => item.DriverName).filter(Boolean)).size || '---'}
                </p>
              </div>
            </div>
          )}

          {/* Data Display - Grouped với Collapsible */}
          {gpsData && gpsData.length > 0 ? (
            <div className="space-y-4">
              {paginatedDates.map((dateKey) => {
                const groups = groupedData[dateKey] || [];
                const isExpanded = expandedDays.has(dateKey);
                const dateObj = new Date(dateKey);
                const dateDisplay = dateObj.toLocaleDateString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                });
                const dayOfWeek = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][dateObj.getDay()];
                const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

                const totalPoints = groups.reduce((sum, g) => sum + g.count, 0);
                const uniquePlates = new Set(groups.map(g => g.plate)).size;

                return (
                  <div key={dateKey} className="bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm">
                    {/* Date Header - Click để toggle */}
                    <div 
                      className={`px-5 py-3 border-b border-[#D9E2EC] cursor-pointer hover:bg-[#F6F8FB] transition-colors ${
                        isWeekend ? 'bg-[#FEF2F2]' : 'bg-[#F8FAFC]'
                      }`}
                      onClick={() => toggleDay(dateKey)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className={`text-base font-semibold ${isWeekend ? 'text-[#EF4444]' : 'text-[#1F2937]'}`}>
                            {dateDisplay}
                          </span>
                          <span className={`text-sm ${isWeekend ? 'text-[#EF4444]' : 'text-[#9CA3AF]'}`}>
                            {dayOfWeek}
                          </span>
                          <span className="text-sm text-[#9CA3AF]">
                            {groups.length} nhóm · {totalPoints} điểm
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-[#E8F0FE] text-[#005BAA] rounded-full">
                            {uniquePlates} xe
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-[#9CA3AF]">
                          {isExpanded ? 'Thu gọn' : 'Mở rộng'}
                          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </div>
                    </div>

                    {/* Data Rows - Chỉ hiển thị khi expanded */}
                    {isExpanded && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-[#F8FAFC] border-b border-[#D9E2EC]">
                              <th className="py-2 px-5 text-left text-xs font-medium text-[#4B5563] uppercase tracking-wider">
                                Xe
                              </th>
                              <th className="py-2 px-5 text-left text-xs font-medium text-[#4B5563] uppercase tracking-wider">
                                Từ
                              </th>
                              <th className="py-2 px-5 text-left text-xs font-medium text-[#4B5563] uppercase tracking-wider">
                                Đến
                              </th>
                              <th className="py-2 px-5 text-left text-xs font-medium text-[#4B5563] uppercase tracking-wider">
                                Thời gian
                              </th>
                              <th className="py-2 px-5 text-left text-xs font-medium text-[#4B5563] uppercase tracking-wider">
                                Địa chỉ
                              </th>
                              <th className="py-2 px-5 text-center text-xs font-medium text-[#4B5563] uppercase tracking-wider">
                                Số điểm
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F6F8FB]">
                            {groups.map((group, index) => {
                              const startStr = group.startTime 
                                ? new Date(group.startTime).toLocaleString('vi-VN', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: false,
                                  })
                                : '---';
                              
                              const endStr = group.endTime 
                                ? new Date(group.endTime).toLocaleString('vi-VN', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: false,
                                  })
                                : '---';

                              let duration = '';
                              if (group.startTime && group.endTime) {
                                const start = new Date(group.startTime).getTime();
                                const end = new Date(group.endTime).getTime();
                                const diff = Math.floor((end - start) / 1000);
                                if (diff > 0) {
                                  const h = Math.floor(diff / 3600);
                                  const m = Math.floor((diff % 3600) / 60);
                                  const s = diff % 60;
                                  duration = h > 0 ? `${h}h${m}m${s}s` : `${m}m${s}s`;
                                } else {
                                  duration = '< 1s';
                                }
                              }

                              return (
                                <tr key={`${group.plate}-${group.startTime}-${index}`} className="hover:bg-[#F8FAFC] transition-colors">
                                  <td className="py-2.5 px-5 font-medium text-[#1F2937]">
                                    {group.plate}
                                  </td>
                                  <td className="py-2.5 px-5 text-[#4B5563] font-mono text-xs whitespace-nowrap">
                                    {startStr}
                                  </td>
                                  <td className="py-2.5 px-5 text-[#4B5563] font-mono text-xs whitespace-nowrap">
                                    {endStr}
                                  </td>
                                  <td className="py-2.5 px-5 text-[#4B5563] font-mono text-xs whitespace-nowrap">
                                    {duration}
                                  </td>
                                  <td className="py-2.5 px-5 text-[#4B5563]">
                                    <div className="truncate max-w-sm" title={group.address}>
                                      {group.address}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-5 text-center text-[#4B5563]">
                                    <span className="inline-flex items-center justify-center px-2 py-0.5 bg-[#F6F8FB] rounded-full text-xs">
                                      {group.count}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-[#D9E2EC]">
                  <div className="text-xs text-[#4B5563]">
                    Hiển thị {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, sortedDates.length)} / {sortedDates.length} ngày
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                        currentPage === 1
                          ? 'border-[#D9E2EC] text-[#D9E2EC] cursor-not-allowed'
                          : 'border-[#D9E2EC] text-[#4B5563] hover:bg-[#F6F8FB]'
                      }`}
                    >
                      Trước
                    </button>
                    <span className="text-sm text-[#4B5563] px-3">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                        currentPage === totalPages
                          ? 'border-[#D9E2EC] text-[#D9E2EC] cursor-not-allowed'
                          : 'border-[#D9E2EC] text-[#4B5563] hover:bg-[#F6F8FB]'
                      }`}
                    >
                      Sau
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 text-center">
              <AlertCircle className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3" />
              <p className="text-[#4B5563]">Không có dữ liệu</p>
              <p className="text-sm text-[#9CA3AF] mt-1">Vui lòng kiểm tra lại cấu hình</p>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 text-center">
          <MapPin className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3" />
          <p className="text-[#4B5563]">Chọn xe và ngày để xem dữ liệu</p>
          <p className="text-sm text-[#9CA3AF] mt-1">Mỗi xe có thể chọn các ngày khác nhau</p>
        </div>
      )}
    </div>
  );
};

export default GPSHistoryPage;