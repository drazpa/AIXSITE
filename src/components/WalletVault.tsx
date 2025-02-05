import React, { useState } from 'react';
import { Wallet, Shield, Trash2, ExternalLink, Copy, Key, Eye, EyeOff } from 'lucide-react';
import { Modal } from './Modal';

interface SavedWallet {
  address: string;
  name: string;
  dateAdded: Date;
}

interface WalletVaultProps {
  wallets: SavedWallet[];
  activeWallet?: string;
  onSelectWallet: (address: string) => void;
  onRemoveWallet: (address: string) => void;
  onShowPrivateKey: (address: string, password: string) => Promise<string>;
}

export function WalletVault({ 
  wallets, 
  activeWallet, 
  onSelectWallet, 
  onRemoveWallet,
  onShowPrivateKey 
}: WalletVaultProps) {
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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Shield className="w-5 h-5 text-white" />
          <h2 className="text-xl font-semibold text-white">Wallet Vault</h2>
        </div>
        <p className="text-sm text-white/70">{wallets.length} Wallets</p>
      </div>

      {wallets.length === 0 ? (
        <div className="bg-white/5 rounded-xl p-6 text-center">
          <p className="text-white/70">No wallets in vault yet</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {wallets.map((wallet) => (
            <div
              key={wallet.address}
              className={`glass-effect rounded-xl p-4 transition-all duration-200 ${
                activeWallet === wallet.address
                  ? 'border-2 border-white/20'
                  : 'border border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    activeWallet === wallet.address
                      ? 'bg-white/20'
                      : 'bg-white/10'
                  }`}>
                    <Wallet className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-medium text-white">{wallet.name}</h3>
                    <p className="text-sm text-white/70">
                      {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedWalletAddress(wallet.address);
                      setShowPrivateKeyModal(true);
                    }}
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                    title="Show Private Key"
                  >
                    <Key className="w-4 h-4 text-white/70" />
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(wallet.address)}
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                    title="Copy address"
                  >
                    <Copy className="w-4 h-4 text-white/70" />
                  </button>
                  <a
                    href={`https://polygonscan.com/address/${wallet.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                    title="View on Explorer"
                  >
                    <ExternalLink className="w-4 h-4 text-white/70" />
                  </a>
                  {activeWallet !== wallet.address && (
                    <button
                      onClick={() => onRemoveWallet(wallet.address)}
                      className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Remove wallet"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              </div>
              {activeWallet !== wallet.address && (
                <button
                  onClick={() => onSelectWallet(wallet.address)}
                  className="mt-3 w-full bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all duration-200"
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
  );
}