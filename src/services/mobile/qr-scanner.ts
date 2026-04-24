import QrScanner from 'qr-scanner';

export interface QRScanResult {
  data: string;
  type: 'wallet-address' | 'transaction' | 'energy-trade' | 'text' | 'unknown';
  timestamp: number;
  metadata?: {
    format?: string;
    confidence?: number;
  };
}

export interface QRScannerConfig {
  highlightScanRegion?: boolean;
  highlightCodeOutline?: boolean;
  preferredCamera?: 'environment' | 'user';
}

export class MobileQRScannerService {
  private scanner: QrScanner | null = null;
  private isScanning = false;
  private scanTimeout: NodeJS.Timeout | null = null;

  constructor(private config: QRScannerConfig = {}) {}

  /**
   * Initialize the QR scanner with camera permissions
   */
  async initialize(videoElement: HTMLVideoElement): Promise<boolean> {
    try {
      // Check camera permissions first
      const hasPermission = await this.checkCameraPermission();
      if (!hasPermission) {
        const granted = await this.requestCameraPermission();
        if (!granted) {
          throw new Error('Camera permission denied');
        }
      }

      // Create QR scanner instance
      this.scanner = new QrScanner(
        videoElement,
        (result) => this.handleScanSuccess(result),
        {
          highlightScanRegion: this.config.highlightScanRegion ?? false,
          highlightCodeOutline: this.config.highlightCodeOutline ?? false,
          preferredCamera: this.config.preferredCamera ?? 'environment'
        }
      );

      return true;
    } catch (error) {
      console.error('Failed to initialize QR scanner:', error);
      return false;
    }
  }

  /**
   * Start scanning for QR codes
   */
  async startScanning(onResult?: (result: QRScanResult) => void): Promise<void> {
    if (!this.scanner) {
      throw new Error('QR scanner not initialized');
    }

    if (this.isScanning) {
      return;
    }

    try {
      await this.scanner.start();
      this.isScanning = true;

      // Set up result callback if provided
      if (onResult) {
        this.scanner.addResultListener((result) => {
          const processedResult = this.processQRResult(result);
          onResult(processedResult);
        });
      }

      // Auto-stop after 30 seconds to prevent battery drain
      this.scanTimeout = setTimeout(() => {
        this.stopScanning();
      }, 30000);

    } catch (error) {
      this.isScanning = false;
      throw error;
    }
  }

  /**
   * Stop scanning
   */
  stopScanning(): void {
    if (this.scanner && this.isScanning) {
      this.scanner.stop();
      this.isScanning = false;
      
      if (this.scanTimeout) {
        clearTimeout(this.scanTimeout);
        this.scanTimeout = null;
      }
    }
  }

  /**
   * Destroy the scanner instance
   */
  destroy(): void {
    this.stopScanning();
    if (this.scanner) {
      this.scanner.destroy();
      this.scanner = null;
    }
  }

  /**
   * Check if camera permission is granted
   */
  private async checkCameraPermission(): Promise<boolean> {
    try {
      const permissions = await navigator.permissions.query({ name: 'camera' as PermissionName });
      return permissions.state === 'granted';
    } catch (error) {
      // Fallback for browsers that don't support permissions API
      return true;
    }
  }

  /**
   * Request camera permission
   */
  private async requestCameraPermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: this.config.preferredCamera ?? 'environment' } 
      });
      
      // Clean up the stream
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Camera permission denied:', error);
      return false;
    }
  }

  /**
   * Handle successful scan
   */
  private handleScanSuccess(result: QrScanner.ScanResult): void {
    const processedResult = this.processQRResult(result);
    
    // Provide haptic feedback on mobile devices
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }

    // Auto-stop after successful scan
    setTimeout(() => {
      this.stopScanning();
    }, 1000);
  }

  /**
   * Process and classify QR code result
   */
  private processQRResult(result: QrScanner.ScanResult): QRScanResult {
    const data = result.data;
    const type = this.classifyQRData(data);

    return {
      data,
      type,
      timestamp: Date.now(),
      metadata: {
        format: result.format || 'unknown',
        confidence: result.confidence || 0
      }
    };
  }

  /**
   * Classify QR code data type
   */
  private classifyQRData(data: string): QRScanResult['type'] {
    // Stellar wallet addresses start with 'G' and are 56 characters
    if (data.startsWith('G') && data.length === 56) {
      return 'wallet-address';
    }

    // Check for Stellar transaction URLs
    if (data.includes('stellar.expert') || data.includes('stellar.org')) {
      return 'transaction';
    }

    // Check for energy trading specific formats
    if (data.includes('energy-trade') || data.includes('kwh') || data.includes('solar|wind|hydro')) {
      return 'energy-trade';
    }

    // Check if it's a JSON-encoded transaction or trade
    try {
      const parsed = JSON.parse(data);
      if (parsed.transaction || parsed.xdr || parsed.energyTrade || parsed.amount) {
        return parsed.energyTrade ? 'energy-trade' : 'transaction';
      }
    } catch {
      // Not JSON, continue with other checks
    }

    // Check for base64 encoded data (common for Stellar transactions)
    if (this.isBase64(data) && data.length > 50) {
      return 'transaction';
    }

    return 'text';
  }

  /**
   * Check if string is base64 encoded
   */
  private isBase64(str: string): boolean {
    try {
      return btoa(atob(str)) === str;
    } catch {
      return false;
    }
  }

  /**
   * Generate QR code for wallet address
   */
  static async generateWalletQR(walletAddress: string): Promise<string> {
    // This would typically use a QR code generation library
    // For now, return a placeholder URL
    return `stellar:${walletAddress}`;
  }

  /**
   * Generate QR code for transaction
   */
  static async generateTransactionQR(transactionData: any): Promise<string> {
    const transactionString = JSON.stringify(transactionData);
    return `data:application/json;base64,${btoa(transactionString)}`;
  }

  /**
   * Generate QR code for energy trade
   */
  static async generateEnergyTradeQR(tradeData: {
    seller: string;
    amount: number;
    energyType: string;
    price: number;
  }): Promise<string> {
    const tradeString = JSON.stringify({
      type: 'energy-trade',
      ...tradeData
    });
    return `currentdao:energy-trade:${btoa(tradeString)}`;
  }

  /**
   * Validate Stellar wallet address
   */
  static validateStellarAddress(address: string): boolean {
    // Basic validation for Stellar addresses
    return address.startsWith('G') && address.length === 56 && /^[A-Z0-9]+$/.test(address);
  }

  /**
   * Parse energy trade QR data
   */
  static parseEnergyTradeQR(data: string): any | null {
    try {
      if (data.startsWith('currentdao:energy-trade:')) {
        const base64Data = data.split(':')[2];
        const tradeData = JSON.parse(atob(base64Data));
        return tradeData;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Get scanner status
   */
  get status(): {
    isInitialized: boolean;
    isScanning: boolean;
    hasPermission: boolean;
  } {
    return {
      isInitialized: this.scanner !== null,
      isScanning: this.isScanning,
      hasPermission: true // Would need to implement actual permission checking
    };
  }
}

// Singleton instance for app-wide usage
export const qrScannerService = new MobileQRScannerService({
  highlightScanRegion: false,
  highlightCodeOutline: false,
  preferredCamera: 'environment'
});
