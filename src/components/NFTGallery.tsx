import React, { useEffect, useState } from 'react';
import { ExternalLink, Info, Loader2 } from 'lucide-react';
import type { NFT } from '../types';
import { getWalletNFTs } from '../utils/web3';
import { ethers } from 'ethers';

interface NFTGalleryProps {
  viewMode: string;
  account: string;
}

export function NFTGallery({ viewMode, account }: NFTGalleryProps) {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchNFTs() {
      if (!account || !window.ethereum) return;
      
      try {
        setLoading(true);
        setError(null);
        const provider = new ethers.BrowserProvider(window.ethereum);
        const walletNFTs = await getWalletNFTs(account, provider);
        setNfts(walletNFTs);
      } catch (err) {
        console.error('Error fetching NFTs:', err);
        setError('Failed to load NFTs');
      } finally {
        setLoading(false);
      }
    }

    fetchNFTs();
  }, [account]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Mirrored NFTs</h2>
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Mirrored NFTs</h2>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (nfts.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Mirrored NFTs</h2>
        <div className="bg-white/5 rounded-xl p-6 text-center">
          <p className="text-white/70">No NFTs found in this wallet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Mirrored NFTs</h2>
        <button className="text-sm text-white/70 hover:text-white flex items-center space-x-1">
          <Info className="w-4 h-4" />
          <span>What are mirrored NFTs?</span>
        </button>
      </div>

      <div className={`grid gap-4 ${
        viewMode === 'compact' 
          ? 'grid-cols-2 sm:grid-cols-3' 
          : viewMode === 'list'
          ? 'grid-cols-1'
          : 'grid-cols-1 sm:grid-cols-2'
      }`}>
        {nfts.map((nft) => (
          <div key={nft.id} className="group relative bg-white/5 hover:bg-white/10 rounded-xl overflow-hidden transition-all duration-200 border border-white/10 hover:border-white/20">
            <div className="aspect-square">
              {nft.image ? (
                <img 
                  src={nft.image} 
                  alt={nft.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white/5">
                  <p className="text-white/50">No Image</p>
                </div>
              )}
            </div>
            
            <div className="p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-white truncate">{nft.name}</h3>
                  <p className="text-sm text-white/70">{nft.collection}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <p className="text-xs text-white/70 truncate">
                  ID: {nft.tokenId}
                </p>
                <a
                  href={`https://opensea.io/assets/${nft.contractAddress}/${nft.tokenId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-white/70" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}