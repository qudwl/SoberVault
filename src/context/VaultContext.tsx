import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  isAppInitialized,
  initializeVault,
  unlockVault,
  loadVaultData,
  saveVaultData,
  purgeVaultStorage,
} from '../utils/db';
import type { VaultState, Streak } from '../utils/db';
import { runCryptoSelfTest } from '../utils/selfTest';
import { toTimestamp } from '../utils/types';

interface VaultContextType {
  isInitialized: boolean;
  isAuthenticated: boolean;
  isCryptoPassed: boolean;
  vaultData: VaultState | null;
  unlock: (passcode: string) => Promise<void>;
  setup: (passcode: string) => Promise<void>;
  lock: () => void;
  addStreak: (title: string, costPerDay: number, currency: string) => Promise<void>;
  resetStreak: (id: string, reason?: string) => Promise<void>;
  deleteStreak: (id: string) => Promise<void>;
  updateWhyVault: (whyList: string[]) => Promise<void>;
  purgeAllData: () => void;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export const VaultProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState<boolean>(isAppInitialized());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [vaultData, setVaultData] = useState<VaultState | null>(null);
  const [isCryptoPassed, setIsCryptoPassed] = useState<boolean>(false);

  // Run cryptographic self-test on startup
  useEffect(() => {
    runCryptoSelfTest().then((result) => {
      setIsCryptoPassed(result);
    });
  }, []);

  // Auto-lock when tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isAuthenticated) {
        lock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated]);

  const setup = async (passcode: string) => {
    try {
      const key = await initializeVault(passcode);
      setMasterKey(key);
      const data = await loadVaultData(key);
      setVaultData(data);
      setIsAuthenticated(true);
      setIsInitialized(true);
    } catch (err) {
      console.error('Setup failed:', err);
      throw err;
    }
  };

  const unlock = async (passcode: string) => {
    try {
      const key = await unlockVault(passcode);
      setMasterKey(key);
      const data = await loadVaultData(key);
      setVaultData(data);
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Unlock failed:', err);
      throw err;
    }
  };

  const lock = () => {
    setMasterKey(null);
    setVaultData(null);
    setIsAuthenticated(false);
  };

  const addStreak = async (title: string, costPerDay: number, currency: string) => {
    if (!masterKey || !vaultData) return;

    const newStreak: Streak = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      title,
      createdAt: toTimestamp(Date.now()),
      resets: [],
      costPerDay,
      currency,
    };

    const updatedState: VaultState = {
      ...vaultData,
      streaks: [...vaultData.streaks, newStreak],
    };

    await saveVaultData(updatedState, masterKey);
    setVaultData(updatedState);
  };

  const resetStreak = async (id: string, reason?: string) => {
    if (!masterKey || !vaultData) return;

    const updatedStreaks = vaultData.streaks.map((s) => {
      if (s.id === id) {
        return {
          ...s,
          createdAt: toTimestamp(Date.now()),
          resets: [{ timestamp: toTimestamp(Date.now()), reason }, ...s.resets],
        };
      }
      return s;
    });

    const updatedState: VaultState = {
      ...vaultData,
      streaks: updatedStreaks,
    };

    await saveVaultData(updatedState, masterKey);
    setVaultData(updatedState);
  };

  const deleteStreak = async (id: string) => {
    if (!masterKey || !vaultData) return;

    const updatedStreaks = vaultData.streaks.filter((s) => s.id !== id);

    const updatedState: VaultState = {
      ...vaultData,
      streaks: updatedStreaks,
    };

    await saveVaultData(updatedState, masterKey);
    setVaultData(updatedState);
  };

  const updateWhyVault = async (whyList: string[]) => {
    if (!masterKey || !vaultData) return;

    const updatedState: VaultState = {
      ...vaultData,
      whyVault: whyList,
    };

    await saveVaultData(updatedState, masterKey);
    setVaultData(updatedState);
  };

  const purgeAllData = () => {
    purgeVaultStorage();
    lock();
    setIsInitialized(false);
  };

  return (
    <VaultContext.Provider
      value={{
        isInitialized,
        isAuthenticated,
        isCryptoPassed,
        vaultData,
        unlock,
        setup,
        lock,
        addStreak,
        resetStreak,
        deleteStreak,
        updateWhyVault,
        purgeAllData,
      }}
    >
      {children}
    </VaultContext.Provider>
  );
};

export const useVault = () => {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
};
