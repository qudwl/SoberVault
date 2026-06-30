# 🛡️ SoberVault

> **Your secure, local-first recovery vault.** Track streaks, navigate urges, and secure your personal progress with 100% private, client-side encryption.

[![Vite](https://img.shields.io/badge/Vite-8.1.1-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![React](https://img.shields.io/badge/React-19.2.7-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-Ready-FF69B4?logo=progressive-web-apps&logoColor=white)](https://web.dev/progressive-web-apps/)
[![IndexedDB (Dexie)](https://img.shields.io/badge/Dexie.js-IndexedDB-blue)](https://dexie.org/)

---

## ✨ Key Features

*   **⏱️ Multi-Streak Dashboard**
    *   Monitor multiple milestones simultaneously using live-updating, high-precision millisecond counters.
    *   Track financial and time savings dynamically as your streaks progress.

*   **🌪️ 3-Step Urge Flow**
    *   An interactive, science-backed emergency protocol to help you overcome cravings:
        1.  **Breathing Exercise:** A guided Box Breathing sequence to calm the nervous system.
        2.  **Why Vault:** Direct reflection on your personal motivators and reasons for staying sober.
        3.  **Stroop Test Game:** A cognitive distraction task to redirect focus and disrupt craving patterns.

*   **📱 100% Offline PWA Capability**
    *   Installable on iOS, Android, and Desktop as a Progressive Web App.
    *   Fully functional without an active internet connection.

---

## 🔒 Security & Privacy Blueprint

SoberVault is built on a **zero-trust, local-first** architecture. Your data never leaves your device.

```mermaid
graph TD
    Passcode[User Passcode] -->|PBKDF2 Derivation| DEK[Derived Encryption Key]
    DEK -->|In-Memory Only| CryptoEngine[Web Crypto API AES-GCM]
    RawData[Plaintext Progress & Streaks] --> CryptoEngine
    CryptoEngine -->|Encrypt| EncryptedData[(Encrypted IndexedDB)]
    EncryptedData -->|Decrypt| CryptoEngine
    CryptoEngine -->|Plaintext| UI[Secure UI Dashboard]
```

### Encryption Mechanics
1.  **Zero Server Telemetry:** There are no databases, analytics APIs, or external backend connections. Everything is stored locally in your browser's IndexedDB.
2.  **Cryptographic Key Derivation:** When you enter your master passcode, the browser's native **Web Crypto API** derives a robust cryptographic key using **PBKDF2** with a unique local salt.
3.  **AES-GCM 256-bit Encryption:** All stored data—including streaks, logs, and personal notes—is encrypted using **AES-GCM** before being committed to disk via **Dexie.js**.
4.  **In-Memory Lifecycle:** The encryption key is kept strictly in-memory. If the app is closed, locked, or inactive, the key is purged from memory, keeping your data secure even if storage is inspected or the device is lost.

---

## 🛠️ Development & Commands

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### Run Locally (Development)
Start the Vite development server with hot module replacement (HMR):
```bash
npm run dev
```

### Production Build
Build and optimize the application for production deployment:
```bash
npm run build
```

### GitHub Pages Deployment
Automatically build and deploy the production bundle to GitHub Pages:
```bash
npm run deploy
```
