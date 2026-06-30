import React, { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import {
  Lock,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  Flame,
  Award,
  AlertTriangle,
  History,
  X,
  FileText
} from 'lucide-react';

interface DashboardProps {
  onOpenEmergency: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onOpenEmergency }) => {
  const { vaultData, lock, addStreak, resetStreak, deleteStreak, updateWhyVault } = useVault();
  const [currentTime, setCurrentTime] = useState(Date.now());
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

  // Expandable history state
  const [expandedHistory, setExpandedHistory] = useState<Record<string, boolean>>({});

  // Sync state for local Why Vault editor when vaultData loads
  useEffect(() => {
    if (vaultData) {
      setWhyList(vaultData.whyVault);
    }
  }, [vaultData]);

  // Global ticker to update counters in real-time (every second)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!vaultData) return null;

  // Calculations
  const activeStreaksCount = vaultData.streaks.length;
  
  // Calculate total savings and find longest streak
  let totalSavings = 0;
  let longestStreakMs = 0;
  let longestStreakTitle = 'None';

  vaultData.streaks.forEach((streak) => {
    const elapsedMs = currentTime - streak.createdAt;
    const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
    totalSavings += Math.max(0, elapsedDays * streak.costPerDay);

    if (elapsedMs > longestStreakMs) {
      longestStreakMs = elapsedMs;
      longestStreakTitle = streak.title;
    }
  });

  const formatLongestStreak = (ms: number) => {
    if (ms <= 0) return '0d';
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${days}d ${hours}h`;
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

  const toggleHistory = (id: string) => {
    setExpandedHistory(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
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
            <span className="font-bold text-lg tracking-tight block">SoberVault</span>
            <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider block">
              100% Local Encrypted PWA
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={lock}
            className="flex items-center gap-2 bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-800 transition-all cursor-pointer"
          >
            <Lock className="w-4 h-4 text-indigo-400" />
            Lock App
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
              Having a Craving?
            </h2>
            <p className="text-xs text-zinc-400 max-w-xl">
              Break the automatic trigger loop immediately. Our 3-step urge flow helps regulate breathing, remind you of your core values, and distract your working memory.
            </p>
          </div>
          <button
            onClick={onOpenEmergency}
            className="w-full md:w-auto bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-bold py-3 px-6 rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition-all text-sm cursor-pointer whitespace-nowrap"
          >
            I am having a craving right now
          </button>
        </div>

        {/* Metrics Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block">Active Streaks</span>
              <span className="text-2xl font-black text-zinc-100">{activeStreaksCount}</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block">Estimated Savings</span>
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
              <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider block">Longest Record</span>
              <span className="text-2xl font-black text-amber-400 block truncate max-w-[180px]">
                {longestStreakTitle} ({formatLongestStreak(longestStreakMs)})
              </span>
            </div>
          </div>
        </section>

        {/* Streaks Header & Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Sobriety Streaks
            </h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 cursor-pointer transition-all shadow-md shadow-indigo-600/5 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Tracker
            </button>
          </div>

          {activeStreaksCount === 0 ? (
            <div className="bg-slate-900/50 border border-zinc-800/50 border-dashed rounded-2xl p-12 text-center text-zinc-400 space-y-4">
              <p className="text-sm">You haven't set up any trackers yet. Encrypted sobriety records will display here.</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-4 py-2.5 rounded-xl border border-zinc-700/60 font-semibold transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Create First Tracker
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {vaultData.streaks.map((streak) => {
                const elapsedMs = currentTime - streak.createdAt;
                const days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
                const hours = Math.floor((elapsedMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((elapsedMs % (1000 * 60)) / 1000);

                const currentSavings = (elapsedMs / (1000 * 60 * 60 * 24)) * streak.costPerDay;

                return (
                  <div
                    key={streak.id}
                    className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-lg shadow-black/10 hover:border-zinc-700/60 transition-colors"
                  >
                    {/* Card Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-extrabold text-lg text-zinc-100">{streak.title}</h3>
                        <p className="text-[11px] text-zinc-500 font-semibold mt-0.5 uppercase tracking-wider flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-zinc-600" />
                          Rate: {streak.currency}{streak.costPerDay}/day
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${streak.title}" tracker forever? This action is local and irreversible.`)) {
                            deleteStreak(streak.id);
                          }
                        }}
                        className="text-zinc-600 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/5 transition-all cursor-pointer"
                        title="Delete Tracker"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Counter Values */}
                    <div className="grid grid-cols-4 gap-2 text-center select-none">
                      <div className="bg-slate-950 border border-zinc-800/40 p-2.5 rounded-xl">
                        <span className="block text-2xl font-black text-indigo-400 font-mono tracking-tight">{days}</span>
                        <span className="block text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-1">Days</span>
                      </div>
                      <div className="bg-slate-950 border border-zinc-800/40 p-2.5 rounded-xl">
                        <span className="block text-2xl font-black text-indigo-400 font-mono tracking-tight">{hours}</span>
                        <span className="block text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-1">Hours</span>
                      </div>
                      <div className="bg-slate-950 border border-zinc-800/40 p-2.5 rounded-xl">
                        <span className="block text-2xl font-black text-indigo-400 font-mono tracking-tight">{minutes}</span>
                        <span className="block text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-1">Mins</span>
                      </div>
                      <div className="bg-slate-950 border border-zinc-800/40 p-2.5 rounded-xl">
                        <span className="block text-2xl font-black text-emerald-400 font-mono tracking-tight">{seconds}</span>
                        <span className="block text-[9px] text-zinc-500 uppercase tracking-widest font-semibold mt-1">Secs</span>
                      </div>
                    </div>

                    {/* Metrics / Info Row */}
                    <div className="flex items-center justify-between border-t border-zinc-800/50 pt-4 text-xs">
                      <div>
                        <span className="text-zinc-500">Savings: </span>
                        <span className="font-bold text-emerald-400 font-mono">
                          {streak.currency}{currentSavings.toFixed(3)}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => toggleHistory(streak.id)}
                          className="bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-800 font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>History ({streak.resets.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowResetModal(streak.id)}
                          className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 border border-indigo-500/20 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer active:scale-95"
                        >
                          Reset Streak
                        </button>
                      </div>
                    </div>

                    {/* Expandable History Logs */}
                    {expandedHistory[streak.id] && (
                      <div className="mt-4 pt-4 border-t border-zinc-800/40 space-y-2 max-h-40 overflow-y-auto">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" /> Reset Logs
                        </h4>
                        {streak.resets.length === 0 ? (
                          <p className="text-xs text-zinc-500 italic">No resets on file. You are on your first attempt!</p>
                        ) : (
                          <div className="space-y-2">
                            {streak.resets.map((reset, rIdx) => (
                              <div key={rIdx} className="bg-slate-950 border border-zinc-800/40 p-2 rounded-lg text-xs space-y-1">
                                <div className="flex justify-between text-[10px] text-zinc-500">
                                  <span>Log #{streak.resets.length - rIdx}</span>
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
              })}
            </div>
          )}
        </section>

        {/* Why Vault Editor Section */}
        <section className="bg-slate-900 border border-zinc-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              Personal "Why Vault"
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
              {isEditingWhy ? 'Save Reminders' : 'Edit Reminders'}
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
                  placeholder="Add a new personal motivation..."
                  value={newWhyItem}
                  onChange={(e) => setNewWhyItem(e.target.value)}
                  className="flex-1 bg-slate-950 border border-zinc-800 text-zinc-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleAddWhyItem}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-lg cursor-pointer"
                >
                  Add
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
              <h3 className="font-bold text-lg">Create Sobriety Tracker</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-200 p-1.5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStreak} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Tracker Title</label>
                <input
                  type="text"
                  placeholder="e.g. Alcohol, Nicotine, Caffeine"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Estimated Cost / Day</label>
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
                  <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Currency</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="w-full bg-slate-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-indigo-500 text-sm"
                  >
                    <option value="$">$ (USD)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="£">£ (GBP)</option>
                    <option value="¥">¥ (JPY)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
                >
                  Create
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
              <h3 className="font-bold text-lg">Reset Tracker</h3>
            </div>
            
            <p className="text-sm text-zinc-400 leading-relaxed">
              Are you sure you want to reset this streak back to zero? It will log your previous streak length, and start counting anew.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Reset Reason / Trigger (Optional)
              </label>
              <textarea
                placeholder="e.g. Stress at work, social event pressure, boredom..."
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
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
              >
                Reset Streak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
