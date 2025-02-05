import React, { useState } from 'react';
import { Wallet, Shield, Trash2, ExternalLink, Copy, Key, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Modal } from '../components/Modal';

interface SavedWallet {
  address: string;
  name: string;
  dateAdded: Date;
}

interface VaultPageProps {
  wallets: SavedWallet[];
  activeWallet?: string;
  onSelectWallet: (address: string) => void;
  onRemoveWallet: (address: string) => void;
  onShowPrivateKey: (address: string, password: string) => Promise<string>;
  onBack: () => void;
}

export function VaultPage({ 
  wallets, 
  activeWallet, 
  onSelectWallet, 
  onRemoveWallet,
  onShowPrivateKey,
  onBack
}: VaultPageProps) {
  const [showPrivateKeyModal, setShowPrivateKeyModal] = useState(false);
  const [selectedWalletAddress, setSelectedWalletAddress] = useState('');
  const [password, setPassword] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const handleShowPrivateKey = async () => {
    try {
      const key = await onShowPrivateKey(selectedWalletAddress, password);
      setPrivateKey(key);
      setError(null);
      setPassword('');
    } catch (err) {
      setError('Invalid password');
      setPrivateKey('');
    }
  };

  const handleCloseModal = () => {
    setShowPrivateKeyModal(false);
    setSelectedWalletAddress('');
    setPassword('');
    setPrivateKey('');
    setError(null);
    setShowKey(false);
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-white" />
              <h1 className="text-2xl font-bold text-white">Wallet Vault</h1>
            </div>
          </div>
          <p className="text-sm text-white/70">{wallets.length} Wallets</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-effect rounded-xl p-4">
            <h3 className="text-sm text-white/70 mb-1">Total Value</h3>
            <p className="text-2xl font-bold text-white">$12,345.67</p>
          </div>
          <div className="glass-effect rounded-xl p-4">
            <h3 className="text-sm text-white/70 mb-1">Active Wallets</h3>
            <p className="text-2xl font-bold text-white">{wallets.length}</p>
          </div>
          <div className="glass-effect rounded-xl p-4">
            <h3 className="text-sm text-white/70 mb-1">Last Activity</h3>
            <p className="text-2xl font-bold text-white">2h ago</p>
          </div>
        </div>

        {/* Wallets List */}
        {wallets.length === 0 ? (
          <div className="glass-effect rounded-xl p-8 text-center">
            <Shield className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-white/70">No wallets in vault yet</p>
            <p className="text-sm text-white/50 mt-2">Create or import a wallet to get started</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {wallets.map((wallet) => (
              <div
                key={wallet.address}
                className={`glass-effect rounded-xl p-6 transition-all duration-200 ${
                  activeWallet === wallet.address
                    ? 'border-2 border-white/20'
                    : 'border border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-lg ${
                      activeWallet === wallet.address
                        ? 'bg-white/20'
                        : 'bg-white/10'
                    }`}>
                      <Wallet className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white text-lg">{wallet.name}</h3>
                      <p className="text-white/70">
                        {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                      </p>
                      <p className="text-sm text-white/50 mt-1">
                        Added {new Date(wallet.dateAdded).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setSelectedWalletAddress(wallet.address);
                        setShowPrivateKeyModal(true);
                      }}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      title="Show Private Key"
                    >
                      <Key className="w-5 h-5 text-white/70" />
                    </button>
                    <button
                      onClick={() => navigator.clipboard.writeText(wallet.address)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      title="Copy address"
                    >
                      <Copy className="w-5 h-5 text-white/70" />
                    </button>
                    <a
                      href={`https://polygonscan.com/address/${wallet.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                      title="View on Explorer"
                    >
                      <ExternalLink className="w-5 h-5 text-white/70" />
                    </a>
                    {activeWallet !== wallet.address && (
                      <button
                        onClick={() => onRemoveWallet(wallet.address)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Remove wallet"
                      >
                        <Trash2 className="w-5 h-5 text-red-400" />
                      </button>
                    )}
                  </div>
                </div>
                {activeWallet !== wallet.address && (
                  <button
                    onClick={() => onSelectWallet(wallet.address)}
                    className="mt-4 w-full bg-white/10 hover:bg-white/20 px-4 py-3 rounded-lg text-white font-medium transition-all duration-200"
                  >
                    Switch to this Wallet
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Private Key Modal */}
        <Modal
          isOpen={showPrivateKeyModal}
          onClose={handleCloseModal}
          title="View Private Key"
        >
          <div className="space-y-4">
            {!privateKey ? (
              <>
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                  <p className="text-sm text-yellow-400">
                    ⚠️ Never share your private key with anyone. Anyone with your private key can access your wallet.
                  </p>
                </div>
                <div>
                  <label className="block text-sm text-white mb-1 font-medium">Enter Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-black/20 rounded-lg px-3 py-2 text-white placeholder-white/50 border border-white/10 focus:border-white/20 focus:outline-none"
                    placeholder="Enter your wallet password"
                  />
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                )}

                <button
                  onClick={handleShowPrivateKey}
                  disabled={!password}
                  className="w-full bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Show Private Key
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm text-yellow-400 font-medium">Private Key:</p>
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      {showKey ? (
                        <EyeOff className="w-4 h-4 text-yellow-400" />
                      ) : (
                        <Eye className="w-4 h-4 text-yellow-400" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-yellow-400 font-mono break-all">
                    {showKey ? privateKey : '•'.repeat(64)}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(privateKey)}
                    className="flex-1 bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200"
                  >
                    Copy Private Key
                  </button>
                  <button
                    onClick={handleCloseModal}
                    className="flex-1 bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      </div>
    </div>
  );
}