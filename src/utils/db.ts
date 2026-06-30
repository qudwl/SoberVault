import {
  deriveKeyFromPasscode,
  encryptData,
  decryptData,
  generateSalt,
  arrayBufferToBase64,
  base64ToArrayBuffer,
} from './cryptoEngine';
import type { Timestamp, Currency, EncryptedPacket } from './types';
import { toBase64String } from './types';

export interface ResetLog {
  timestamp: Timestamp;
  reason?: string;
}

export interface Streak {
  id: string;
  title: string;
  createdAt: Timestamp; // Start timestamp
  resets: ResetLog[];
  costPerDay: number; // Estimated savings
  currency: Currency | string;
}

export interface VaultState {
  streaks: Streak[];
  whyVault: string[];
}

const STORAGE_KEYS = {
  SALT: 'sober_salt',
  VERIFY: 'sober_auth_verify',
  DATA: 'sober_vault_data',
};

const VERIFY_STRING = 'SOBER_VAULT_VERIFY';

const DEFAULT_VAULT_STATE: VaultState = {
  streaks: [],
  whyVault: [
    'I want to reclaim my health, mental clarity, and focus.',
    'My family and loved ones deserve the most present version of me.',
    'I want to reclaim control over my life, time, and finances.',
  ],
};

/**
 * Checks if a master passcode has been set up.
 */
export function isAppInitialized(): boolean {
  return (
    localStorage.getItem(STORAGE_KEYS.SALT) !== null &&
    localStorage.getItem(STORAGE_KEYS.VERIFY) !== null
  );
}

/**
 * First-time setup: generates a salt, derives a key, creates verification block,
 * encrypts the default state, and saves it all.
 * Returns the derived key for immediate login.
 */
export async function initializeVault(passcode: string): Promise<CryptoKey> {
  const salt = generateSalt();
  const key = await deriveKeyFromPasscode(passcode, salt);

  // Encrypt the verify string to validate passcodes in the future
  const verifyPacket = await encryptData(VERIFY_STRING, key);

  // Encrypt default state
  const initialDataPacket = await encryptData(JSON.stringify(DEFAULT_VAULT_STATE), key);

  // Write to storage
  localStorage.setItem(STORAGE_KEYS.SALT, arrayBufferToBase64(salt.buffer as ArrayBuffer));
  localStorage.setItem(STORAGE_KEYS.VERIFY, JSON.stringify(verifyPacket));
  localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(initialDataPacket));

  return key;
}

/**
 * Attempts to unlock the app by deriving the key and decrypting the verification block.
 * Throws an error if key derivation fails or verification fails (wrong passcode).
 */
export async function unlockVault(passcode: string): Promise<CryptoKey> {
  const saltBase64 = localStorage.getItem(STORAGE_KEYS.SALT);
  const verifyJson = localStorage.getItem(STORAGE_KEYS.VERIFY);

  if (!saltBase64 || !verifyJson) {
    throw new Error('Vault is not initialized. Run initialization first.');
  }

  const salt = new Uint8Array(base64ToArrayBuffer(toBase64String(saltBase64)));
  const key = await deriveKeyFromPasscode(passcode, salt);

  const verifyPacket: EncryptedPacket = JSON.parse(verifyJson);

  try {
    const decryptedVerify = await decryptData(verifyPacket.ciphertext, verifyPacket.iv, key);
    if (decryptedVerify !== VERIFY_STRING) {
      throw new Error('Authentication failed: verification payload mismatch');
    }
  } catch (err) {
    throw new Error('Incorrect passcode. Please try again.');
  }

  return key;
}

/**
 * Loads and decrypts the vault state from localStorage.
 */
export async function loadVaultData(key: CryptoKey): Promise<VaultState> {
  const dataJson = localStorage.getItem(STORAGE_KEYS.DATA);
  if (!dataJson) {
    return DEFAULT_VAULT_STATE;
  }

  try {
    const dataPacket: EncryptedPacket = JSON.parse(dataJson);
    const decryptedString = await decryptData(dataPacket.ciphertext, dataPacket.iv, key);
    return JSON.parse(decryptedString) as VaultState;
  } catch (err) {
    console.error('Failed to decrypt vault data:', err);
    throw new Error('Data decryption error. Key might be corrupted.');
  }
}

/**
 * Encrypts and saves the vault state to localStorage.
 */
export async function saveVaultData(state: VaultState, key: CryptoKey): Promise<void> {
  const plainText = JSON.stringify(state);
  const dataPacket = await encryptData(plainText, key);
  localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(dataPacket));
}

/**
 * Helper to factory reset the entire storage (wipes everything).
 */
export function purgeVaultStorage(): void {
  localStorage.removeItem(STORAGE_KEYS.SALT);
  localStorage.removeItem(STORAGE_KEYS.VERIFY);
  localStorage.removeItem(STORAGE_KEYS.DATA);
}
