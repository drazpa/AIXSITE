import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Copy, ExternalLink } from 'lucide-react';
import { TokenActions } from './TokenActions';

interface PortfolioOverviewProps {
  account: string;
  totalValue: number;
  nativeBalance: string;
  chainId: string;
}

export function PortfolioOverview({ account, totalValue, nativeBalance, chainId }: PortfolioOverviewProps) {
  const isPositive = true;
  const changePercent = 2.5;
  const [showCopied, setShowCopied] = useState(false);

  const handleCopyAddress = async () => {
    await navigator.clipboard.writeText(account);
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  const getExplorerUrl = () => {
    return chainId === '137' 
      ? `https://polygonscan.com/address/${account}`
      : `https://etherscan.io/address/${account}`;
  };

  return (
    <div className="glass-effect rounded-xl p-6">
      <div className="space-y-4">
        {/* Balances Row */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white/70 text-sm mb-1">Native Balance</p>
            <p className="text-2xl font-bold text-white">
              {Number(nativeBalance).toFixed(4)} {chainId === '137' ? 'MATIC' : 'ETH'}
            </p>
          </div>
          
          <div className="text-right">
            <p className="text-white/70 text-sm mb-1">Portfolio Value</p>
            <div className="flex items-baseline gap-2 justify-end">
              <h1 className="text-2xl font-bold text-white">
                ${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </h1>
              <span className={`flex items-center text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                {changePercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Network and Address */}
        <div>
          <p className="text-white/70 text-sm mb-2">Network</p>
          <p className="text-white font-medium">
            {chainId === '137' ? 'Polygon' : chainId === '1' ? 'Ethereum' : 'Unknown Network'}
          </p>
          
          <div className="mt-2 space-y-1">
            <p className="text-white/70 text-xs">Wallet Address</p>
            <div className="flex items-center space-x-2 bg-white/5 rounded-lg p-2">
              <code className="text-white/90 flex-1 font-mono text-xs truncate">
                {account}
              </code>
              <div className="relative flex-shrink-0">
                <button
                  onClick={handleCopyAddress}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  title="Copy address"
                >
                  <Copy className="w-3.5 h-3.5 text-white/70" />
                </button>
                {showCopied && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-white/10 rounded text-xs text-white whitespace-nowrap">
                    Copied!
                  </div>
                )}
              </div>
              <a
                href={getExplorerUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
                title="View on Explorer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-white/70" />
              </a>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4">
            <TokenActions
              tokenAddress={account}
              tokenSymbol={chainId === '137' ? 'MATIC' : 'ETH'}
              isNative={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
}