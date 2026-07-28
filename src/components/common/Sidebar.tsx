// src/components/common/Sidebar.tsx
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  Navigation,
  FileText,
  Users, 
  Wrench, 
  Settings, 
  LogOut,
  ChevronRight,
  ChevronDown,
  Calendar,
  Fuel,
  Map,
  MapPin,
  Building2,
  AlertTriangle,
  Thermometer,
  Camera,
  Gauge
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import Logo from './Logo';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
  badge?: number;
  children?: NavItem[];
}

const Sidebar: React.FC = () => {
  const { sidebarOpen, currentPage, setCurrentPage } = useAppStore();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['reports']);

  const toggleMenu = (path: string) => {
    setExpandedMenus(prev =>
      prev.includes(path)
        ? prev.filter(p => p !== path)
        : [...prev, path]
    );
  };

  const navItems: NavItem[] = [
    { 
      icon: <LayoutDashboard className="w-5 h-5" />, 
      label: 'Dashboard', 
      path: 'dashboard' 
    },
    { 
      icon: <Truck className="w-5 h-5" />, 
      label: 'Quản lý xe', 
      path: 'vehicles' 
    },
    { 
      icon: <Navigation className="w-5 h-5" />, 
      label: 'Theo dõi xe', 
      path: 'live-tracking' 
    },
    { 
      icon: <FileText className="w-5 h-5" />, 
      label: 'Báo cáo', 
      path: 'reports',
      children: [
        { icon: <Gauge className="w-4 h-4" />, label: 'Km hàng ngày', path: 'report-daily' },
        { icon: <Fuel className="w-4 h-4" />, label: 'Nhiên liệu', path: 'report-fuel' },
        { icon: <Map className="w-4 h-4" />, label: 'Hành trình', path: 'report-trip' },
        { icon: <MapPin className="w-4 h-4" />, label: 'Ra vào điểm', path: 'report-point' },
        { icon: <Building2 className="w-4 h-4" />, label: 'Trạm thu phí', path: 'report-tollgate' },
        { icon: <Calendar className="w-4 h-4" />, label: 'Dừng đỗ', path: 'report-stop' },
        { icon: <AlertTriangle className="w-4 h-4" />, label: 'Vi phạm', path: 'report-violation' },
        { icon: <Thermometer className="w-4 h-4" />, label: 'Nhiệt độ', path: 'report-temperature' },
      ]
    },
    { 
      icon: <Users className="w-5 h-5" />, 
      label: 'Tài xế', 
      path: 'drivers',
      badge: 12 
    },
    { 
      icon: <Wrench className="w-5 h-5" />, 
      label: 'Bảo trì', 
      path: 'maintenance',
      badge: 3 
    },
    { 
      icon: <Camera className="w-5 h-5" />, 
      label: 'Hình ảnh', 
      path: 'images' 
    },
    { 
      icon: <Settings className="w-5 h-5" />, 
      label: 'Cài đặt', 
      path: 'settings' 
    },
  ];

  const renderNavItem = (item: NavItem, depth: number = 0) => {
    const isExpanded = expandedMenus.includes(item.path);
    const isActive = currentPage === item.path;
    const hasChildren = item.children && item.children.length > 0;

    return (
      <li key={item.path}>
        <button
          onClick={() => {
            if (hasChildren) {
              toggleMenu(item.path);
            } else {
              setCurrentPage(item.path);
            }
          }}
          className={`
            w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg text-sm
            transition-all duration-200 text-left
            ${depth > 0 ? 'pl-10' : ''}
            ${isActive && !hasChildren
              ? 'bg-[#E8F0FE] text-[#005BAA] font-medium shadow-sm'
              : isActive && hasChildren
                ? 'text-[#005BAA] font-medium'
                : 'text-[#4B5563] hover:bg-[#F6F8FB] hover:text-[#1F2937]'
            }
          `}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`
              flex-shrink-0
              ${isActive ? 'text-[#005BAA]' : 'text-[#9CA3AF]'}
            `}>
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {item.badge && (
              <span className={`
                px-2 py-0.5 text-[10px] font-medium rounded-full
                ${isActive 
                  ? 'bg-[#005BAA] text-white' 
                  : 'bg-[#D9E2EC] text-[#4B5563]'
                }
              `}>
                {item.badge}
              </span>
            )}
            {hasChildren && (
              <span className="text-[#9CA3AF]">
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </span>
            )}
            {isActive && !hasChildren && (
              <ChevronRight className="w-4 h-4 text-[#005BAA]" />
            )}
          </div>
        </button>

        {/* Children */}
        {hasChildren && isExpanded && (
          <ul className="mt-0.5 space-y-0.5">
            {item.children!.map(child => renderNavItem(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => useAppStore.getState().setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen w-64 bg-white z-50
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-0
          flex flex-col
          border-r border-[#D9E2EC]
          shadow-sm
        `}
      >
        {/* Logo Area */}
        <div className="flex-shrink-0 h-16 flex items-center px-4 border-b border-[#D9E2EC]">
          <Logo />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="px-3 mb-3">
            <p className="text-[10px] font-medium text-[#9CA3AF] uppercase tracking-wider">Điều hướng</p>
          </div>
          <ul className="space-y-0.5">
            {navItems.map(item => renderNavItem(item))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="flex-shrink-0 p-4 border-t border-[#D9E2EC]">
          <button
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-[#4B5563] hover:bg-[#F6F8FB] hover:text-[#1F2937] transition-colors duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Đăng xuất</span>
          </button>
          <div className="mt-3 px-4 flex items-center justify-between">
            <p className="text-[10px] text-[#9CA3AF]">Version 1.0.0</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]"></span>
              <span className="text-[10px] text-[#9CA3AF]">Online</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;