import React, { useState, useEffect } from 'react';
import { Menu, ChevronDown, Check, Globe } from 'lucide-react';
import { useAppStore, ApiKeyType } from '../../store/appStore';
import Logo from './Logo';

const Header: React.FC = () => {
  const { toggleSidebar, selectedApiKey, setSelectedApiKey } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showDropdown, setShowDropdown] = useState(false);

  // Cập nhật thời gian mỗi giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format thời gian
  const formatDateTime = (date: Date) => {
    const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    const dayName = days[date.getDay()];
    const dateStr = date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const timeStr = date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    return `${dayName}, ${dateStr} ${timeStr}`;
  };

  const apiKeyOptions: { value: ApiKeyType; label: string; color: string }[] = [
    { value: 'FENC', label: 'FENC', color: '#005BAA' },
    { value: 'POLYTEX', label: 'Polytex', color: '#EDAE1F' },
  ];

  const handleApiKeyChange = (key: ApiKeyType) => {
    setSelectedApiKey(key);
    setShowDropdown(false);
    // Reload lại dữ liệu sau khi đổi key
    window.location.reload();
  };

  return (
    <header className="bg-white border-b border-[#D9E2EC] h-16 flex items-center px-4 md:px-8 sticky top-0 z-30">
      <button
        onClick={toggleSidebar}
        className="p-2 -ml-2 rounded-lg hover:bg-[#F6F8FB] transition-colors lg:hidden"
        aria-label="Toggle sidebar"
      >
        <Menu className="w-5 h-5 text-[#4B5563]" />
      </button>

      <div className="ml-2 lg:ml-0">
        <Logo variant="icon" />
      </div>

      <div className="ml-auto flex items-center gap-4">
        {/* API Key Selector */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F6F8FB] border border-[#D9E2EC] hover:bg-[#E8F0FE] transition-colors"
          >
            <Globe className="w-4 h-4 text-[#005BAA]" />
            <span className="text-sm font-medium text-[#1F2937]">
              {selectedApiKey === 'FENC' ? 'FENC' : 'Polytex'}
            </span>
            <ChevronDown className={`w-4 h-4 text-[#9CA3AF] transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowDropdown(false)}
              />
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl border border-[#D9E2EC] shadow-lg z-50 overflow-hidden animate-fade-in">
                {apiKeyOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleApiKeyChange(option.value)}
                    className={`
                      w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors
                      ${selectedApiKey === option.value
                        ? 'bg-[#E8F0FE] text-[#005BAA]'
                        : 'text-[#1F2937] hover:bg-[#F6F8FB]'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: option.color }}
                      />
                      <span>{option.label}</span>
                    </div>
                    {selectedApiKey === option.value && (
                      <Check className="w-4 h-4 text-[#005BAA]" />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Date & Time */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F6F8FB] border border-[#D9E2EC]">
          <span className="text-sm text-[#1F2937]">
            {formatDateTime(currentTime)}
          </span>
        </div>

        {/* User */}
        <div className="flex items-center gap-3 pl-2 border-l border-[#D9E2EC]">
          <div className="w-8 h-8 rounded-full bg-[#005BAA] flex items-center justify-center">
            <span className="text-xs font-medium text-white">AD</span>
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-[#1F2937]">Admin</p>
            <p className="text-xs text-[#9CA3AF]">Quản trị viên</p>
          </div>
          <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
        </div>
      </div>
    </header>
  );
};

export default Header;