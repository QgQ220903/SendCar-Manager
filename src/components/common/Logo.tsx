import React, { useState } from 'react';
// Import trực tiếp file ảnh
import logoImage from '../../assets/far-eastern-logo.png';

interface LogoProps {
  variant?: 'full' | 'icon';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ variant = 'full', className = '' }) => {
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    console.error('Logo image failed to load');
    setImageError(true);
  };

  // Fallback khi ảnh không load được
  if (imageError) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="w-8 h-8 rounded-lg bg-[#2A7DE1] flex items-center justify-center">
          <span className="text-white font-bold text-xs">FEP</span>
        </div>
        {variant === 'full' && (
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#0A1628] leading-tight">Far Eastern</p>
            <p className="text-[10px] text-gray-400 leading-tight">Polytex Vietnam</p>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'icon') {
    return (
      <div className={`w-8 h-8 flex items-center justify-center ${className}`}>
        <img 
          src={logoImage} 
          alt="Far Eastern Polytex" 
          className="w-full h-full object-contain"
          onError={handleImageError}
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img 
        src={logoImage} 
        alt="Far Eastern Polytex" 
        className="h-8 w-auto object-contain"
        onError={handleImageError}
      />
      <div className="hidden sm:block">
        <p className="text-sm font-semibold text-[#0A1628] leading-tight">Far Eastern</p>
        <p className="text-[10px] text-gray-400 leading-tight">Polytex Vietnam</p>
      </div>
    </div>
  );
};

export default Logo;