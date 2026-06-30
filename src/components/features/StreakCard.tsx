import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MetricDisplay } from '../ui/MetricDisplay';
import { DollarSign, Trash2, History, FileText } from 'lucide-react';
import type { ComputedStreak } from '../../hooks/useStreakManager';

interface StreakCardProps {
  streak: ComputedStreak;
  onReset: (id: string) => void;
  onDelete: (id: string, title: string) => void;
}

export const StreakCard: React.FC<StreakCardProps> = ({ streak, onReset, onDelete }) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-lg shadow-black/10 hover:border-zinc-700/60 transition-colors">
      {/* Card Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-extrabold text-lg text-zinc-100">{streak.title}</h3>
          <p className="text-[11px] text-zinc-500 font-semibold mt-0.5 uppercase tracking-wider flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-zinc-600" />
            {t('dashboard.rate_prefix')}{streak.currency}{streak.costPerDay}{t('dashboard.rate_suffix')}
          </p>
        </div>
        <button
          onClick={() => onDelete(streak.id, streak.title)}
          className="text-zinc-600 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/5 transition-all cursor-pointer"
          title="Delete Tracker"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Counter Values Grid */}
      <div className="grid grid-cols-4 gap-2 text-center select-none">
        <MetricDisplay value={streak.days} label={t('dashboard.units.days')} />
        <MetricDisplay value={streak.hours} label={t('dashboard.units.hours')} />
        <MetricDisplay value={streak.minutes} label={t('dashboard.units.minutes')} />
        <MetricDisplay value={streak.seconds} label={t('dashboard.units.seconds')} valueClass="text-emerald-400" />
      </div>

      {/* Metrics & Info Actions Footer */}
      <div className="flex items-center justify-between border-t border-zinc-800/50 pt-4 text-xs">
        <div>
          <span className="text-zinc-500">{t('dashboard.savings_prefix')}</span>
          <span className="font-bold text-emerald-400 font-mono">
            {streak.currency}{streak.savings.toFixed(3)}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-800 font-medium transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <History className="w-3.5 h-3.5" />
            <span>{t('dashboard.btn_history')} ({streak.resetsCount})</span>
          </button>
          <button
            type="button"
            onClick={() => onReset(streak.id)}
            className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer active:scale-95"
          >
            {t('dashboard.btn_reset_streak')}
          </button>
        </div>
      </div>

      {/* Expandable History Logs */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-zinc-800/40 space-y-2 max-h-40 overflow-y-auto">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> {t('dashboard.log_title')}
          </h4>
          {streak.resetsCount === 0 ? (
            <p className="text-xs text-zinc-500 italic">{t('dashboard.log_empty')}</p>
          ) : (
            <div className="space-y-2">
              {streak.resets.map((reset, rIdx) => (
                <div key={rIdx} className="bg-slate-950 border border-zinc-800/40 p-2 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>{t('dashboard.log_prefix')}{streak.resetsCount - rIdx}</span>
                    <span>{new Date(reset.timestamp).toLocaleString()}</span>
                  </div>
                  {reset.reason && (
                    <p className="text-zinc-300 font-medium">"{reset.reason}"</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StreakCard;
