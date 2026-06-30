import React from 'react';
import { useTranslation } from 'react-i18next';

interface BreathingCircleProps {
  timeLeft: number;
  isRunning: boolean;
  label: string;
  instruction: string;
  colorClass: string;
  scaleClass: string;
}

export const BreathingCircle: React.FC<BreathingCircleProps> = ({
  timeLeft,
  isRunning,
  label,
  instruction,
  colorClass,
  scaleClass
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center space-y-6 w-full">
      {/* Breathing Circle Visualization */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Outer pulsing ring */}
        <div
          className={`absolute w-full h-full rounded-full border border-dashed border-zinc-700/50 transition-transform duration-[4000ms] ${
            isRunning ? 'animate-breath' : ''
          }`}
        />
        {/* Inner breathing ball */}
        <div
          className={`w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-[4000ms] ease-in-out select-none shadow-xl ${scaleClass}`}
        >
          <span className="text-2xl font-black tracking-tight">{timeLeft}s</span>
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 mt-1">
            {t('emergency.unit_left')}
          </span>
        </div>
      </div>

      {/* Instructions box */}
      <div className={`w-full p-4 border rounded-2xl text-center space-y-1 transition-all ${colorClass}`}>
        <h4 className="font-extrabold text-sm uppercase tracking-widest">{label}</h4>
        <p className="text-xs">{instruction}</p>
      </div>
    </div>
  );
};

export default BreathingCircle;
