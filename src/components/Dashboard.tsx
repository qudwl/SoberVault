import React, { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import { useStreakManager } from '../hooks/useStreakManager';
import { useTranslation } from 'react-i18next';
import { LanguageSelector } from './LanguageSelector';
import { StreakCard } from './features/StreakCard';
import { SelectField } from './ui/SelectField';
import {
  Lock,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  Flame,
  Award,
  AlertTriangle,
  X
} from 'lucide-react';

interface DashboardProps {
  onOpenEmergency: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onOpenEmergency }) => {
  const { lock, updateWhyVault, vaultData } = useVault();
  const { t } = useTranslation();
  const {
    streaks,
    activeCount,
    totalSavings,
    longestStreakTitle,
    longestStreakMs,
    longestStreakDays,
    longestStreakHours,
    addStreak,
    resetStreak,
    deleteStreak
  } = useStreakManager();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState<string | null>(null); // streak ID
  const [resetReason, setResetReason] = useState('');
  
  // Add Streak Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCost, setNewCost] = useState('0');
  const [newCurrency, setNewCurrency] = useState('$');

  // Why Vault Editor State
  const [isEditingWhy, setIsEditingWhy] = useState(false);
  const [whyList, setWhyList] = useState<string[]>([]);
  const [newWhyItem, setNewWhyItem] = useState('');

  // Sync state for local Why Vault editor when vaultData loads
  useEffect(() => {
    if (vaultData) {
      setWhyList(vaultData.whyVault);
    }
  }, [vaultData]);

  if (!vaultData) return null;

  const renderLongestStreak = () => {
    if (longestStreakMs <= 0) return t('dashboard.metric_longest_none');
    const dayChar = t('dashboard.units.days').toLowerCase().charAt(0);
    const hourChar = t('dashboard.units.hours').toLowerCase().charAt(0);
    return `${longestStreakDays}${dayChar} ${longestStreakHours}${hourChar}`;
  };

  const handleAddStreak = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    const cost = parseFloat(newCost) || 0;
    await addStreak(newTitle.trim(), cost, newCurrency);
    
    // Reset form
    setNewTitle('');
    setNewCost('0');
    setNewCurrency('$');
    setShowAddModal(false);
  };

  const handleConfirmReset = async () => {
    if (showResetModal) {
      await resetStreak(showResetModal, resetReason.trim() || undefined);
      setShowResetModal(null);
      setResetReason('');
    }
  };

  const handleSaveWhy = async () => {
    await updateWhyVault(whyList);
    setIsEditingWhy(false);
  };

  const handleAddWhyItem = () => {
    if (newWhyItem.trim()) {
      setWhyList([...whyList, newWhyItem.trim()]);
      setNewWhyItem('');
    }
  };

  const handleRemoveWhyItem = (index: number) => {
    setWhyList(whyList.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-zinc-100 flex flex-col">
      {/* Top Header/Navigation */}
      <nav className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/30 rounded-xl flex items-center justify-center text-indigo-400 font-extrabold tracking-wider">
            SV
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight block">{t('dashboard.brand')}</span>
            <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider block">
              {t('dashboard.tagline')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSelector />
          <button
            onClick={lock}
            className="flex items-center gap-2 bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-800 transition-all cursor-pointer animate-in fade-in"
          >
            <Lock className="w-4 h-4 text-indigo-400" />
            {t('dashboard.btn_lock')}
          </button>
        </div>
      </nav>

      {/* Main Content View */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-8 space-y-8 pb-32">
        {/* Urgent Button Banner */}
        <div className="bg-gradient-to-r from-amber-600/10 to-indigo-600/10 border border-amber-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center md:text-left">
            <h2 className="text-lg font-bold text-amber-400 flex items-center justify-center md:justify-start gap-2">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              {t('dashboard.craving_title')}
            </h2>
            <p className="text-xs text-zinc-400 max-w-xl">
              {t('dashboard.craving_text')}
            </p>
          </div>
          <button
            onClick={onOpenEmergency}
            className="w-full md:w-auto bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-bold py-3 px-6 rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all text-sm cursor-pointer whitespace-nowrap"
          >
            {t('dashboard.craving_btn')}
          </button>
        </div>

        {/* Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block">
                {t('dashboard.metric_active_streaks')}
              </span>
              <span className="text-2xl font-black text-zinc-100">{activeCount}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block">
                {t('dashboard.metric_estimated_savings')}
              </span>
              <span className="text-2xl font-black text-emerald-400 font-mono">
                ${totalSavings.toFixed(4)}
              </span>
            </div>
          </div>

          <div className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block">
                {t('dashboard.metric_longest_record')}
              </span>
              <span className="text-2xl font-black text-amber-400 block truncate max-w-[180px]">
                {longestStreakTitle} ({renderLongestStreak()})
              </span>
            </div>
          </div>
        </section>

        {/* Streaks Header & Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              {t('dashboard.title_sobriety_streaks')}
            </h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-indigo-600/5 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              {t('dashboard.btn_add_tracker')}
            </button>
          </div>

          {activeCount === 0 ? (
            <div className="bg-slate-900/50 border border-zinc-800/50 border-dashed rounded-2xl p-12 text-center text-zinc-400 space-y-4">
              <p className="text-sm">{t('dashboard.no_trackers_text')}</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-4 py-2.5 rounded-xl border border-zinc-700/60 font-semibold transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t('dashboard.btn_create_first_tracker')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {streaks.map((streak) => (
                <StreakCard
                  key={streak.id}
                  streak={streak}
                  onReset={setShowResetModal}
                  onDelete={(id, title) => {
                    if (confirm(t('dashboard.delete_confirm', { title }))) {
                      deleteStreak(id);
                    }
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* Why Vault Editor Section */}
        <section className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              {t('dashboard.why_vault_title')}
            </h2>
            <button
              onClick={() => {
                if (isEditingWhy) {
                  handleSaveWhy();
                } else {
                  setIsEditingWhy(true);
                }
              }}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-3.5 py-1.5 rounded-lg border border-zinc-700/60 font-semibold transition-all cursor-pointer"
            >
              {isEditingWhy ? t('dashboard.btn_save_reminders') : t('dashboard.btn_edit_reminders')}
            </button>
          </div>

          {isEditingWhy ? (
            <div className="space-y-3">
              {whyList.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const updated = [...whyList];
                      updated[idx] = e.target.value;
                      setWhyList(updated);
                    }}
                    className="flex-1 bg-slate-950 border border-zinc-800 text-zinc-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleRemoveWhyItem(idx)}
                    className="text-zinc-500 hover:text-rose-400 p-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={t('dashboard.placeholder_why')}
                  value={newWhyItem}
                  onChange={(e) => setNewWhyItem(e.target.value)}
                  className="flex-1 bg-slate-950 border border-zinc-800 text-zinc-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleAddWhyItem}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-lg cursor-pointer"
                >
                  {t('dashboard.btn_add')}
                </button>
              </div>
            </div>
          ) : (
            <ul className="space-y-2 list-disc list-inside text-sm text-zinc-400">
              {vaultData.whyVault.map((why, idx) => (
                <li key={idx} className="leading-relaxed">
                  {why}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* CREATE TRACKER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">{t('dashboard.modal_create_title')}</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-200 p-1.5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStreak} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                  {t('dashboard.label_tracker_title')}
                </label>
                <input
                  type="text"
                  placeholder={t('dashboard.placeholder_tracker_title')}
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                    {t('dashboard.label_cost_day')}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                    className="w-full bg-slate-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                    {t('dashboard.label_currency')}
                  </label>
                  <SelectField
                    value={newCurrency}
                    onChange={setNewCurrency}
                    options={[
                      { value: '$', label: '$ (USD)' },
                      { value: '€', label: '€ (EUR)' },
                      { value: '£', label: '£ (GBP)' },
                      { value: '¥', label: '¥ (JPY)' }
                    ]}
                    className="w-full"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
                >
                  {t('dashboard.btn_cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
                >
                  {t('dashboard.btn_create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESET CONFIRMATION MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-amber-500">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-lg">{t('dashboard.modal_reset_title')}</h3>
            </div>
            
            <p className="text-sm text-zinc-400 leading-relaxed">
              {t('dashboard.modal_reset_text')}
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                {t('dashboard.label_reset_reason')}
              </label>
              <textarea
                placeholder={t('dashboard.placeholder_reset_reason')}
                value={resetReason}
                onChange={(e) => setResetReason(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowResetModal(null);
                  setResetReason('');
                }}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
              >
                {t('dashboard.btn_cancel')}
              </button>
              <button
                onClick={handleConfirmReset}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
              >
                {t('dashboard.btn_reset_streak')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
