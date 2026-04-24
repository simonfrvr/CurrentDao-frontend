import React, { useState, useEffect } from 'react';
import { WalletOnboarding } from './components/mobile/WalletOnboarding';
import { MobileTransactionFlow } from './components/mobile/MobileTransactionFlow';
import { useMobileWallet } from './hooks/useMobileWallet';
import './styles/mobile-wallet.css';

type AppView = 'onboarding' | 'wallet' | 'locked';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('onboarding');
  const { wallet, isInitialized, isAuthenticated, authenticate, createWallet, unlockWallet } = useMobileWallet();

  useEffect(() => {
    if (isInitialized && wallet) {
      if (isAuthenticated) {
        setCurrentView('wallet');
      } else {
        setCurrentView('locked');
      }
    }
  }, [isInitialized, wallet, isAuthenticated]);

  const handleOnboardingComplete = async (walletData: any) => {
    try {
      await createWallet();
      setCurrentView('wallet');
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
    }
  };

  const handleUnlock = async () => {
    const success = await unlockWallet();
    if (success) {
      setCurrentView('wallet');
    }
  };

  const renderLockedView = () => (
    <div className="mobile-wallet-container safe-area">
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        padding: '20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
          fontSize: '40px'
        }}>
          🔒
        </div>
        
        <h1 style={{
          color: 'white',
          fontSize: '24px',
          fontWeight: '600',
          marginBottom: '12px',
          textAlign: 'center'
        }}>
          Wallet Locked
        </h1>
        
        <p style={{
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: '16px',
          textAlign: 'center',
          marginBottom: '32px',
          lineHeight: '1.5'
        }}>
          Authenticate to access your CurrentDao wallet
        </p>
        
        <button
          onClick={handleUnlock}
          className="btn btn-primary btn-full"
          style={{ maxWidth: '300px' }}
        >
          Unlock Wallet
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'onboarding':
        return (
          <WalletOnboarding
            onComplete={handleOnboardingComplete}
          />
        );
      
      case 'wallet':
        return wallet ? (
          <MobileTransactionFlow
            walletAddress={wallet.publicKey}
            balance={wallet.balance}
            onBack={() => setCurrentView('onboarding')}
          />
        ) : null;
      
      case 'locked':
        return renderLockedView();
      
      default:
        return (
          <WalletOnboarding
            onComplete={handleOnboardingComplete}
          />
        );
    }
  };

  return (
    <div className="mobile-wallet-container">
      {renderContent()}
    </div>
  );
};

export default App;
