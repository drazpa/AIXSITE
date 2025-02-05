import React, { useState, useEffect } from 'react';
import { Wallet, Plus, Download, Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { NetworkChart } from './components/NetworkChart';
import { TokenActions } from './components/TokenActions';
import { PortfolioOverview } from './components/PortfolioOverview';
import { NFTGallery } from './components/NFTGallery';
import { ActivityHistory } from './components/ActivityHistory';
import { VaultPage } from './pages/VaultPage';
import { Modal } from './components/Modal';
import { connectWallet, getTokenBalance, getNativeBalance, TOKENS } from './utils/web3';
import { ethers } from 'ethers';

// Update the MetaMask fox SVG URL to use a more reliable source
const METAMASK_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48cGF0aCBmaWxsPSIjRTI3NjFCIiBkPSJNMTEzLjYyMyAyMC4wODJsLTIxLjI3OS03MS42MyAxLjY5LS4xMDktMjEuMjExIDcxLjczOXoiLz48cGF0aCBmaWxsPSIjRTQ3NjFCIiBkPSJNMjIuNjY5IDIwLjA4MmwyMS4yMTEtNzEuNzM5IDEuNjc1LjEwOS0yMS4yNjQgNzEuNjN6Ii8+PHBhdGggZmlsbD0iI0UyNzYxQiIgZD0iTTExMC4yMjYgNjEuOTkybC0xMy44NjktMzIuNTA5LTIyLjkxNSA3LjAyNnoiLz48cGF0aCBmaWxsPSIjRTQ3NjFCIiBkPSJNMjUuOTQzIDYxLjk5MmwxMy44NTQtMzIuNTA5IDIyLjkzIDcuMDI2eiIvPjxwYXRoIGZpbGw9IiNENjk3MUMiIGQ9Ik02OC44NTYgNjEuOTkybDIyLjkxNS03LjAyNi0yLjAyMS00LjQ0eiIvPjxwYXRoIGZpbGw9IiNENjk3MUMiIGQ9Ik02OC44NTYgNjEuOTkybC0yMC44OTQtMTEuNDY2LTIuMDM2IDQuNDR6Ii8+PHBhdGggZmlsbD0iI0UyNzYxQiIgZD0iTTY4Ljg1NiAxMDUuMDh2LTE2LjA2N2wtMjAuODk0LTExLjQ2NnoiLz48cGF0aCBmaWxsPSIjRDY5NzFDIiBkPSJNNjguODU2IDg5LjAxM3YxNi4wNjdsMjAuODk0LTI3LjUzM3oiLz48cGF0aCBmaWxsPSIjMjMzNDQ3IiBkPSJNNjguODU2IDk3LjE5NmwyMi45MTUtMzUuMjA0LTIyLjkxNS03LjAyNnoiLz48cGF0aCBmaWxsPSIjMjMzNDQ3IiBkPSJNNjguODU2IDk3LjE5NmwtMjIuOTMtMzUuMjA0IDIyLjkzLTcuMDI2eiIvPjwvc3ZnPg==';

// Polygon RPC URL
const POLYGON_RPC = 'https://polygon-rpc.com';

interface SavedWallet {
  address: string;
  name: string;
  dateAdded: Date;
}

export default function App() {
  const [account, setAccount] = useState<string>('');
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [nativeBalance, setNativeBalance] = useState<string>('0');
  const [isConnecting, setIsConnecting] = useState(false);
  const [totalValue, setTotalValue] = useState<number>(0);
  const [viewMode, setViewMode] = useState('list');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showVaultPage, setShowVaultPage] = useState(false);
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [newWalletInfo, setNewWalletInfo] = useState<{ address: string; privateKey: string } | null>(null);
  const [savedWallets, setSavedWallets] = useState<SavedWallet[]>(() => {
    const saved = localStorage.getItem('wallets');
    return saved ? JSON.parse(saved) : [];
  });

  async function handleCreateWallet() {
    try {
      const wallet = ethers.Wallet.createRandom();
      setNewWalletInfo({
        address: wallet.address,
        privateKey: wallet.privateKey
      });
      setAccount(wallet.address);
    } catch (err) {
      setError('Failed to create wallet');
      console.error(err);
    }
  }

  async function handleImportWallet() {
    if (!privateKey) {
      setError('Please enter a private key');
      return;
    }

    try {
      const wallet = new ethers.Wallet(privateKey);
      setAccount(wallet.address);
      setShowImportModal(false);
      setPrivateKey('');
      setError(null);
    } catch (err) {
      setError('Invalid private key');
      console.error(err);
    }
  }

  async function handleConnect() {
    try {
      setIsConnecting(true);
      const { signer, provider } = await connectWallet();
      
      // Check if we're on Polygon network
      const network = await provider.getNetwork();
      if (network.chainId !== 137n) {
        // Request network switch to Polygon
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x89' }], // 137 in hex
          });
        } catch (switchError: any) {
          // If the network is not added, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [{
                chainId: '0x89',
                chainName: 'Polygon',
                nativeCurrency: {
                  name: 'MATIC',
                  symbol: 'MATIC',
                  decimals: 18
                },
                rpcUrls: ['https://polygon-rpc.com'],
                blockExplorerUrls: ['https://polygonscan.com']
              }]
            });
          } else {
            throw switchError;
          }
        }
      }

      const address = await signer.getAddress();
      setAccount(address);
      
      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        setAccount(accounts[0]);
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    } catch (error) {
      console.error('Failed to connect:', error);
    } finally {
      setIsConnecting(false);
    }
  }

  useEffect(() => {
    if (account) {
      const provider = new ethers.JsonRpcProvider(POLYGON_RPC);
      
      getNativeBalance(account, provider).then(balance => {
        setNativeBalance(balance);
        setTotalValue(prev => prev + Number(balance) * 0.8); // Using approximate MATIC price
      });
      
      Object.entries(TOKENS).forEach(async ([name, token]) => {
        try {
          const balance = await getTokenBalance(token.address, account, provider);
          setBalances(prev => ({ ...prev, [name]: balance }));
          const mockPrices: Record<string, number> = {
            MINT: 10,
            MAGIC: 15,
            USDM: 1,
            SHAMAN: 5,
            MAGICIAN: 8,
            WIZARD: 12
          };
          setTotalValue(prev => prev + Number(balance) * mockPrices[name]);
        } catch (error) {
          console.error(`Failed to fetch ${name} balance:`, error);
        }
      });
    }
  }, [account]);

  // Add mock function for showing private key (replace with actual implementation)
  const handleShowPrivateKey = async (address: string, password: string) => {
    // This is a mock implementation. In a real app, you would decrypt the stored private key
    return new Promise<string>((resolve, reject) => {
      setTimeout(() => {
        if (password === '1234') { // Mock password check
          resolve('0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef');
        } else {
          reject(new Error('Invalid password'));
        }
      }, 500);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-neutral-900">
      <Header 
        viewMode={viewMode} 
        onViewModeChange={setViewMode}
        onNewWallet={() => setShowCreateModal(true)}
        onImportWallet={() => setShowImportModal(true)}
        onOpenVault={() => setShowVaultPage(true)}
      />
      
      {showVaultPage ? (
        <VaultPage
          wallets={savedWallets}
          activeWallet={account}
          onSelectWallet={setAccount}
          onRemoveWallet={(address) => {
            setSavedWallets(wallets => wallets.filter(w => w.address !== address));
          }}
          onShowPrivateKey={handleShowPrivateKey}
          onBack={() => setShowVaultPage(false)}
        />
      ) : (
        <main className="container mx-auto px-4 py-6">
          {!account ? (
            <div className="max-w-lg mx-auto space-y-6">
              <div className="glass-effect rounded-xl p-6 text-center space-y-4">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-gray-400 text-transparent bg-clip-text">
                  Welcome to MagicMint Wallet
                </h1>
                <p className="text-gray-400 leading-relaxed">
                  Your secure gateway to the Polygon network. Manage your tokens, NFTs, and digital assets with confidence. Create or import wallets, track your portfolio, and execute transactions seamlessly.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="bg-white/5 rounded-lg p-3">
                    <h3 className="text-white font-medium mb-1">Security First</h3>
                    <p className="text-sm text-gray-400">Encrypted storage and secure key management</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <h3 className="text-white font-medium mb-1">Polygon Native</h3>
                    <p className="text-sm text-gray-400">Built for optimal Polygon network performance</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="glass-button py-4 rounded-xl flex items-center justify-center space-x-2 text-white hover:bg-white/20 transition-all"
                >
                  <Plus className="w-6 h-6 text-white" />
                  <span className="text-lg font-medium">Create Wallet</span>
                </button>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="glass-button py-4 rounded-xl flex items-center justify-center space-x-2 text-white hover:bg-white/20 transition-all"
                >
                  <Download className="w-6 h-6 text-white" />
                  <span className="text-lg font-medium">Import Wallet</span>
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-[#0a0a0a] text-white/50">or connect with</span>
                </div>
              </div>

              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="w-full glass-button py-4 rounded-xl flex items-center justify-center space-x-3 text-white hover:bg-white/20 transition-all relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 transform translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                <img 
                  src={METAMASK_ICON}
                  alt="MetaMask"
                  className="w-8 h-8"
                />
                <span className="text-lg font-medium flex items-center space-x-2">
                  {isConnecting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Connecting...</span>
                    </>
                  ) : (
                    'Connect MetaMask'
                  )}
                </span>
              </button>
            </div>
          ) : (
            <div className="grid gap-6">
              <div className="col-span-full">
                <PortfolioOverview
                  account={account}
                  totalValue={totalValue}
                  nativeBalance={nativeBalance}
                  chainId="137"
                />
              </div>
              
              <div className="col-span-full">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Portfolio History</h2>
                  <NetworkChart portfolioValue={totalValue} />
                </div>
              </div>

              <div className="col-span-full">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold text-white">Your Tokens</h2>
                  <div className="grid gap-3 grid-cols-1">
                    {Object.entries(TOKENS).map(([name, token]) => (
                      <div key={token.address} className="glass-effect rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-medium text-white">{name}</h3>
                            <p className="text-sm text-white/70">
                              {token.address.slice(0, 6)}...{token.address.slice(-4)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-white">
                              {balances[name] ? Number(balances[name]).toFixed(4) : '0.0000'} {token.symbol}
                            </p>
                          </div>
                        </div>
                        <TokenActions tokenAddress={token.address} tokenSymbol={token.symbol} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-span-full">
                <NFTGallery viewMode={viewMode} account={account} />
              </div>

              <div className="col-span-full">
                <ActivityHistory viewMode={viewMode} account={account} />
              </div>
            </div>
          )}

          {/* Create Wallet Modal */}
          <Modal
            isOpen={showCreateModal}
            onClose={() => {
              setShowCreateModal(false);
              setNewWalletInfo(null);
              setError(null);
            }}
            title="Create New Wallet"
          >
            <div className="space-y-4">
              {!newWalletInfo ? (
                <button
                  onClick={handleCreateWallet}
                  className="w-full bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200"
                >
                  Generate New Wallet
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                    <p className="text-sm text-yellow-400 mb-2 font-medium">⚠️ Save this information securely:</p>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-yellow-400 mb-1">Address:</p>
                        <p className="text-xs text-yellow-400 font-mono break-all">{newWalletInfo.address}</p>
                      </div>
                      <div>
                        <p className="text-xs text-yellow-400 mb-1">Private Key:</p>
                        <p className="text-xs text-yellow-400 font-mono break-all">{newWalletInfo.privateKey}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="w-full bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200"
                  >
                    I've Saved My Private Key
                  </button>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}
            </div>
          </Modal>

          {/* Import Wallet Modal */}
          <Modal
            isOpen={showImportModal}
            onClose={() => {
              setShowImportModal(false);
              setPrivateKey('');
              setError(null);
            }}
            title="Import Wallet"
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white mb-1 font-medium">Private Key</label>
                <input
                  type="password"
                  value={privateKey}
                  onChange={(e) => {
                    setPrivateKey(e.target.value);
                    setError(null);
                  }}
                  className="w-full bg-black/20 rounded-lg px-3 py-2 text-white placeholder-white/50 border border-white/10 focus:border-white/20 focus:outline-none"
                  placeholder="Enter private key"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <button
                onClick={handleImportWallet}
                className="w-full bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200"
              >
                Import Wallet
              </button>
            </div>
          </Modal>
        </main>
      )}
    </div>
  );
}