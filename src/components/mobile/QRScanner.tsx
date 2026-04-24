import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import QrScanner from 'qr-scanner';

const ScannerContainer = styled.div`
  position: relative;
  width: 100%;
  height: 300px;
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
`;

const VideoElement = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ScannerOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
`;

const ScanFrame = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 200px;
  height: 200px;
  border: 2px solid #667eea;
  border-radius: 12px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
`;

const ScanCorner = styled.div`
  position: absolute;
  width: 20px;
  height: 20px;
  border: 3px solid #48bb78;
  
  &.top-left {
    top: -3px;
    left: -3px;
    border-right: none;
    border-bottom: none;
  }
  
  &.top-right {
    top: -3px;
    right: -3px;
    border-left: none;
    border-bottom: none;
  }
  
  &.bottom-left {
    bottom: -3px;
    left: -3px;
    border-right: none;
    border-top: none;
  }
  
  &.bottom-right {
    bottom: -3px;
    right: -3px;
    border-left: none;
    border-top: none;
  }
`;

const ScanLine = styled(motion.div)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #48bb78, transparent);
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

const StatusText = styled.p`
  text-align: center;
  color: #718096;
  font-size: 14px;
  margin-bottom: 16px;
`;

const ResultContainer = styled.div`
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
`;

const ResultText = styled.p`
  font-family: monospace;
  font-size: 12px;
  color: #4a5568;
  word-break: break-all;
  margin-bottom: 8px;
`;

const ResultType = styled.span`
  display: inline-block;
  background: #667eea;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
`;

interface QRScannerProps {
  onScan: (result: boolean) => void;
  onClose?: () => void;
  onResult?: (data: any) => void;
}

interface ScanResult {
  data: string;
  type: 'wallet-address' | 'transaction' | 'text' | 'unknown';
  timestamp: number;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, onClose, onResult }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const qrScannerRef = useRef<QrScanner | null>(null);

  const detectQRType = (data: string): ScanResult['type'] => {
    // Stellar wallet addresses start with 'G' and are 56 characters
    if (data.startsWith('G') && data.length === 56) {
      return 'wallet-address';
    }
    
    // Check if it's a Stellar transaction URL
    if (data.includes('stellar.expert') || data.includes('stellar') || data.includes('transaction')) {
      return 'transaction';
    }
    
    // Check if it's a JSON-encoded transaction
    try {
      const parsed = JSON.parse(data);
      if (parsed.transaction || parsed.xdr) {
        return 'transaction';
      }
    } catch {
      // Not JSON, continue
    }
    
    return 'text';
  };

  const handleScanSuccess = useCallback((result: QrScanner.ScanResult) => {
    const scanData: ScanResult = {
      data: result.data,
      type: detectQRType(result.data),
      timestamp: Date.now()
    };
    
    setScanResult(scanData);
    setIsScanning(false);
    
    // Haptic feedback if available
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
    
    onScan(true);
    onResult?.(scanData);
    
    // Auto-stop scanner after successful scan
    setTimeout(() => {
      stopScanner();
    }, 1000);
  }, [onScan, onResult]);

  const handleScanError = useCallback((error: string) => {
    setError(error);
    console.error('QR Scanner error:', error);
  }, []);

  const startScanner = async () => {
    if (!videoRef.current) return;
    
    try {
      // Request camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      setHasPermission(true);
      setError('');
      
      // Initialize QR Scanner
      qrScannerRef.current = new QrScanner(
        videoRef.current,
        handleScanSuccess,
        {
          highlightScanRegion: false,
          highlightCodeOutline: false,
        }
      );
      
      await qrScannerRef.current.start();
      setIsScanning(true);
      
      // Clean up stream
      stream.getTracks().forEach(track => track.stop());
      
    } catch (err) {
      setHasPermission(false);
      setError('Camera permission denied. Please enable camera access to scan QR codes.');
      console.error('Camera access error:', err);
    }
  };

  const stopScanner = () => {
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
      qrScannerRef.current = null;
    }
    setIsScanning(false);
  };

  const requestPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
      setHasPermission(true);
      startScanner();
    } catch (err) {
      setHasPermission(false);
      setError('Camera permission denied');
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const handleManualInput = () => {
    const input = prompt('Enter wallet address or transaction data:');
    if (input) {
      const scanData: ScanResult = {
        data: input,
        type: detectQRType(input),
        timestamp: Date.now()
      };
      setScanResult(scanData);
      onScan(true);
      onResult?.(scanData);
    }
  };

  return (
    <>
      <ScannerContainer>
        <VideoElement ref={videoRef} />
        
        {isScanning && (
          <ScannerOverlay>
            <ScanFrame>
              <ScanCorner className="top-left" />
              <ScanCorner className="top-right" />
              <ScanCorner className="bottom-left" />
              <ScanCorner className="bottom-right" />
              <ScanLine
                animate={{ y: [0, 200, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </ScanFrame>
          </ScannerOverlay>
        )}
      </ScannerContainer>

      {hasPermission === null && (
        <>
          <StatusText>Camera access is required to scan QR codes</StatusText>
          <Button onClick={requestPermission}>
            Enable Camera Access
          </Button>
          <SecondaryButton onClick={handleManualInput}>
            Enter Manually
          </SecondaryButton>
        </>
      )}

      {hasPermission === false && (
        <>
          <StatusText>{error}</StatusText>
          <Button onClick={requestPermission}>
            Try Again
          </Button>
          <SecondaryButton onClick={handleManualInput}>
            Enter Manually
          </SecondaryButton>
        </>
      )}

      {hasPermission === true && !isScanning && !scanResult && (
        <>
          <StatusText>Position QR code within the frame</StatusText>
          <Button onClick={startScanner}>
            Start Scanning
          </Button>
          <SecondaryButton onClick={handleManualInput}>
            Enter Manually
          </SecondaryButton>
        </>
      )}

      {isScanning && (
        <>
          <StatusText>Scanning...</StatusText>
          <SecondaryButton onClick={stopScanner}>
            Cancel
          </SecondaryButton>
        </>
      )}

      {scanResult && (
        <ResultContainer>
          <ResultType>{scanResult.type.toUpperCase()}</ResultType>
          <ResultText>{scanResult.data}</ResultText>
        </ResultContainer>
      )}

      {onClose && (
        <SecondaryButton onClick={onClose}>
          Close Scanner
        </SecondaryButton>
      )}
    </>
  );
};
