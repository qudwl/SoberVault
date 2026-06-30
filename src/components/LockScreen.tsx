import React, { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { Lock, ShieldAlert, KeyRound, Unlock, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSelector } from './LanguageSelector';

export const LockScreen: React.FC = () => {
  const { isInitialized, unlock, setup, purgeAllData, isCryptoPassed } = useVault();
  const { t } = useTranslation();
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPurgeConfirm, setShowPurgeConfirm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) return;

    setError(null);
    setIsLoading(true);

    // Give UI a tick to render loading state (PBKDF2 is CPU-intensive)
    await new Promise((resolve) => setTimeout(resolve, 50));

    try {
      if (isInitialized) {
        await unlock(passcode);
      } else {
        if (passcode.length < 4) {
          setError(t('lock.err_length'));
          setIsLoading(false);
          return;
        }
        if (passcode !== confirmPasscode) {
          setError(t('lock.err_mismatch'));
          setIsLoading(false);
          return;
        }
        await setup(passcode);
      }
    } catch (err: any) {
      const errMsg = err.message || '';
      if (errMsg.includes('Incorrect passcode') || errMsg.includes('Authentication failed')) {
        setError(t('lock.err_incorrect'));
      } else {
        setError(errMsg || t('lock.err_unknown'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeypadPress = (val: string) => {
    setError(null);
    if (val === 'back') {
      setPasscode((prev) => prev.slice(0, -1));
    } else if (val === 'clear') {
      setPasscode('');
    } else {
      setPasscode((prev) => prev + val);
    }
  };

  const handlePurge = () => {
    purgeAllData();
    setPasscode('');
    setConfirmPasscode('');
    setError(null);
    setShowPurgeConfirm(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-zinc-100 select-none relative">
      {/* Absolute top right language switcher */}
      <div className="absolute top-6 right-6">
        <LanguageSelector />
      </div>

      <div className="max-w-md w-full bg-slate-900 border border-zinc-800/80 rounded-2xl p-8 shadow-2xl backdrop-blur-md flex flex-col justify-between">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 bg-indigo-500/10 border border-indigo-500/30 rounded-full flex items-center justify-center mb-4 text-indigo-400">
            {isInitialized ? <Lock className="w-7 h-7" /> : <ShieldAlert className="w-7 h-7" />}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            {isInitialized ? t('lock.title_enter') : t('lock.title_create')}
          </h1>
          <p className="text-sm text-zinc-400 mt-2">
            {isInitialized ? t('lock.subtitle_enter') : t('lock.subtitle_create')}
          </p>
        </div>

        {/* Setup Mode Info */}
        {!isInitialized && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex gap-3">
            <ShieldAlert className="w-6 h-6 shrink-0 text-rose-400" />
            <div>
              <span className="font-semibold block mb-0.5">{t('lock.warning_title')}</span>
              {t('lock.warning_text')}
            </div>
          </div>
        )}

        {/* Passcode Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 block mb-2">
                {isInitialized ? t('lock.label_passcode') : t('lock.label_new_passcode')}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setError(null);
                    setPasscode(e.target.value);
                  }}
                  disabled={isLoading}
                  placeholder={isInitialized ? '••••••••' : t('lock.placeholder_enter')}
                  className="w-full bg-slate-950 border border-zinc-800 text-zinc-100 px-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-center text-lg tracking-widest disabled:opacity-50"
                  autoFocus
                />
                <KeyRound className="absolute right-4 top-3.5 w-5 h-5 text-zinc-600 pointer-events-none" />
              </div>
            </div>

            {!isInitialized && (
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 block mb-2">
                  {t('lock.label_confirm_passcode')}
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => {
                      setError(null);
                      setConfirmPasscode(e.target.value);
                    }}
                    disabled={isLoading}
                    placeholder={t('lock.placeholder_confirm')}
                    className="w-full bg-slate-950 border border-zinc-800 text-zinc-100 px-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 transition-colors text-center text-lg tracking-widest disabled:opacity-50"
                  />
                  <KeyRound className="absolute right-4 top-3.5 w-5 h-5 text-zinc-600 pointer-events-none" />
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-center text-sm font-medium">
              {error}
            </div>
          )}

          {/* Unlock / Setup Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !passcode || (!isInitialized && !confirmPasscode)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-zinc-800 text-white py-3.5 rounded-xl font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>{t('lock.btn_decrypting')}</span>
              </>
            ) : isInitialized ? (
              <>
                <Unlock className="w-5 h-5" />
                <span>{t('lock.btn_unlock')}</span>
              </>
            ) : (
              <>
                <Unlock className="w-5 h-5" />
                <span>{t('lock.btn_create')}</span>
              </>
            )}
          </button>
        </form>

        {/* Virtual Keypad for Easy Mobile Lock/Unlock */}
        {isInitialized && (
          <div className="mt-8 grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleKeypadPress(val)}
                disabled={isLoading}
                className="bg-slate-950/50 hover:bg-slate-950 border border-zinc-800/40 hover:border-zinc-800 text-zinc-200 py-3 rounded-xl text-xl font-medium active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {val}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleKeypadPress('clear')}
              disabled={isLoading}
              className="bg-slate-950/20 text-zinc-500 py-3 text-sm font-medium hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {t('lock.key_clear')}
            </button>
            <button
              type="button"
              onClick={() => handleKeypadPress('0')}
              disabled={isLoading}
              className="bg-slate-950/50 hover:bg-slate-950 border border-zinc-800/40 hover:border-zinc-800 text-zinc-200 py-3 rounded-xl text-xl font-medium active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleKeypadPress('back')}
              disabled={isLoading}
              className="bg-slate-950/20 text-zinc-500 py-3 text-sm font-medium hover:text-zinc-300 transition-colors cursor-pointer"
            >
              {t('lock.key_delete')}
            </button>
          </div>
        )}

        {/* Factory Reset Section */}
        {isInitialized && (
          <div className="mt-8 pt-6 border-t border-zinc-800/50 text-center">
            {showPurgeConfirm ? (
              <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl space-y-3">
                <p className="text-xs text-rose-400 font-semibold leading-relaxed">
                  {t('lock.purge_confirm_text')}
                </p>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={handlePurge}
                    className="bg-rose-600 hover:bg-rose-500 text-white text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer"
                  >
                    {t('lock.purge_yes')}
                  </button>
                  <button
                    onClick={() => setShowPurgeConfirm(false)}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-3 py-1.5 rounded-lg font-medium cursor-pointer"
                  >
                    {t('lock.purge_cancel')}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowPurgeConfirm(true)}
                className="text-xs text-zinc-600 hover:text-zinc-400 hover:underline transition-colors cursor-pointer"
              >
                {t('lock.forgot_passcode')}
              </button>
            )}
          </div>
        )}
        <div className="flex items-center justify-center gap-2 text-[10px] tracking-wider text-zinc-500 font-semibold uppercase mt-6 select-none border-t border-zinc-800/20 pt-4">
          <div className={`w-2 h-2 rounded-full ${isCryptoPassed ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-amber-500 animate-pulse'}`} />
          {isCryptoPassed ? t('lock.crypto_verified') : t('lock.crypto_verifying')}
        </div>
      </div>
    </div>
  );
};
