import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Sparkles, Tag, Clock, AlertCircle, Loader2 } from 'lucide-react';
import type { ActivityItem } from '../types';
import { getWalletActivity } from '../utils/web3';
import { ethers } from 'ethers';

const getActivityIcon = (type: ActivityItem['type']) => {
  switch (type) {
    case 'transfer':
      return ArrowUpRight;
    case 'mint':
      return Sparkles;
    case 'sale':
      return Tag;
    case 'listing':
      return Tag;
    case 'offer':
      return ArrowDownRight;
    case 'approval':
      return Clock;
    default:
      return AlertCircle;
  }
};

interface ActivityHistoryProps {
  viewMode: string;
  account: string;
}

export function ActivityHistory({ viewMode, account }: ActivityHistoryProps) {
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchActivity() {
      if (!account || !window.ethereum) return;
      
      try {
        setLoading(true);
        setError(null);
        const provider = new ethers.BrowserProvider(window.ethereum);
        const walletActivity = await getWalletActivity(account, provider);
        setActivity(walletActivity);
      } catch (err) {
        console.error('Error fetching activity:', err);
        setError('Failed to load activity history');
      } finally {
        setLoading(false);
      }
    }

    fetchActivity();
  }, [account]);

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Activity History</h2>
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Activity History</h2>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (activity.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Activity History</h2>
        <div className="bg-white/5 rounded-xl p-6 text-center">
          <p className="text-white/70">No activity found for this wallet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-white">Activity History</h2>
      
      <div className={`space-y-3 ${viewMode === 'compact' ? 'columns-2' : ''}`}>
        {activity.map((item) => {
          const Icon = getActivityIcon(item.type);
          
          return (
            <div 
              key={item.id}
              className="break-inside-avoid bg-white/5 hover:bg-white/10 rounded-xl p-4 space-y-3 transition-all duration-200 border border-white/10 hover:border-white/20"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    item.status === 'pending' ? 'bg-yellow-500/20' :
                    item.status === 'completed' ? 'bg-green-500/20' :
                    'bg-red-500/20'
                  }`}>
                    <Icon className={`w-4 h-4 ${
                      item.status === 'pending' ? 'text-yellow-500' :
                      item.status === 'completed' ? 'text-green-500' :
                      'text-red-500'
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-medium text-white">{item.title}</h3>
                    <p className="text-sm text-white/70">{item.description}</p>
                  </div>
                </div>
                <span className="text-xs text-white/50">
                  {item.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </span>
              </div>

              {item.hash && (
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <p className="text-xs text-white/50 font-mono">
                    Tx: {item.hash}
                  </p>
                  <a
                    href={`https://etherscan.io/tx/${item.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4 text-white/50" />
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}