import { useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalAuthentication } from '@capacitor/local-authentication';
import { App } from '@capacitor/app';

interface WalletData {
  publicKey: string;
  privateKey?: string;
  mnemonic?: string;
  balance: number;
  transactions: any[];
  biometricEnabled: boolean;
  setupCompleted: string;
}

interface UseMobileWalletReturn {
  wallet: WalletData | null;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  createWallet: () => Promise<WalletData>;
  importWallet: (mnemonic: string) => Promise<WalletData>;
  authenticate: (force?: boolean) => Promise<boolean>;
  sendTransaction: (recipient: string, amount: number, memo?: string) => Promise<any>;
  refreshBalance: () => Promise<void>;
  lockWallet: () => void;
  unlockWallet: () => Promise<boolean>;
  updateSettings: (settings: Partial<WalletData>) => void;
}

export const useMobileWallet = (): UseMobileWalletReturn => {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState<NodeJS.Timeout | null>(null);

  // Session management for mobile security
  const SESSION_DURATION = 5 * 60 * 1000; // 5 minutes

  const clearSessionTimeout = useCallback(() => {
    if (sessionTimeout) {
      clearTimeout(sessionTimeout);
      setSessionTimeout(null);
    }
  }, [sessionTimeout]);

  const setSessionTimeout = useCallback(() => {
    clearSessionTimeout();
    const timeout = setTimeout(() => {
      lockWallet();
    }, SESSION_DURATION);
    setSessionTimeout(timeout);
  }, [clearSessionTimeout]);

  const lockWallet = useCallback(() => {
    setIsAuthenticated(false);
    clearSessionTimeout();
    // Clear sensitive data from memory
    if (wallet) {
      setWallet(prev => prev ? {
        ...prev,
        privateKey: undefined,
        mnemonic: undefined
      } : null);
    }
  }, [wallet, clearSessionTimeout]);

  const loadWalletFromStorage = useCallback(async (): Promise<WalletData | null> => {
    try {
      const storedWallet = localStorage.getItem('currentdao_wallet');
      if (storedWallet) {
        const walletData: WalletData = JSON.parse(storedWallet);
        return walletData;
      }
      return null;
    } catch (error) {
      console.error('Failed to load wallet from storage:', error);
      return null;
    }
  }, []);

  const saveWalletToStorage = useCallback(async (walletData: WalletData) => {
    try {
      // Remove sensitive data before storing
      const safeWalletData = {
        ...walletData,
        privateKey: undefined,
        mnemonic: undefined
      };
      localStorage.setItem('currentdao_wallet', JSON.stringify(safeWalletData));
    } catch (error) {
      console.error('Failed to save wallet to storage:', error);
      throw error;
    }
  }, []);

  const generateStellarWallet = useCallback((): WalletData => {
    // Mock Stellar wallet generation - in real app, use Stellar SDK
    const publicKey = 'G' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const privateKey = 'S' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const mnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

    return {
      publicKey,
      privateKey,
      mnemonic,
      balance: Math.random() * 10, // Random balance for demo
      transactions: [],
      biometricEnabled: false,
      setupCompleted: new Date().toISOString()
    };
  }, []);

  const createWallet = useCallback(async (): Promise<WalletData> => {
    setIsLoading(true);
    setError(null);

    try {
      const newWallet = generateStellarWallet();
      await saveWalletToStorage(newWallet);
      setWallet(newWallet);
      setIsInitialized(true);
      return newWallet;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create wallet';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [generateStellarWallet, saveWalletToStorage]);

  const importWallet = useCallback(async (mnemonicPhrase: string): Promise<WalletData> => {
    setIsLoading(true);
    setError(null);

    try {
      // Mock wallet import - in real app, use Stellar SDK to derive keys from mnemonic
      const importedWallet = generateStellarWallet();
      importedWallet.mnemonic = mnemonicPhrase;
      
      await saveWalletToStorage(importedWallet);
      setWallet(importedWallet);
      setIsInitialized(true);
      return importedWallet;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to import wallet';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [generateStellarWallet, saveWalletToStorage]);

  const authenticateWithBiometric = useCallback(async (): Promise<boolean> => {
    if (!Capacitor.isNativePlatform()) {
      // Fallback for web - simulate biometric auth
      return new Promise((resolve) => {
        setTimeout(() => resolve(Math.random() < 0.95), 1500);
      });
    }

    try {
      const result = await LocalAuthentication.authenticate({
        reason: 'Authenticate to access your CurrentDao wallet',
        title: 'Wallet Authentication',
        subtitle: 'Use your biometric to unlock',
        description: 'Verify your identity to continue',
        fallbackLabel: 'Use PIN',
        authenticationMode: 'biometric'
      });

      return result;
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      return false;
    }
  }, []);

  const authenticate = useCallback(async (force = false): Promise<boolean> => {
    if (isAuthenticated && !force) {
      return true;
    }

    setIsLoading(true);
    setError(null);

    try {
      let authenticated = false;

      if (wallet?.biometricEnabled) {
        authenticated = await authenticateWithBiometric();
      } else {
        // Fallback to PIN or password
        const pin = prompt('Enter your PIN:');
        authenticated = pin === '1234'; // Mock PIN validation
      }

      if (authenticated) {
        setIsAuthenticated(true);
        setSessionTimeout();
        
        // Haptic feedback on mobile
        if ('vibrate' in navigator) {
          navigator.vibrate(100);
        }
      }

      return authenticated;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, wallet, authenticateWithBiometric, setSessionTimeout]);

  const sendTransaction = useCallback(async (
    recipient: string, 
    amount: number, 
    memo?: string
  ): Promise<any> => {
    if (!isAuthenticated) {
      throw new Error('Wallet not authenticated');
    }

    if (!wallet) {
      throw new Error('No wallet available');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Mock transaction - in real app, use Stellar SDK
      const transaction = {
        id: Date.now().toString(),
        from: wallet.publicKey,
        to: recipient,
        amount: amount.toFixed(7) + ' XLM',
        memo: memo || '',
        timestamp: new Date().toISOString(),
        status: 'completed',
        fee: '0.00001 XLM'
      };

      // Update wallet with new transaction
      const updatedWallet = {
        ...wallet,
        balance: wallet.balance - amount - 0.00001,
        transactions: [transaction, ...wallet.transactions]
      };

      setWallet(updatedWallet);
      await saveWalletToStorage(updatedWallet);
      setSessionTimeout();

      return transaction;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, wallet, saveWalletToStorage, setSessionTimeout]);

  const refreshBalance = useCallback(async (): Promise<void> => {
    if (!wallet) return;

    setIsLoading(true);
    try {
      // Mock balance refresh - in real app, query Stellar network
      const newBalance = Math.random() * 10;
      const updatedWallet = { ...wallet, balance: newBalance };
      setWallet(updatedWallet);
      await saveWalletToStorage(updatedWallet);
    } catch (error) {
      console.error('Failed to refresh balance:', error);
    } finally {
      setIsLoading(false);
    }
  }, [wallet, saveWalletToStorage]);

  const unlockWallet = useCallback(async (): Promise<boolean> => {
    return await authenticate(true);
  }, [authenticate]);

  const updateSettings = useCallback((settings: Partial<WalletData>) => {
    if (!wallet) return;

    const updatedWallet = { ...wallet, ...settings };
    setWallet(updatedWallet);
    saveWalletToStorage(updatedWallet);
  }, [wallet, saveWalletToStorage]);

  // Initialize wallet on mount
  useEffect(() => {
    const initializeWallet = async () => {
      try {
        const storedWallet = await loadWalletFromStorage();
        if (storedWallet) {
          setWallet(storedWallet);
          setIsInitialized(true);
        }
      } catch (error) {
        console.error('Failed to initialize wallet:', error);
      }
    };

    initializeWallet();
  }, [loadWalletFromStorage]);

  // Handle app state changes for mobile security
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      App.addListener('appStateChange', (state) => {
        if (state.isActive) {
          // App came to foreground - require authentication
          setIsAuthenticated(false);
        } else {
          // App went to background - lock wallet
          lockWallet();
        }
      });
    }

    return () => {
      clearSessionTimeout();
    };
  }, [Capacitor.isNativePlatform, lockWallet, clearSessionTimeout]);

  // Reset session timeout on user activity
  useEffect(() => {
    const handleUserActivity = () => {
      if (isAuthenticated) {
        setSessionTimeout();
      }
    };

    const events = ['mousedown', 'touchstart', 'keydown', 'scroll'];
    events.forEach(event => document.addEventListener(event, handleUserActivity));

    return () => {
      events.forEach(event => document.removeEventListener(event, handleUserActivity));
      clearSessionTimeout();
    };
  }, [isAuthenticated, setSessionTimeout, clearSessionTimeout]);

  return {
    wallet,
    isInitialized,
    isLoading,
    error,
    isAuthenticated,
    createWallet,
    importWallet,
    authenticate,
    sendTransaction,
    refreshBalance,
    lockWallet,
    unlockWallet,
    updateSettings
  };
};
