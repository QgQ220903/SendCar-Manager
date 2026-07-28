import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-10 h-10 border-2 border-gray-200 border-t-[#2A7DE1] rounded-full animate-spin"></div>
      <p className="mt-3 text-sm text-gray-500">Đang tải dữ liệu...</p>
    </div>
  );
};

export default LoadingSpinner;