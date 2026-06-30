import React from 'react';
import { useTranslation } from 'react-i18next';

interface ColorOption {
  name: string;
  hex: string;
  textClass: string;
  bgClass: string;
}

interface GameGridProps {
  word: string;
  colorHex: string;
  score: number;
  total: number;
  timeLeft: number;
  options: ColorOption[];
  onAnswer: (colorName: string) => void;
}

export const GameGrid: React.FC<GameGridProps> = ({
  word,
  colorHex,
  score,
  total,
  timeLeft,
  options,
  onAnswer
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 w-full">
      {/* Score and Timer Bar */}
      <div className="flex justify-between items-center bg-slate-950 border border-zinc-800/30 px-4 py-2.5 rounded-xl text-xs">
        <div>
          <span className="text-zinc-500">{t('emergency.label_score')}</span>
          <span className="font-bold text-emerald-400 font-mono">{score} / {total}</span>
        </div>
        <div>
          <span className="text-zinc-500">{t('emergency.label_time_left')}</span>
          <span className="font-bold text-amber-400 font-mono text-sm">{timeLeft}s</span>
        </div>
      </div>

      {/* Stimulus word display */}
      <div className="bg-slate-950 border border-zinc-800/40 rounded-2xl py-12 text-center flex items-center justify-center select-none shadow-inner min-h-[140px]">
        <span
          className="text-5xl font-black tracking-widest transition-all duration-75 uppercase"
          style={{ color: colorHex }}
        >
          {t(`emergency.colors.${word}`)}
        </span>
      </div>

      {/* Color choices input grid */}
      <div className="grid grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt.name}
            onClick={() => onAnswer(opt.name)}
            className={`text-white py-3.5 rounded-xl font-bold text-sm shadow-md active:scale-98 transition-all cursor-pointer ${opt.bgClass}`}
          >
            {t(`emergency.colors.${opt.name}`)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GameGrid;
