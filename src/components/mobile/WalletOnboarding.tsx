import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { BiometricAuth } from './BiometricAuth';
import { QRScanner } from './QRScanner';

const OnboardingContainer = styled.div`
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
`;

const StepContainer = styled(motion.div)`
  width: 100%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: #2d3748;
  margin-bottom: 16px;
  text-align: center;
  line-height: 1.3;
`;

const Subtitle = styled.p`
  font-size: 16px;
  color: #718096;
  margin-bottom: 32px;
  text-align: center;
  line-height: 1.5;
`;

const Button = styled.button`
  width: 100%;
  min-height: 44px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 12px;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SecondaryButton = styled(Button)`
  background: transparent;
  color: #667eea;
  border: 2px solid #667eea;
  
  &:hover {
    background: rgba(102, 126, 234, 0.1);
  }
`;

const ProgressIndicator = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 32px;
  gap: 8px;
`;

const ProgressDot = styled.div<{ active: boolean; completed: boolean }>`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: ${props => 
    props.completed ? '#48bb78' : 
    props.active ? '#667eea' : '#e2e8f0'
  };
  transition: all 0.3s ease;
`;

const WalletAddress = styled.div`
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  word-break: break-all;
  font-family: monospace;
  font-size: 14px;
  color: #4a5568;
`;

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid #f3f4f6;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 20px auto;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

interface WalletOnboardingProps {
  onComplete: (walletData: any) => void;
  onSkip?: () => void;
}

type OnboardingStep = 'welcome' | 'create-wallet' | 'backup-phrase' | 'biometric-setup' | 'qr-setup' | 'complete';

export const WalletOnboarding: React.FC<WalletOnboardingProps> = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [isLoading, setIsLoading] = useState(false);
  const [walletData, setWalletData] = useState<any>(null);
  const [mnemonic, setMnemonic] = useState<string>('');
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [qrScanned, setQrScanned] = useState(false);

  const steps: OnboardingStep[] = ['welcome', 'create-wallet', 'backup-phrase', 'biometric-setup', 'qr-setup', 'complete'];
  const currentStepIndex = steps.indexOf(currentStep);

  const generateWallet = async () => {
    setIsLoading(true);
    try {
      // Simulate wallet generation - in real app, use Stellar SDK
      const mockWallet = {
        publicKey: 'G' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
        privateKey: 'S' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
        mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
      };
      setWalletData(mockWallet);
      setMnemonic(mockWallet.mnemonic);
      setCurrentStep('backup-phrase');
    } catch (error) {
      console.error('Failed to generate wallet:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricSetup = (success: boolean) => {
    setBiometricEnabled(success);
    if (success) {
      setCurrentStep('qr-setup');
    }
  };

  const handleQRScan = (scanned: boolean) => {
    setQrScanned(scanned);
    if (scanned) {
      setTimeout(() => setCurrentStep('complete'), 1000);
    }
  };

  const handleComplete = () => {
    onComplete({
      ...walletData,
      biometricEnabled,
      qrScanned,
      setupCompleted: new Date().toISOString()
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <>
            <Title>Welcome to CurrentDao</Title>
            <Subtitle>Your mobile wallet for Stellar energy trading</Subtitle>
            
            <Button onClick={() => setCurrentStep('create-wallet')}>
              Create New Wallet
            </Button>
            
            <SecondaryButton onClick={() => setCurrentStep('qr-setup')}>
              Import with QR Code
            </SecondaryButton>
            
            {onSkip && (
              <SecondaryButton onClick={onSkip}>
                Skip for Now
              </SecondaryButton>
            )}
          </>
        );

      case 'create-wallet':
        return (
          <>
            <Title>Create Your Wallet</Title>
            <Subtitle>Setting up your secure Stellar wallet</Subtitle>
            
            {isLoading ? (
              <LoadingSpinner />
            ) : (
              <Button onClick={generateWallet}>
                Generate Wallet
              </Button>
            )}
            
            <SecondaryButton onClick={() => setCurrentStep('welcome')}>
              Back
            </SecondaryButton>
          </>
        );

      case 'backup-phrase':
        return (
          <>
            <Title>Backup Your Recovery Phrase</Title>
            <Subtitle>Save this phrase in a secure location</Subtitle>
            
            <WalletAddress>
              {mnemonic}
            </WalletAddress>
            
            <Button onClick={() => setCurrentStep('biometric-setup')}>
              I've Saved My Phrase
            </Button>
            
            <SecondaryButton onClick={() => setCurrentStep('create-wallet')}>
              Back
            </SecondaryButton>
          </>
        );

      case 'biometric-setup':
        return (
          <>
            <Title>Enable Biometric Security</Title>
            <Subtitle>Secure your wallet with Face ID or Touch ID</Subtitle>
            
            <BiometricAuth 
              onSuccess={handleBiometricSetup}
              onSkip={() => setCurrentStep('qr-setup')}
            />
          </>
        );

      case 'qr-setup':
        return (
          <>
            <Title>Scan QR Code</Title>
            <Subtitle>Scan a QR code to import existing wallet or test the scanner</Subtitle>
            
            <QRScanner 
              onScan={handleQRScan}
              onClose={() => setCurrentStep('complete')}
            />
          </>
        );

      case 'complete':
        return (
          <>
            <Title>Wallet Ready!</Title>
            <Subtitle>Your CurrentDao wallet is set up and ready to use</Subtitle>
            
            <Button onClick={handleComplete}>
              Start Using Wallet
            </Button>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <OnboardingContainer>
      <StepContainer
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        <ProgressIndicator>
          {steps.map((step, index) => (
            <ProgressDot
              key={step}
              active={step === currentStep}
              completed={index < currentStepIndex}
            />
          ))}
        </ProgressIndicator>
        
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </StepContainer>
    </OnboardingContainer>
  );
};
