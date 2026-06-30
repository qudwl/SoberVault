import React from 'react';

interface MetricDisplayProps {
  value: number | string;
  label: string;
  valueClass?: string;
  className?: string;
}

export const MetricDisplay: React.FC<MetricDisplayProps> = ({
  value,
  label,
  valueClass = 'text-indigo-400',
  className = ''
}) => {
  return (
    <div className={`bg-slate-950 border border-zinc-800/40 p-2.5 rounded-xl ${className}`}>
      <span className={`block text-2xl font-black font-mono tracking-tight ${valueClass}`}>
        {value}
      </span>
      <span className="block text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-1 text-center truncate">
        {label}
      </span>
    </div>
  );
};
export default MetricDisplay;
