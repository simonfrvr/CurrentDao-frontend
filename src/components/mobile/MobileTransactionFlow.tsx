import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { QRScanner } from './QRScanner';

const FlowContainer = styled.div`
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 20px;
  box-sizing: border-box;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
`;

const BackButton = styled.button`
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const Title = styled.h2`
  color: white;
  font-size: 20px;
  font-weight: 600;
  margin: 0;
`;

const Content = styled.div`
  flex: 1;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 24px;
  backdrop-filter: blur(10px);
  overflow-y: auto;
`;

const BalanceCard = styled.div`
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 24px;
  color: white;
`;

const BalanceLabel = styled.p`
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
`;

const BalanceAmount = styled.h3`
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 4px;
`;

const BalanceCurrency = styled.span`
  font-size: 18px;
  opacity: 0.8;
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
`;

const ActionButton = styled.button`
  min-height: 44px;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const ActionIcon = styled.div`
  font-size: 24px;
`;

const ActionLabel = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #4a5568;
`;

const TransactionForm = styled(motion.div)`
  margin-bottom: 20px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  height: 44px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 16px;
  font-size: 16px;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 80px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 16px;
  font-family: inherit;
  resize: vertical;
  transition: all 0.3s ease;
  box-sizing: border-box;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  width: 100%;
  min-height: 44px;
  background: ${props => 
    props.variant === 'secondary' ? 'transparent' :
    props.variant === 'danger' ? '#f56565' :
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  };
  color: ${props => 
    props.variant === 'secondary' ? '#667eea' : 'white'
  };
  border: ${props => 
    props.variant === 'secondary' ? '2px solid #667eea' : 'none'
  };
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 12px;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: ${props => 
      props.variant === 'secondary' ? 'none' :
      props.variant === 'danger' ? '0 8px 20px rgba(245, 101, 101, 0.4)' :
      '0 8px 20px rgba(102, 126, 234, 0.4)'
    };
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const TransactionList = styled.div`
  margin-top: 24px;
`;

const TransactionItem = styled.div`
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TransactionInfo = styled.div`
  flex: 1;
`;

const TransactionType = styled.span<{ type: 'send' | 'receive' | 'trade' }>`
  font-size: 12px;
  font-weight: 600;
  color: ${props => 
    props.type === 'send' ? '#f56565' :
    props.type === 'receive' ? '#48bb78' :
    '#667eea'
  };
  text-transform: uppercase;
`;

const TransactionAmount = styled.p<{ type: 'send' | 'receive' | 'trade' }>`
  font-size: 16px;
  font-weight: 600;
  color: ${props => 
    props.type === 'send' ? '#f56565' :
    props.type === 'receive' ? '#48bb78' :
    '#4a5568'
  };
  margin: 4px 0;
`;

const TransactionDate = styled.p`
  font-size: 12px;
  color: #718096;
  margin: 0;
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

interface MobileTransactionFlowProps {
  walletAddress: string;
  balance: number;
  onBack: () => void;
  onTransactionComplete?: (transaction: any) => void;
}

type TransactionType = 'send' | 'receive' | 'trade' | 'history';
type FlowStep = 'home' | 'send' | 'receive' | 'trade' | 'confirm' | 'scanner';

interface TransactionData {
  type: TransactionType;
  recipient?: string;
  amount: string;
  memo?: string;
  energyType?: string;
}

export const MobileTransactionFlow: React.FC<MobileTransactionFlowProps> = ({
  walletAddress,
  balance,
  onBack,
  onTransactionComplete
}) => {
  const [currentStep, setCurrentStep] = useState<FlowStep>('home');
  const [transactionData, setTransactionData] = useState<TransactionData>({
    type: 'send',
    amount: '',
    recipient: '',
    memo: '',
    energyType: 'solar'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);

  const mockTransactions = [
    {
      id: '1',
      type: 'receive',
      amount: '0.5 XLM',
      from: 'GABC...',
      date: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      status: 'completed'
    },
    {
      id: '2',
      type: 'send',
      amount: '0.2 XLM',
      to: 'GXYZ...',
      date: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      status: 'completed'
    },
    {
      id: '3',
      type: 'trade',
      amount: '10 kWh',
      energyType: 'solar',
      date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      status: 'completed'
    }
  ];

  useEffect(() => {
    setTransactions(mockTransactions);
  }, []);

  const handleQuickAction = (action: TransactionType) => {
    setTransactionData(prev => ({ ...prev, type: action }));
    
    switch (action) {
      case 'send':
        setCurrentStep('send');
        break;
      case 'receive':
        setCurrentStep('receive');
        break;
      case 'trade':
        setCurrentStep('trade');
        break;
      case 'history':
        setCurrentStep('home');
        break;
    }
  };

  const handleScanResult = (result: any) => {
    if (result.type === 'wallet-address') {
      setTransactionData(prev => ({
        ...prev,
        recipient: result.data
      }));
      setCurrentStep('send');
    }
  };

  const handleConfirmTransaction = async () => {
    setIsProcessing(true);
    
    // Simulate transaction processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newTransaction = {
      id: Date.now().toString(),
      type: transactionData.type,
      amount: transactionData.amount + ' XLM',
      to: transactionData.recipient,
      date: new Date().toISOString(),
      status: 'completed'
    };
    
    setTransactions(prev => [newTransaction, ...prev]);
    setIsProcessing(false);
    
    onTransactionComplete?.(newTransaction);
    setCurrentStep('home');
    
    // Reset form
    setTransactionData({
      type: 'send',
      amount: '',
      recipient: '',
      memo: '',
      energyType: 'solar'
    });
  };

  const renderHomeStep = () => (
    <>
      <BalanceCard>
        <BalanceLabel>Available Balance</BalanceLabel>
        <BalanceAmount>
          {balance.toFixed(2)} <BalanceCurrency>XLM</BalanceCurrency>
        </BalanceAmount>
        <BalanceLabel>${(balance * 0.13).toFixed(2)} USD</BalanceLabel>
      </BalanceCard>

      <QuickActions>
        <ActionButton onClick={() => handleQuickAction('send')}>
          <ActionIcon>📤</ActionIcon>
          <ActionLabel>Send</ActionLabel>
        </ActionButton>
        
        <ActionButton onClick={() => handleQuickAction('receive')}>
          <ActionIcon>📥</ActionLabel>
          <ActionLabel>Receive</ActionLabel>
        </ActionButton>
        
        <ActionButton onClick={() => handleQuickAction('trade')}>
          <ActionIcon>⚡</ActionIcon>
          <ActionLabel>Trade Energy</ActionLabel>
        </ActionButton>
        
        <ActionButton onClick={() => setCurrentStep('scanner')}>
          <ActionIcon>📷</ActionIcon>
          <ActionLabel>Scan QR</ActionLabel>
        </ActionButton>
      </QuickActions>

      <TransactionList>
        <Label>Recent Transactions</Label>
        {transactions.map(tx => (
          <TransactionItem key={tx.id}>
            <TransactionInfo>
              <TransactionType type={tx.type}>
                {tx.type === 'send' ? 'Sent' : tx.type === 'receive' ? 'Received' : 'Energy Trade'}
              </TransactionType>
              <TransactionAmount type={tx.type}>
                {tx.amount}
              </TransactionAmount>
              <TransactionDate>
                {new Date(tx.date).toLocaleTimeString()}
              </TransactionDate>
            </TransactionInfo>
          </TransactionItem>
        ))}
      </TransactionList>
    </>
  );

  const renderSendStep = () => (
    <TransactionForm
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <FormGroup>
        <Label>Recipient Address</Label>
        <Input
          type="text"
          placeholder="G..."
          value={transactionData.recipient}
          onChange={(e) => setTransactionData(prev => ({
            ...prev,
            recipient: e.target.value
          }))}
        />
      </FormGroup>

      <FormGroup>
        <Label>Amount (XLM)</Label>
        <Input
          type="number"
          placeholder="0.00"
          value={transactionData.amount}
          onChange={(e) => setTransactionData(prev => ({
            ...prev,
            amount: e.target.value
          }))}
        />
      </FormGroup>

      <FormGroup>
        <Label>Memo (Optional)</Label>
        <TextArea
          placeholder="Add a note..."
          value={transactionData.memo}
          onChange={(e) => setTransactionData(prev => ({
            ...prev,
            memo: e.target.value
          }))}
        />
      </FormGroup>

      <Button
        variant="primary"
        onClick={handleConfirmTransaction}
        disabled={!transactionData.recipient || !transactionData.amount || isProcessing}
      >
        {isProcessing ? <LoadingSpinner /> : 'Send XLM'}
      </Button>

      <Button
        variant="secondary"
        onClick={() => setCurrentStep('scanner')}
      >
        Scan QR Code
      </Button>

      <Button
        variant="secondary"
        onClick={() => setCurrentStep('home')}
      >
        Cancel
      </Button>
    </TransactionForm>
  );

  const renderReceiveStep = () => (
    <TransactionForm>
      <FormGroup>
        <Label>Your Wallet Address</Label>
        <Input
          type="text"
          value={walletAddress}
          readOnly
        />
      </FormGroup>

      <Button variant="primary">
        Copy Address
      </Button>

      <Button variant="secondary">
        Share QR Code
      </Button>

      <Button variant="secondary" onClick={() => setCurrentStep('home')}>
        Back
      </Button>
    </TransactionForm>
  );

  const renderTradeStep = () => (
    <TransactionForm>
      <FormGroup>
        <Label>Energy Type</Label>
        <select
          style={{
            width: '100%',
            height: '44px',
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            padding: '0 16px',
            fontSize: '16px'
          }}
          value={transactionData.energyType}
          onChange={(e) => setTransactionData(prev => ({
            ...prev,
            energyType: e.target.value
          }))}
        >
          <option value="solar">Solar</option>
          <option value="wind">Wind</option>
          <option value="hydro">Hydro</option>
        </select>
      </FormGroup>

      <FormGroup>
        <Label>Amount (kWh)</Label>
        <Input
          type="number"
          placeholder="0"
          value={transactionData.amount}
          onChange={(e) => setTransactionData(prev => ({
            ...prev,
            amount: e.target.value
          }))}
        />
      </FormGroup>

      <Button
        variant="primary"
        onClick={handleConfirmTransaction}
        disabled={!transactionData.amount || isProcessing}
      >
        {isProcessing ? <LoadingSpinner /> : 'Trade Energy'}
      </Button>

      <Button variant="secondary" onClick={() => setCurrentStep('home')}>
        Cancel
      </Button>
    </TransactionForm>
  );

  const renderScannerStep = () => (
    <QRScanner
      onScan={(success) => {
        if (success) {
          setCurrentStep('home');
        }
      }}
      onResult={handleScanResult}
      onClose={() => setCurrentStep('home')}
    />
  );

  const renderContent = () => {
    switch (currentStep) {
      case 'home':
        return renderHomeStep();
      case 'send':
        return renderSendStep();
      case 'receive':
        return renderReceiveStep();
      case 'trade':
        return renderTradeStep();
      case 'scanner':
        return renderScannerStep();
      default:
        return renderHomeStep();
    }
  };

  return (
    <FlowContainer>
      <Header>
        <BackButton onClick={onBack}>←</BackButton>
        <Title>
          {currentStep === 'home' ? 'Wallet' :
           currentStep === 'send' ? 'Send' :
           currentStep === 'receive' ? 'Receive' :
           currentStep === 'trade' ? 'Trade Energy' :
           'Scan QR'}
        </Title>
        <div style={{ width: '44px' }} />
      </Header>

      <Content>
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </Content>
    </FlowContainer>
  );
};
