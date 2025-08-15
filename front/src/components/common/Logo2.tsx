import React from 'react';

interface MuseumLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

const MuseumLogo: React.FC<MuseumLogoProps> = ({ 
  width = 400, 
  height = 120, 
  className = '' 
}) => {
  return (
    <div className={`inline-block ${className}`}>
      <svg 
        width={width} 
        height={height} 
        viewBox="0 0 400 120" 
        xmlns="http://www.w3.org/2000/svg"
        className="select-none"
      >
        <defs>
          <linearGradient id="textGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style={{stopColor: '#F9F2C9', stopOpacity: 1}} />
            <stop offset="50%" style={{stopColor: '#FFAEC9', stopOpacity: 1}} />
            <stop offset="100%" style={{stopColor: '#CCE9FF', stopOpacity: 1}} />
          </linearGradient>
          <filter id="dropshadow">
            <feDropShadow 
              dx="1.5" 
              dy="1.5" 
              stdDeviation="0.5" 
              floodColor="#F56386" 
              floodOpacity="0.3"
            />
          </filter>
        </defs>
        
        <text 
          x="200" 
          y="70" 
          fontFamily="Arial, sans-serif" 
          fontSize="48" 
          fontWeight="bold" 
          textAnchor="middle" 
          fill="url(#textGradient)" 
          filter="url(#dropshadow)"
          className="font-bold"
        >
          muse:eum
        </text>
      </svg>
    </div>
  );
};

export default MuseumLogo;