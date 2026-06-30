import React, { useState } from 'react';
import { VaultProvider, useVault } from './context/VaultContext';
import { LockScreen } from './components/LockScreen';
import { Dashboard } from './components/Dashboard';
import { EmergencyFlow } from './components/EmergencyFlow';
import './i18n/config'; // Initialize i18n configuration

const AppContent: React.FC = () => {
  const { isAuthenticated } = useVault();
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  if (!isAuthenticated) {
    return <LockScreen />;
  }

  return (
    <>
      <Dashboard onOpenEmergency={() => setIsEmergencyOpen(true)} />
      {isEmergencyOpen && (
        <EmergencyFlow onClose={() => setIsEmergencyOpen(false)} />
      )}
    </>
  );
};

function App() {
  return (
    <VaultProvider>
      <AppContent />
    </VaultProvider>
  );
}

export default App;
