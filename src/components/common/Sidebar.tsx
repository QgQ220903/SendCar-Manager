import React from 'react';
import { 
  Truck, 
  MapPin,
  Activity
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  path: string;
}

const Sidebar: React.FC = () => {
  const { sidebarOpen, currentPage, setCurrentPage } = useAppStore();

  const navItems: NavItem[] = [

    { 
      icon: <Truck size={18} />, 
      label: 'Danh sách xe', 
      path: 'vehicles' 
    },
    { 
      icon: <Activity size={18} />, 
      label: 'Theo dõi xe', 
      path: 'live-tracking' 
    },
        { 
      icon: <MapPin size={18} />, 
      label: 'Lịch sử GPS', 
      path: 'gps-history' 
    },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => useAppStore.getState().setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen w-[240px] bg-white z-50
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-0
          flex flex-col
          border-r border-[#D9E2EC]
          shadow-[2px_0_8px_rgba(0,0,0,0.04)]
        `}
        style={{ height: 'calc(100vh - 64px)', top: '64px' }}
      >
        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {/* Menu header */}
          <div className="px-3 mb-4">
            <p className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider">
              Điều hướng
            </p>
          </div>

          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentPage === item.path;
              return (
                <li key={item.path}>
                  <button
                    onClick={() => setCurrentPage(item.path)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                      transition-all duration-200 text-left
                      ${isActive
                        ? 'bg-[#E8F0FE] text-[#005BAA] font-medium shadow-sm'
                        : 'text-[#4B5563] hover:bg-[#F6F8FB] hover:text-[#1F2937]'
                      }
                    `}
                  >
                    <span className={`
                      flex-shrink-0 transition-colors duration-200
                      ${isActive ? 'text-[#005BAA]' : 'text-[#9CA3AF]'}
                    `}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                    {isActive && (
                      <span className="ml-auto w-1 h-5 bg-[#005BAA] rounded-full"></span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;