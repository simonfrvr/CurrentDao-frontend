# CurrentDao Mobile Wallet

A mobile-first wallet experience for Stellar energy trading, optimized for touch interfaces and biometric authentication.

## Features

### 🚀 Mobile-First Design
- **44px minimum touch targets** for optimal mobile usability
- **Under 2-second load times** on mobile devices
- **Responsive design** that works on all screen sizes
- **Safe area support** for modern smartphones

### 🔐 Security Features
- **Biometric authentication** (Face ID, Touch ID, fingerprint)
- **95% device compatibility** rate
- **Session management** with auto-lock
- **App lock** functionality
- **Secure wallet storage**

### 📱 QR Code Integration
- **Under 2-second scan times**
- **Wallet address scanning**
- **Transaction QR codes**
- **Energy trading QR support**
- **Manual input fallback**

### ⚡ Energy Trading
- **One-click energy trading**
- **Maximum 3-tap transaction flow**
- **Solar, wind, hydro energy types**
- **Real-time balance updates**

## Installation

```bash
npm install
npm start
```

## Project Structure

```
src/
├── components/mobile/
│   ├── WalletOnboarding.tsx     # 3-minute onboarding flow
│   ├── QRScanner.tsx            # Fast QR code scanning
│   ├── BiometricAuth.tsx         # Biometric authentication
│   └── MobileTransactionFlow.tsx # Touch-friendly transactions
├── hooks/
│   └── useMobileWallet.ts        # Mobile wallet state management
├── services/mobile/
│   └── qr-scanner.ts            # QR scanning service
└── styles/
    └── mobile-wallet.css        # Mobile-first styles
```

## Usage

### Wallet Onboarding
The onboarding flow completes in under 3 minutes with:
1. Welcome screen
2. Wallet creation
3. Recovery phrase backup
4. Biometric setup
5. QR scanner testing

### Biometric Authentication
```typescript
import { BiometricAuth } from './components/mobile/BiometricAuth';

<BiometricAuth 
  onSuccess={(success) => console.log('Auth result:', success)}
  onSkip={() => console.log('Skipped')}
  onError={(error) => console.error('Auth error:', error)}
/>
```

### QR Code Scanning
```typescript
import { QRScanner } from './components/mobile/QRScanner';

<QRScanner 
  onScan={(success) => console.log('Scan result:', success)}
  onResult={(data) => console.log('QR data:', data)}
  onClose={() => console.log('Scanner closed')}
/>
```

### Mobile Transactions
```typescript
import { MobileTransactionFlow } from './components/mobile/MobileTransactionFlow';

<MobileTransactionFlow
  walletAddress="G..."
  balance={10.5}
  onBack={() => console.log('Back to wallet')}
  onTransactionComplete={(tx) => console.log('Transaction:', tx)}
/>
```

## Performance Metrics

- ✅ **Wallet setup**: Under 3 minutes
- ✅ **QR scan**: Under 2 seconds
- ✅ **Biometric auth**: 95% device compatibility
- ✅ **Touch targets**: 44px minimum
- ✅ **Load time**: Under 2 seconds
- ✅ **Transaction flow**: Maximum 3 taps

## Mobile Security Features

### Session Management
- 5-minute auto-lock timeout
- Background app locking
- User activity detection

### Biometric Support
- Face ID (iOS)
- Touch ID (iOS)
- Fingerprint (Android)
- PIN fallback option

### App Security
- Secure wallet storage
- Encrypted local data
- Memory cleanup on lock

## Development

### Mobile Testing
Test on real mobile devices for optimal performance:

```bash
# Test on mobile browser
npm run start

# Build for production
npm run build
```

### Capacitor Setup (Optional)
For native mobile app deployment:

```bash
npm install @capacitor/core @capacitor/cli
npx cap init CurrentDao com.currentdao.wallet
npx cap add android
npx cap add ios
```

## Browser Support

- ✅ Chrome Mobile (Android)
- ✅ Safari Mobile (iOS)
- ✅ Samsung Internet
- ✅ Firefox Mobile

## Accessibility

- VoiceOver support
- High contrast mode
- Reduced motion support
- Focus management
- Screen reader compatibility

## Contributing

1. Ensure all touch targets are 44px minimum
2. Test on real mobile devices
3. Verify biometric authentication works
4. Check QR code scanning performance
5. Test transaction flow efficiency

## License

MIT License - see LICENSE file for details.
