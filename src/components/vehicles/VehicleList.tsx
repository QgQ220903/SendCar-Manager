import React, { useState, useMemo } from 'react';
import { useVehicles } from '../../hooks/useVehicles';
import LoadingSpinner from '../common/LoadingSpinner';
import { 
  Search, 
  AlertCircle, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  X,
  Truck,
  Users,
  Calendar,
  Building2,
  Tag
} from 'lucide-react';
import { formatDate } from '../../utils/format';

// Interface cho filter
interface FilterState {
  search: string;
  groupId: string;
  vehicleTypeId: string;
  brand: string;
  minCapacity: string;
  maxCapacity: string;
  sortBy: 'plate' | 'group' | 'brand' | 'capacity' | 'registerDate';
  sortOrder: 'asc' | 'desc';
}

const VehicleList: React.FC = () => {
  // TẤT CẢ HOOK PHẢI ĐƯỢC GỌI Ở ĐÂY - TRƯỚC MỌI ĐIỀU KIỆN RETURN
  const { data, isLoading, error } = useVehicles();
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    groupId: '',
    vehicleTypeId: '',
    brand: '',
    minCapacity: '',
    maxCapacity: '',
    sortBy: 'plate',
    sortOrder: 'asc',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 10;

  // Lấy danh sách unique values cho filters - CHỈ GỌI KHI CÓ DATA
  const vehicles = data?.Data || [];

  const uniqueGroups = useMemo(() => {
    const groups = new Map();
    vehicles.forEach(v => {
      if (v.GroupId && v.GroupName) {
        groups.set(v.GroupId, v.GroupName);
      }
    });
    return Array.from(groups.entries()).map(([id, name]) => ({ id, name }));
  }, [vehicles]);

  const uniqueTypes = useMemo(() => {
    const types = new Map();
    vehicles.forEach(v => {
      if (v.VehicleTypeId !== undefined && v.VehicleTypeName) {
        types.set(v.VehicleTypeId, v.VehicleTypeName);
      }
    });
    return Array.from(types.entries()).map(([id, name]) => ({ id, name }));
  }, [vehicles]);

  const uniqueBrands = useMemo(() => {
    const brands = new Set<string>();
    vehicles.forEach(v => {
      if (v.BrandName) {
        brands.add(v.BrandName.trim());
      }
    });
    return Array.from(brands).filter(Boolean);
  }, [vehicles]);

  // Filter vehicles
  const filteredVehicles = useMemo(() => {
    let result = [...vehicles];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(v =>
        v.Plate?.toLowerCase().includes(searchLower) ||
        v.BrandName?.toLowerCase().includes(searchLower) ||
        v.GroupName?.toLowerCase().includes(searchLower) ||
        v.VehicleTypeName?.toLowerCase().includes(searchLower) ||
        v.Vin?.toLowerCase().includes(searchLower) ||
        v.ActualPlate?.toLowerCase().includes(searchLower)
      );
    }

    // Group filter
    if (filters.groupId) {
      result = result.filter(v => v.GroupId === parseInt(filters.groupId));
    }

    // Vehicle Type filter
    if (filters.vehicleTypeId) {
      result = result.filter(v => v.VehicleTypeId === parseInt(filters.vehicleTypeId));
    }

    // Brand filter
    if (filters.brand) {
      result = result.filter(v => v.BrandName?.trim() === filters.brand);
    }

    // Capacity range filter
    if (filters.minCapacity) {
      result = result.filter(v => v.Capacity !== undefined && v.Capacity >= parseInt(filters.minCapacity));
    }
    if (filters.maxCapacity) {
      result = result.filter(v => v.Capacity !== undefined && v.Capacity <= parseInt(filters.maxCapacity));
    }

    // Sort
    result.sort((a, b) => {
      let aVal: any, bVal: any;
      switch (filters.sortBy) {
        case 'plate':
          aVal = a.Plate || '';
          bVal = b.Plate || '';
          break;
        case 'group':
          aVal = a.GroupName || '';
          bVal = b.GroupName || '';
          break;
        case 'brand':
          aVal = a.BrandName || '';
          bVal = b.BrandName || '';
          break;
        case 'capacity':
          aVal = a.Capacity || 0;
          bVal = b.Capacity || 0;
          break;
        case 'registerDate':
          aVal = a.RegisterDate ? new Date(a.RegisterDate).getTime() : 0;
          bVal = b.RegisterDate ? new Date(b.RegisterDate).getTime() : 0;
          break;
        default:
          aVal = a.Plate || '';
          bVal = b.Plate || '';
      }

      if (filters.sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return result;
  }, [vehicles, filters]);

  // Pagination
  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentVehicles = filteredVehicles.slice(startIndex, startIndex + itemsPerPage);

  // Reset page when filters change
  const handleFilterChange = (key: keyof FilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      search: '',
      groupId: '',
      vehicleTypeId: '',
      brand: '',
      minCapacity: '',
      maxCapacity: '',
      sortBy: 'plate',
      sortOrder: 'asc',
    });
    setCurrentPage(1);
  };

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.groupId) count++;
    if (filters.vehicleTypeId) count++;
    if (filters.brand) count++;
    if (filters.minCapacity) count++;
    if (filters.maxCapacity) count++;
    return count;
  }, [filters]);

  // Generate page numbers
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  // ============ SAU KHI GỌI TẤT CẢ HOOK, MỚI ĐẾN PHẦN RENDER CÓ ĐIỀU KIỆN ============
  
  // Kiểm tra loading và error SAU KHI đã gọi tất cả Hook
  if (isLoading) {
    return <LoadingSpinner />;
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

  // Render chính
  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937]">Quản lý phương tiện</h1>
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
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full sm:w-56 pl-9 pr-4 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] focus:ring-2 focus:ring-[#005BAA]/10 transition-all text-[#1F2937] placeholder:text-[#9CA3AF]"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`relative flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showFilters || activeFilterCount > 0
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

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-5 mb-6 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-[#1F2937]">Bộ lọc nâng cao</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-[#9CA3AF] hover:text-[#1F2937] transition-colors flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Xóa tất cả
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Group Filter */}
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                <Users className="w-3.5 h-3.5 inline mr-1" />
                Nhóm xe
              </label>
              <select
                value={filters.groupId}
                onChange={(e) => handleFilterChange('groupId', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="">Tất cả nhóm</option>
                {uniqueGroups.map(group => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Vehicle Type Filter */}
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                <Tag className="w-3.5 h-3.5 inline mr-1" />
                Loại xe
              </label>
              <select
                value={filters.vehicleTypeId}
                onChange={(e) => handleFilterChange('vehicleTypeId', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="">Tất cả loại</option>
                {uniqueTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Brand Filter */}
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                <Building2 className="w-3.5 h-3.5 inline mr-1" />
                Thương hiệu
              </label>
              <select
                value={filters.brand}
                onChange={(e) => handleFilterChange('brand', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="">Tất cả thương hiệu</option>
                {uniqueBrands.map(brand => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            {/* Capacity Range */}
            <div>
              <label className="block text-xs font-medium text-[#4B5563] mb-1.5">
                <Truck className="w-3.5 h-3.5 inline mr-1" />
                Sức chứa
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Tối thiểu"
                  value={filters.minCapacity}
                  onChange={(e) => handleFilterChange('minCapacity', e.target.value)}
                  className="w-1/2 px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937] placeholder:text-[#9CA3AF]"
                />
                <input
                  type="number"
                  placeholder="Tối đa"
                  value={filters.maxCapacity}
                  onChange={(e) => handleFilterChange('maxCapacity', e.target.value)}
                  className="w-1/2 px-3 py-2 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937] placeholder:text-[#9CA3AF]"
                />
              </div>
            </div>
          </div>

          {/* Sort Options */}
          <div className="mt-4 pt-4 border-t border-[#D9E2EC] flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#4B5563] font-medium">Sắp xếp theo:</span>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="plate">Biển số</option>
                <option value="group">Nhóm xe</option>
                <option value="brand">Thương hiệu</option>
                <option value="capacity">Sức chứa</option>
                <option value="registerDate">Ngày đăng ký</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#4B5563] font-medium">Thứ tự:</span>
              <select
                value={filters.sortOrder}
                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[#D9E2EC] bg-white text-sm focus:outline-none focus:border-[#005BAA] text-[#1F2937]"
              >
                <option value="asc">Tăng dần</option>
                <option value="desc">Giảm dần</option>
              </select>
            </div>
            
            {activeFilterCount > 0 && (
              <span className="text-xs text-[#9CA3AF]">
                Đang áp dụng {activeFilterCount} bộ lọc
              </span>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      {filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#D9E2EC] p-12 text-center">
          <div className="w-16 h-16 bg-[#F6F8FB] rounded-full flex items-center justify-center mx-auto mb-3">
            <Search className="w-8 h-8 text-[#9CA3AF]" />
          </div>
          <p className="text-[#4B5563]">Không tìm thấy xe nào</p>
          <p className="text-sm text-[#9CA3AF] mt-1">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#D9E2EC] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#F6F8FB] border-b border-[#D9E2EC]">
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">STT</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Biển số</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Nhóm</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Thương hiệu</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Loại xe</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Sức chứa</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Ngày đăng ký</th>
                  <th className="py-3 px-4 text-left text-xs font-semibold text-[#4B5563] uppercase tracking-wider">Ngày hết hạn</th>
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
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E8F0FE] text-[#005BAA]">
                        {vehicle.VehicleTypeName || 'Xe'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.Capacity !== undefined && vehicle.Capacity > 0 
                        ? `${vehicle.Capacity} chỗ` 
                        : '---'}
                    </td>
                    <td className="py-3 px-4 text-[#4B5563]">
                      {vehicle.RegisterDate ? formatDate(vehicle.RegisterDate) : '---'}
                    </td>
                    <td className="py-3 px-4">
                      {vehicle.NextRegisterDate ? (
                        <span className="text-[#4B5563]">
                          {formatDate(vehicle.NextRegisterDate)}
                        </span>
                      ) : (
                        '---'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#D9E2EC] bg-[#F6F8FB]">
              <div className="text-xs text-[#4B5563] order-2 sm:order-1">
                Hiển thị <span className="font-medium">{startIndex + 1}</span> -{' '}
                <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredVehicles.length)}</span>{' '}
                / <span className="font-medium">{filteredVehicles.length}</span> xe
              </div>
              
              <div className="flex items-center gap-1 order-1 sm:order-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`
                    p-2 rounded-lg border transition-colors
                    ${currentPage === 1
                      ? 'border-[#D9E2EC] text-[#D9E2EC] cursor-not-allowed'
                      : 'border-[#D9E2EC] text-[#4B5563] hover:bg-white hover:border-[#005BAA]'
                    }
                  `}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                {getPageNumbers().map((page, index) => (
                  <button
                    key={index}
                    onClick={() => typeof page === 'number' && setCurrentPage(page)}
                    className={`
                      min-w-[32px] px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                      ${page === currentPage
                        ? 'bg-[#005BAA] text-white shadow-sm'
                        : page === '...'
                          ? 'text-[#4B5563] cursor-default'
                          : 'text-[#4B5563] hover:bg-white hover:border hover:border-[#D9E2EC]'
                      }
                    `}
                    disabled={page === '...'}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className={`
                    p-2 rounded-lg border transition-colors
                    ${currentPage === totalPages
                      ? 'border-[#D9E2EC] text-[#D9E2EC] cursor-not-allowed'
                      : 'border-[#D9E2EC] text-[#4B5563] hover:bg-white hover:border-[#005BAA]'
                    }
                  `}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VehicleList;