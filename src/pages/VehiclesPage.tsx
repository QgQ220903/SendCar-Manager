import React, { useState, useMemo } from 'react';
import { useVehicles } from '../hooks/useVehicles';
import { 
  Search, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight,
  Truck,
  Filter,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { formatDate } from '../utils/format';
import LoadingSpinner from '../components/common/LoadingSpinner';

// ==================== HELPERS ====================

const getVehicleTypeColor = (type: string): string => {
  const colors: Record<string, string> = {
    'Xe tải': 'bg-[#E8F0FE] text-[#005BAA]',
    'Xe khách du lịch': 'bg-[#F0FDF4] text-[#22C55E]',
    'Xe container': 'bg-[#FEF3C7] text-[#F59E0B]',
    'Xe <9 chỗ hoặc bán tải <1.5 tấn': 'bg-[#F3E8FF] text-[#8B5CF6]',
  };
  return colors[type] || 'bg-[#F6F8FB] text-[#4B5563]';
};

// ==================== MAIN PAGE ====================

const VehiclesPage: React.FC = () => {
  const { data, isLoading, error } = useVehicles();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilter, setShowFilter] = useState(false);
  const [filterType, setFilterType] = useState<string>('');
  const [filterBrand, setFilterBrand] = useState<string>('');
  const itemsPerPage = 15;

  const vehicles = data?.Data || [];

  // Lấy danh sách loại xe và thương hiệu duy nhất
  const vehicleTypes = useMemo(() => {
    const types = new Set<string>();
    vehicles.forEach(v => {
      if (v.VehicleTypeName) types.add(v.VehicleTypeName);
    });
    return Array.from(types).sort();
  }, [vehicles]);

  const brands = useMemo(() => {
    const brandSet = new Set<string>();
    vehicles.forEach(v => {
      if (v.BrandName) brandSet.add(v.BrandName.trim());
    });
    return Array.from(brandSet).sort();
  }, [vehicles]);

  // Lọc dữ liệu
  const filteredVehicles = useMemo(() => {
    let result = vehicles;

    // Tìm kiếm
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      result = result.filter(v =>
        v.Plate?.toLowerCase().includes(search) ||
        v.BrandName?.toLowerCase().includes(search) ||
        v.GroupName?.toLowerCase().includes(search) ||
        v.VehicleTypeName?.toLowerCase().includes(search) ||
        v.Vin?.toLowerCase().includes(search)
      );
    }

    // Lọc theo loại xe
    if (filterType) {
      result = result.filter(v => v.VehicleTypeName === filterType);
    }

    // Lọc theo thương hiệu
    if (filterBrand) {
      result = result.filter(v => v.BrandName?.trim() === filterBrand);
    }

    return result;
  }, [vehicles, searchTerm, filterType, filterBrand]);

  // Phân trang
  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentVehicles = filteredVehicles.slice(startIndex, startIndex + itemsPerPage);

  // Reset page khi lọc
  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilterType('');
    setFilterBrand('');
    setSearchTerm('');
    setCurrentPage(1);
  };

  const activeFilterCount = (filterType ? 1 : 0) + (filterBrand ? 1 : 0) + (searchTerm ? 1 : 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-red-100 p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-[#1F2937]">Không thể tải dữ liệu</h3>
        <p className="text-[#4B5563] text-sm mt-1">Vui lòng thử lại sau</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937] flex items-center gap-2">
            <Truck className="w-6 h-6 text-[#005BAA]" />
            Danh sách xe
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Tổng số <span className="font-semibold text-[#1F2937]">{vehicles.length}</span> xe
            {filteredVehicles.length !== vehicles.length && ` • Kết quả lọc: ${filteredVehicles.length}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
            <input
              type="text"
              placeholder="Tìm kiếm xe..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full sm:w-56 pl-9 pr-4 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] focus:ring-2 focus:ring-[#005BAA]/10 text-[#1F2937] placeholder:text-[#9CA3AF]"
            />
          </div>
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showFilter || activeFilterCount > 0
                ? 'border-[#005BAA] bg-[#E8F0FE] text-[#005BAA]'
                : 'border-[#D9E2EC] bg-white text-[#4B5563] hover:bg-[#F6F8FB]'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Bộ lọc</span>
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#005BAA] text-white text-xs flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilter && (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-[#1F2937]">Bộ lọc</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-[#9CA3AF] hover:text-[#1F2937] transition-colors flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Xóa tất cả
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                Loại xe
              </label>
              <select
                value={filterType}
                onChange={(e) => {
                  setFilterType(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="">Tất cả loại</option>
                {vehicleTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                Thương hiệu
              </label>
              <select
                value={filterBrand}
                onChange={(e) => {
                  setFilterBrand(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="">Tất cả thương hiệu</option>
                {brands.map(brand => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 text-center">
          <Truck className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3 opacity-50" />
          <p className="text-[#4B5563]">Không tìm thấy xe nào</p>
          <p className="text-sm text-[#9CA3AF] mt-1">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F6F8FB] border-b border-[#D9E2EC]">
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">#</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Biển số</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Nhóm</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Thương hiệu</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Loại xe</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Sức chứa</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Năm SX</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Ngày đăng ký</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E2EC]">
                {currentVehicles.map((vehicle, index) => (
                  <tr key={vehicle.Id} className="hover:bg-[#F6F8FB] transition-colors">
                    <td className="py-3 px-4 text-[#4B5563] font-medium">
                      {startIndex + index + 1}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-[#1F2937]">{vehicle.Plate}</span>
                      {vehicle.ActualPlate && vehicle.ActualPlate !== vehicle.Plate && (
                        <span className="block text-[10px] text-[#9CA3AF]">
                          {vehicle.ActualPlate}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.GroupName || '---'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.BrandName?.trim() || '---'}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getVehicleTypeColor(vehicle.VehicleTypeName)}`}>
                        {vehicle.VehicleTypeName || 'Xe'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.Capacity !== undefined && vehicle.Capacity > 0 
                        ? `${vehicle.Capacity} chỗ` 
                        : '---'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.ProductYear || '---'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.RegisterDate ? formatDate(vehicle.RegisterDate) : '---'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#D9E2EC] bg-[#F6F8FB]">
              <div className="text-xs text-[#4B5563]">
                Hiển thị {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredVehicles.length)} / {filteredVehicles.length} xe
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                    currentPage === 1
                      ? 'border-[#D9E2EC] text-[#D9E2EC] cursor-not-allowed'
                      : 'border-[#D9E2EC] text-[#4B5563] hover:bg-white'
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
                      : 'border-[#D9E2EC] text-[#4B5563] hover:bg-white'
                  }`}
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VehiclesPage;