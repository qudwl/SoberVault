import { useState, useEffect } from 'react';
import { useVault } from '../context/VaultContext';
import type { Timestamp } from '../utils/types';

export interface ComputedStreak {
  id: string;
  title: string;
  createdAt: Timestamp;
  costPerDay: number;
  currency: string;
  resetsCount: number;
  resets: Array<{ timestamp: Timestamp; reason?: string }>;
  elapsedMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  savings: number;
}

export interface StreakManagerResult {
  streaks: ComputedStreak[];
  activeCount: number;
  totalSavings: number;
  longestStreakTitle: string;
  longestStreakMs: number;
  longestStreakDays: number;
  longestStreakHours: number;
  addStreak: (title: string, costPerDay: number, currency: string) => Promise<void>;
  resetStreak: (id: string, reason?: string) => Promise<void>;
  deleteStreak: (id: string) => Promise<void>;
}

export const useStreakManager = (): StreakManagerResult => {
  const { vaultData, addStreak, resetStreak, deleteStreak } = useVault();
  const [currentTime, setCurrentTime] = useState<number>(Date.now());

  // Set up ticker to update state every second
  useEffect(() => {
    if (!vaultData) return;
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [vaultData]);

  if (!vaultData) {
    return {
      streaks: [],
      activeCount: 0,
      totalSavings: 0,
      longestStreakTitle: '',
      longestStreakMs: 0,
      longestStreakDays: 0,
      longestStreakHours: 0,
      addStreak,
      resetStreak,
      deleteStreak,
    };
  }

  let totalSavings = 0;
  let longestStreakMs = 0;
  let longestStreakTitle = '';

  const streaks: ComputedStreak[] = vaultData.streaks.map((streak) => {
    const elapsedMs = Math.max(0, currentTime - streak.createdAt);
    const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
    const savings = elapsedDays * streak.costPerDay;

    totalSavings += savings;

    if (elapsedMs > longestStreakMs) {
      longestStreakMs = elapsedMs;
      longestStreakTitle = streak.title;
    }

    const days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((elapsedMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((elapsedMs % (1000 * 60)) / 1000);

    return {
      id: streak.id,
      title: streak.title,
      createdAt: streak.createdAt,
      costPerDay: streak.costPerDay,
      currency: streak.currency,
      resetsCount: streak.resets.length,
      resets: streak.resets,
      elapsedMs,
      days,
      hours,
      minutes,
      seconds,
      savings,
    };
  });

  const longestStreakDays = Math.floor(longestStreakMs / (1000 * 60 * 60 * 24));
  const longestStreakHours = Math.floor((longestStreakMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  return {
    streaks,
    activeCount: streaks.length,
    totalSavings,
    longestStreakTitle: longestStreakTitle || 'None',
    longestStreakMs,
    longestStreakDays,
    longestStreakHours,
    addStreak,
    resetStreak,
    deleteStreak,
  };
};
