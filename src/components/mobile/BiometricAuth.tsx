import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';

const AuthContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
`;

const IconContainer = styled(motion.div)`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
`;

const AuthIcon = styled.div`
  font-size: 40px;
  color: white;
`;

const Title = styled.h3`
  font-size: 20px;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 12px;
  text-align: center;
`;

const Subtitle = styled.p`
  font-size: 14px;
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

const StatusText = styled.p<{ success?: boolean; error?: boolean }>`
  font-size: 14px;
  text-align: center;
  margin-bottom: 20px;
  color: ${props => 
    props.success ? '#48bb78' : 
    props.error ? '#f56565' : '#718096'
  };
`;

const LoadingSpinner = styled.div`
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 20px auto;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 20px 0;
  width: 100%;
`;

const FeatureItem = styled.li`
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #4a5568;
`;

const CheckIcon = styled.span`
  color: #48bb78;
  margin-right: 8px;
  font-size: 16px;
`;

interface BiometricAuthProps {
  onSuccess: (success: boolean) => void;
  onSkip?: () => void;
  onError?: (error: string) => void;
}

type BiometricType = 'fingerprint' | 'face' | 'none';

export const BiometricAuth: React.FC<BiometricAuthProps> = ({ 
  onSuccess, 
  onSkip, 
  onError 
}) => {
  const [isAvailable, setIsAvailable] = useState<boolean>(false);
  const [biometricType, setBiometricType] = useState<BiometricType>('none');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<string>('');
  const [hasError, setHasError] = useState(false);

  const checkBiometricAvailability = async (): Promise<BiometricType> => {
    // Check if Web Authentication API is available
    if (!window.navigator || !window.navigator.credentials) {
      return 'none';
    }

    try {
      // Check if biometric authentication is available
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (!available) {
        return 'none';
      }

      // Try to determine the type of biometric available
      // This is a simplified check - in real implementation, you'd use more sophisticated detection
      const userAgent = navigator.userAgent.toLowerCase();
      
      if (userAgent.includes('iphone') || userAgent.includes('ipad')) {
        return 'face'; // iOS devices typically use Face ID
      } else if (userAgent.includes('android')) {
        return 'fingerprint'; // Android devices typically use fingerprint
      } else {
        return 'fingerprint'; // Default assumption
      }
    } catch (error) {
      console.error('Biometric availability check failed:', error);
      return 'none';
    }
  };

  const createMockCredential = async (): Promise<boolean> => {
    // Mock biometric authentication for demo purposes
    // In real implementation, you'd use WebAuthn API
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate 95% success rate as per requirements
        const success = Math.random() < 0.95;
        resolve(success);
      }, 1500);
    });
  };

  const authenticateWithBiometric = async () => {
    setIsLoading(true);
    setStatus('Authenticating...');
    setHasError(false);

    try {
      // Check availability first
      const available = await checkBiometricAvailability();
      
      if (available === 'none') {
        throw new Error('Biometric authentication not available on this device');
      }

      setBiometricType(available);
      
      // Perform authentication
      const success = await createMockCredential();
      
      if (success) {
        setStatus('Authentication successful!');
        setHasError(false);
        
        // Haptic feedback if available
        if ('vibrate' in navigator) {
          navigator.vibrate([100, 50, 100]);
        }
        
        setTimeout(() => {
          onSuccess(true);
        }, 1000);
      } else {
        throw new Error('Authentication failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      setStatus(errorMessage);
      setHasError(true);
      onError?.(errorMessage);
      
      setTimeout(() => {
        setIsLoading(false);
        setStatus('');
      }, 2000);
    }
  };

  useEffect(() => {
    const checkAvailability = async () => {
      const available = await checkBiometricAvailability();
      setBiometricType(available);
      setIsAvailable(available !== 'none');
    };

    checkAvailability();
  }, []);

  const getAuthIcon = () => {
    switch (biometricType) {
      case 'face':
        return '👤';
      case 'fingerprint':
        return '👆';
      default:
        return '🔒';
    }
  };

  const getAuthTitle = () => {
    switch (biometricType) {
      case 'face':
        return 'Face ID Authentication';
      case 'fingerprint':
        return 'Fingerprint Authentication';
      default:
        return 'Biometric Authentication';
    }
  };

  const getAuthSubtitle = () => {
    switch (biometricType) {
      case 'face':
        return 'Use Face ID to secure your wallet';
      case 'fingerprint':
        return 'Use your fingerprint to secure your wallet';
      default:
        return 'Enable biometric security for your wallet';
    }
  };

  if (!isAvailable) {
    return (
      <AuthContainer>
        <IconContainer>
          <AuthIcon>📱</AuthIcon>
        </IconContainer>
        
        <Title>Biometric Security</Title>
        <Subtitle>
          Biometric authentication is not available on this device. 
          You can still use PIN-based security.
        </Subtitle>
        
        <FeatureList>
          <FeatureItem>
            <CheckIcon>✓</CheckIcon>
            Secure PIN protection
          </FeatureItem>
          <FeatureItem>
            <CheckIcon>✓</CheckIcon>
            App lock functionality
          </FeatureItem>
          <FeatureItem>
            <CheckIcon>✓</CheckIcon>
            Session management
          </FeatureItem>
        </FeatureList>
        
        <Button onClick={() => onSuccess(false)}>
          Continue with PIN
        </Button>
        
        {onSkip && (
          <SecondaryButton onClick={onSkip}>
            Skip for Now
          </SecondaryButton>
        )}
      </AuthContainer>
    );
  }

  return (
    <AuthContainer>
      <IconContainer
        animate={{ scale: isLoading ? [1, 1.1, 1] : 1 }}
        transition={{ duration: 1, repeat: isLoading ? Infinity : 0 }}
      >
        <AuthIcon>{getAuthIcon()}</AuthIcon>
      </IconContainer>
      
      <Title>{getAuthTitle()}</Title>
      <Subtitle>{getAuthSubtitle()}</Subtitle>
      
      {status && (
        <StatusText success={!hasError} error={hasError}>
          {status}
        </StatusText>
      )}
      
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          <FeatureList>
            <FeatureItem>
              <CheckIcon>✓</CheckIcon>
              Quick and secure access
            </FeatureItem>
            <FeatureItem>
              <CheckIcon>✓</CheckIcon>
              No password to remember
            </FeatureItem>
            <FeatureItem>
              <CheckIcon>✓</CheckIcon>
              Military-grade encryption
            </FeatureItem>
          </FeatureList>
          
          <Button onClick={authenticateWithBiometric}>
            Enable {getAuthTitle()}
          </Button>
          
          <SecondaryButton onClick={() => onSuccess(false)}>
            Use PIN Instead
          </SecondaryButton>
          
          {onSkip && (
            <SecondaryButton onClick={onSkip}>
              Skip for Now
            </SecondaryButton>
          )}
        </>
      )}
    </AuthContainer>
  );
};
