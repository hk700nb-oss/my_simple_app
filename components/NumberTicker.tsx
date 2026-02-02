
import React, { useEffect, useState, useRef } from 'react';

interface NumberTickerProps {
  value: number;
  currencySymbol?: string;
  decimals?: number;
  className?: string;
  label?: string;
}

const NumberTicker: React.FC<NumberTickerProps> = ({ 
  value, 
  currencySymbol = "¥", 
  decimals = 4, 
  className = "",
  label = ""
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  
  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {label && <span className="text-slate-400 text-sm font-medium mb-1 uppercase tracking-wider">{label}</span>}
      <div className="flex items-baseline gap-1">
        <span className="text-2xl md:text-3xl font-bold text-emerald-400 mr-1 opacity-80">{currencySymbol}</span>
        <span className="text-4xl md:text-6xl font-extrabold font-mono-custom tracking-tighter text-white">
          {displayValue.toLocaleString(undefined, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })}
        </span>
      </div>
    </div>
  );
};

export default NumberTicker;
