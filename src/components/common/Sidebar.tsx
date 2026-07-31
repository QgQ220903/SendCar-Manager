import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  Navigation,
  FileText,
  Settings, 
  ChevronRight,
  ChevronDown,
  Gauge,
  MapPin
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import Logo from './Logo';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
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

  // Chỉ giữ các menu cần thiết
  const navItems: NavItem[] = [
    { 
      icon: <MapPin size={20} />, 
      label: 'Lịch sử GPS', 
      path: 'gps-history' 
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
            w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm
            transition-all duration-200 text-left
            ${depth > 0 ? 'pl-9' : ''}
            ${isActive && !hasChildren
              ? 'bg-gradient-to-r from-[#E8F0FE] to-[#F0F6FF] text-[#005BAA] font-medium shadow-sm border border-[#D9E2EC]/50'
              : isActive && hasChildren
                ? 'text-[#005BAA] font-medium'
                : 'text-[#4B5563] hover:bg-[#F6F8FB] hover:text-[#1F2937]'
            }
          `}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`
              flex-shrink-0 transition-colors duration-200
              ${isActive ? 'text-[#005BAA]' : 'text-[#9CA3AF] group-hover:text-[#4B5563]'}
            `}>
              {item.icon}
            </span>
            <span className="truncate text-[15px]">{item.label}</span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {hasChildren && (
              <span className="text-[#9CA3AF] transition-transform duration-200">
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </span>
            )}
            {isActive && !hasChildren && (
              <span className="w-1 h-6 bg-[#005BAA] rounded-full"></span>
            )}
          </div>
        </button>

        {/* Children */}
        {hasChildren && isExpanded && (
          <ul className="mt-1 space-y-0.5 border-l-2 border-[#E8F0FE] ml-4 pl-2">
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
          className="fixed inset-0 bg-[#0A1628]/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => useAppStore.getState().setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen w-[280px] bg-white z-50
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-0
          flex flex-col
          border-r border-[#D9E2EC]/60
          shadow-[2px_0_12px_rgba(0,0,0,0.04)]
        `}
      >
        {/* Logo Area */}
        <div className="flex-shrink-0 h-[72px] flex items-center px-5 border-b border-[#D9E2EC]/60 bg-gradient-to-r from-white to-[#F8FAFC]">
          <Logo />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="px-2 mb-3">
            <p className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-[0.08em]">Menu</p>
          </div>
          <ul className="space-y-0.5">
            {navItems.map(item => renderNavItem(item))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="flex-shrink-0 px-5 py-4 border-t border-[#D9E2EC]/60 bg-gradient-to-r from-[#F8FAFC] to-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]"></span>
              </span>
              <span className="text-[11px] text-[#9CA3AF] font-medium">Sẵn sàng</span>
            </div>
            <span className="text-[10px] text-[#C5CDD8] font-medium tracking-wider">v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;