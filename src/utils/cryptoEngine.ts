import type { Base64String, EncryptedPacket } from './types';
import { toBase64String } from './types';

/**
 * Web Crypto API wrapper for PBKDF2 key derivation and AES-GCM encryption/decryption.
 * Keep derived CryptoKey strictly in-memory (React Context).
 */

// Helper to convert ArrayBuffer to Base64
export function arrayBufferToBase64(buffer: ArrayBuffer): Base64String {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return toBase64String(btoa(binary));
}

// Helper to convert Base64 to ArrayBuffer
export function base64ToArrayBuffer(base64: Base64String): ArrayBuffer {
  const binary = atob(base64 as string);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generates a 16-byte cryptographically secure random salt.
 */
export function generateSalt(): Uint8Array {
  return window.crypto.getRandomValues(new Uint8Array(16));
}

/**
 * Derives a 256-bit AES-GCM CryptoKey from a password and salt using PBKDF2.
 */
export async function deriveKeyFromPasscode(passcode: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passcodeBytes = encoder.encode(passcode);

  // Import the passcode as a key for PBKDF2
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    passcodeBytes,
    'PBKDF2',
    false,
    ['deriveKey']
  );

  // Derive the AES-GCM 256-bit key
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as any,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false, // Non-extractable for security
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts a plaintext string using AES-GCM.
 */
export async function encryptData(plainText: string, key: CryptoKey): Promise<EncryptedPacket> {
  const encoder = new TextEncoder();
  const plainTextBytes = encoder.encode(plainText);
  
  // 12-byte IV for AES-GCM
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    plainTextBytes
  );

  return {
    ciphertext: arrayBufferToBase64(encryptedBuffer),
    iv: arrayBufferToBase64(iv.buffer as ArrayBuffer),
  };
}

/**
 * Decrypts an encrypted packet back to plaintext.
 */
export async function decryptData(
  ciphertextBase64: Base64String,
  ivBase64: Base64String,
  key: CryptoKey
): Promise<string> {
  const ciphertextBuffer = base64ToArrayBuffer(ciphertextBase64);
  const ivBuffer = base64ToArrayBuffer(ivBase64);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(ivBuffer),
    },
    key,
    ciphertextBuffer
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}
