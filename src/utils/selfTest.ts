import {
  generateSalt,
  deriveKeyFromPasscode,
  encryptData,
  decryptData,
} from './cryptoEngine';

/**
 * Runs an in-memory roundtrip cryptographic self-test to verify the browser's 
 * Web Crypto API compatibility (PBKDF2 key derivation and AES-GCM 256-bit encryption/decryption).
 */
export async function runCryptoSelfTest(): Promise<boolean> {
  try {
    const testPasscode = 'self-test-passcode-12345!';
    const testPlaintext = 'CryptoEngine Integrity Check OK';

    // 1. Generate Salt
    const salt = generateSalt();
    if (salt.length !== 16) {
      throw new Error('Self-test failed: salt length is invalid');
    }

    // 2. Derive Key
    const key = await deriveKeyFromPasscode(testPasscode, salt);

    // 3. Encrypt
    const packet = await encryptData(testPlaintext, key);
    if (!packet.ciphertext || !packet.iv) {
      throw new Error('Self-test failed: encryption produced empty output');
    }

    // 4. Decrypt with correct key
    const decrypted = await decryptData(packet.ciphertext, packet.iv, key);
    if (decrypted !== testPlaintext) {
      throw new Error('Self-test failed: decrypted plaintext mismatch');
    }

    // 5. Verify failure with bad passcode
    const badKey = await deriveKeyFromPasscode('wrong-passcode-54321!', salt);
    let didFailBadKey = false;
    try {
      await decryptData(packet.ciphertext, packet.iv, badKey);
    } catch {
      didFailBadKey = true;
    }

    if (!didFailBadKey) {
      throw new Error('Self-test failed: decrypted successfully with incorrect key');
    }

    return true;
  } catch (err) {
    console.error('Cryptographic self-test failed:', err);
    return false;
  }
}
