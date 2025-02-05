import React, { useState } from 'react';
import { Send, ArrowDownToLine, Copy, ExternalLink } from 'lucide-react';
import { ethers } from 'ethers';
import { sendToken } from '../utils/web3';
import { Modal } from './Modal';
import { QRCode } from './QRCode';

interface TokenActionsProps {
  tokenAddress: string;
  tokenSymbol: string;
  isNative?: boolean;
}

export function TokenActions({ tokenAddress, tokenSymbol, isNative }: TokenActionsProps) {
  const [showSendModal, setShowSendModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!recipient || !amount) {
      setError('Please fill in both recipient address and amount');
      return;
    }

    if (!ethers.isAddress(recipient)) {
      setError('Invalid recipient address');
      return;
    }

    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Invalid amount');
      return;
    }

    try {
      setSending(true);
      setError(null);
      await sendToken(tokenAddress, recipient, amount, isNative);
      setShowSendModal(false);
      setRecipient('');
      setAmount('');
    } catch (error) {
      console.error('Send failed:', error);
      setError(error instanceof Error ? error.message : 'Transaction failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-2 w-full">
        <button
          onClick={() => setShowSendModal(true)}
          className="relative bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg flex items-center justify-center space-x-2 text-white transition-all duration-200 border border-white/5 hover:border-white/10"
        >
          <Send className="w-4 h-4" />
          <span className="font-medium">Send</span>
        </button>
        <button
          onClick={() => setShowReceiveModal(true)}
          className="relative bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg flex items-center justify-center space-x-2 text-white transition-all duration-200 border border-white/5 hover:border-white/10"
        >
          <ArrowDownToLine className="w-4 h-4" />
          <span className="font-medium">Receive</span>
        </button>
      </div>

      {/* Send Modal */}
      <Modal
        isOpen={showSendModal}
        onClose={() => {
          setShowSendModal(false);
          setError(null);
          setRecipient('');
          setAmount('');
        }}
        title={`Send ${tokenSymbol}`}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-white mb-1 font-medium">Recipient Address</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                setError(null);
              }}
              className="w-full bg-black/20 rounded-lg px-3 py-2 text-white placeholder-white/50 border border-white/10 focus:border-white/20 focus:outline-none"
              placeholder="0x..."
            />
          </div>
          <div>
            <label className="block text-sm text-white mb-1 font-medium">Amount</label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                min="0"
                step="any"
                className="w-full bg-black/20 rounded-lg px-3 py-2 text-white placeholder-white/50 border border-white/10 focus:border-white/20 focus:outline-none"
                placeholder="0.0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50">
                {tokenSymbol}
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleSend}
              disabled={sending || !recipient || !amount}
              className="bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
            <button
              onClick={() => {
                setShowSendModal(false);
                setError(null);
                setRecipient('');
                setAmount('');
              }}
              className="bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-lg text-white font-medium transition-all duration-200"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Receive Modal */}
      <Modal
        isOpen={showReceiveModal}
        onClose={() => setShowReceiveModal(false)}
        title={`Receive ${tokenSymbol}`}
      >
        <div className="space-y-4">
          <div className="bg-black/20 rounded-lg p-4">
            <QRCode value={tokenAddress} />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-white/70">Token Address</p>
            <div className="flex items-center space-x-2 bg-black/20 rounded-lg p-3">
              <code className="text-white flex-1 font-mono text-sm break-all">
                {tokenAddress}
              </code>
              <button
                onClick={() => navigator.clipboard.writeText(tokenAddress)}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                title="Copy address"
              >
                <Copy className="w-4 h-4 text-white" />
              </button>
              <a
                href={`https://etherscan.io/${isNative ? 'address' : 'token'}/${tokenAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                title="View on Etherscan"
              >
                <ExternalLink className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}