/**
 * Strict type definitions for SoberVault to harden TypeScript compiler safety.
 */

// Branded type for Unix milliseconds timestamps
export type Timestamp = number & { readonly __brand: unique symbol };

// Helper to safely cast a number to a Timestamp
export function toTimestamp(value: number): Timestamp {
  return value as Timestamp;
}

// Branded type for base64 encoded strings
export type Base64String = string & { readonly __brand: unique symbol };

// Helper to safely cast a string to a Base64String
export function toBase64String(value: string): Base64String {
  return value as Base64String;
}

// Strict union for supported currency formats
export type Currency = '$' | '€' | '£' | '¥';

// Strict interface for encryption payload packets
export interface EncryptedPacket {
  ciphertext: Base64String;
  iv: Base64String;
}
