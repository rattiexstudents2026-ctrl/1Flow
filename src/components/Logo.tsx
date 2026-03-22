
import React from 'react';
import { Zap } from 'lucide-react';

interface LogoProps {
  size?: number;
  className?: string;
}

export default function Logo({ size = 64, className = "" }: LogoProps) {
  return (
    <div 
      style={{ width: size, height: size }}
      className={`relative overflow-hidden ${className}`}
    >
      <img 
        src="/1flow-icon.svg?v=15" 
        alt="1Flow Logo" 
        className="w-full h-full object-contain"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
