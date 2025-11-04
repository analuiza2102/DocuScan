import React from 'react';
import { ScanText } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  return (
    <div className="flex items-center gap-2">
      <div className="bg-primary rounded-lg p-2">
        <ScanText className={`${sizeClasses[size]} text-white`} />
      </div>
      {showText && (
        <span className={`${textSizeClasses[size]} text-foreground`}>
          DocuScan
        </span>
      )}
    </div>
  );
};
