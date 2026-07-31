import React, { useState, useEffect } from 'react';
import { Truck, Clock, ChevronDown, Check, Globe } from 'lucide-react';
import { useAppStore, ApiKeyType } from '../../store/appStore';
import Logo from './Logo';

const Header: React.FC = () => {
  const { selectedApiKey, setSelectedApiKey } = useAppStore();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDateTime = (date: Date) => {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const dayName = days[date.getDay()];
    const dateStr = date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const timeStr = date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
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
    // Reload để áp dụng API key mới
    window.location.reload();
  };

  return (
    <header className="bg-white border-b border-[#D9E2EC] h-14 flex items-center px-4 md:px-6 sticky top-0 z-30">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <Logo variant="icon" />
        <div className="hidden sm:block">
          <span className="text-sm font-semibold text-[#0A1628]">SendCar</span>
          <span className="text-sm font-light text-[#9CA3AF] ml-1">Manager</span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3">
        {/* API Key Selector */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F8FB] border border-[#D9E2EC] hover:bg-[#E8F0FE] transition-colors text-sm"
          >
            <Globe className="w-3.5 h-3.5 text-[#005BAA]" />
            <span className="font-medium text-[#1F2937]">
              {selectedApiKey === 'FENC' ? 'FENC' : 'Polytex'}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-[#9CA3AF] transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowDropdown(false)} 
              />
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-xl border border-[#D9E2EC] shadow-lg z-50 overflow-hidden">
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
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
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
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F8FB] border border-[#D9E2EC] text-sm text-[#4B5563]">
          <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span>{formatDateTime(currentTime)}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;