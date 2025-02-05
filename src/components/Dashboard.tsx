import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Send, Download, Repeat, Clock, AlertCircle } from 'lucide-react';
import { Asset, Transaction } from '../types';

const mockAssets: Asset[] = [
  { symbol: 'ETH', name: 'Ethereum', balance: 1.5, price: 3500, change24h: 2.5, value: 5250 },
  { symbol: 'USDC', name: 'USD Coin', balance: 2500, price: 1, change24h: 0, value: 2500 },
  { symbol: 'LINK', name: 'Chainlink', balance: 100, price: 15, change24h: -1.2, value: 1500 },
];

const mockTransactions: Transaction[] = [
  { id: '1', type: 'receive', amount: 0.5, currency: 'ETH', timestamp: new Date(), status: 'completed', address: '0x1234...5678' },
  { id: '2', type: 'send', amount: 100, currency: 'USDC', timestamp: new Date(), status: 'pending', address: '0x8765...4321' },
];

export function Dashboard() {
  const [activeTab, setActiveTab] = useState('assets');
  const totalValue = mockAssets.reduce((acc, asset) => acc + asset.value, 0);
  const [gasPrice, setGasPrice] = useState({ low: 25, medium: 35, high: 50 });

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Portfolio Value */}
      <div className="bg-[#141618] rounded-xl shadow-lg p-6 border border-gray-800">
        <h2 className="text-gray-400 font-medium mb-2">Portfolio Value</h2>
        <div className="flex items-baseline space-x-3">
          <span className="text-4xl font-bold text-white">${totalValue.toLocaleString()}</span>
          <span className="text-green-500 flex items-center">
            <TrendingUp className="h-4 w-4 mr-1" />
            +3.2%
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-4">
        <button className="flex flex-col items-center justify-center bg-[#141618] hover:bg-[#1a1c1f] p-4 rounded-xl border border-gray-800 transition-colors">
          <div className="bg-blue-500 p-2 rounded-lg mb-2">
            <Send className="h-6 w-6 text-white" />
          </div>
          <span className="text-white">Send</span>
        </button>
        <button className="flex flex-col items-center justify-center bg-[#141618] hover:bg-[#1a1c1f] p-4 rounded-xl border border-gray-800 transition-colors">
          <div className="bg-green-500 p-2 rounded-lg mb-2">
            <Download className="h-6 w-6 text-white" />
          </div>
          <span className="text-white">Receive</span>
        </button>
        <button className="flex flex-col items-center justify-center bg-[#141618] hover:bg-[#1a1c1f] p-4 rounded-xl border border-gray-800 transition-colors">
          <div className="bg-purple-500 p-2 rounded-lg mb-2">
            <Repeat className="h-6 w-6 text-white" />
          </div>
          <span className="text-white">Swap</span>
        </button>
      </div>

      {/* Gas Fees */}
      <div className="bg-[#141618] rounded-xl shadow-lg p-6 border border-gray-800">
        <h2 className="text-gray-400 font-medium mb-4">Network Fees</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg hover:bg-[#1a1c1f] cursor-pointer">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-white">Low</p>
                <p className="text-sm text-gray-400">~5 min</p>
              </div>
            </div>
            <p className="text-white">{gasPrice.low} GWEI</p>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#1a1c1f] border-2 border-blue-500">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-white">Medium</p>
                <p className="text-sm text-gray-400">~3 min</p>
              </div>
            </div>
            <p className="text-white">{gasPrice.medium} GWEI</p>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg hover:bg-[#1a1c1f] cursor-pointer">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <div>
                <p className="text-white">High</p>
                <p className="text-sm text-gray-400">~1 min</p>
              </div>
            </div>
            <p className="text-white">{gasPrice.high} GWEI</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-800">
        <div className="flex space-x-6">
          <button
            onClick={() => setActiveTab('assets')}
            className={`pb-4 text-sm font-medium transition-colors ${
              activeTab === 'assets'
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Assets
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={`pb-4 text-sm font-medium transition-colors ${
              activeTab === 'activity'
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Activity
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'assets' ? (
        <div className="space-y-4">
          {mockAssets.map((asset) => (
            <div key={asset.symbol} className="bg-[#141618] rounded-xl p-4 border border-gray-800 hover:bg-[#1a1c1f] transition-colors cursor-pointer">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                    {asset.symbol.slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{asset.name}</h3>
                    <p className="text-sm text-gray-400">{asset.balance} {asset.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-medium">${asset.value.toLocaleString()}</p>
                  <span className={`text-sm flex items-center justify-end ${
                    asset.change24h >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {asset.change24h >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    {Math.abs(asset.change24h)}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {mockTransactions.map((tx) => (
            <div key={tx.id} className="bg-[#141618] rounded-xl p-4 border border-gray-800 hover:bg-[#1a1c1f] transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    tx.status === 'pending' ? 'bg-yellow-500/20' : 
                    tx.type === 'receive' ? 'bg-green-500/20' : 'bg-blue-500/20'
                  }`}>
                    {tx.status === 'pending' ? (
                      <Clock className={`h-5 w-5 ${
                        tx.status === 'pending' ? 'text-yellow-500' :
                        tx.type === 'receive' ? 'text-green-500' : 'text-blue-500'
                      }`} />
                    ) : tx.type === 'receive' ? (
                      <Download className="h-5 w-5 text-green-500" />
                    ) : (
                      <Send className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="text-white font-medium">
                        {tx.type === 'receive' ? 'Received' : 'Sent'} {tx.amount} {tx.currency}
                      </p>
                      {tx.status === 'pending' && (
                        <span className="text-yellow-500 text-sm flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          Pending
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">To: {tx.address}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400">
                  {tx.timestamp.toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}