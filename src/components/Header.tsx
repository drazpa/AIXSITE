import React from 'react';
import { Wallet, List, Columns, Plus, Download, Shield } from 'lucide-react';

const viewModes = [
  { id: 'list', icon: List, label: 'List View' },
  { id: 'columns', icon: Columns, label: 'Column View' }
];

interface HeaderProps {
  viewMode: string;
  onViewModeChange: (mode: string) => void;
  onNewWallet: () => void;
  onImportWallet: () => void;
  onOpenVault: () => void;
}

export function Header({ 
  viewMode, 
  onViewModeChange,
  onNewWallet,
  onImportWallet,
  onOpenVault
}: HeaderProps) {
  return (
    <div className="w-full bg-gradient-to-r from-zinc-900/90 via-neutral-900/90 to-zinc-800/90 backdrop-blur-lg border-b border-zinc-800/50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Wallet className="w-8 h-8 text-gray-200" />
            <span className="text-xl sm:text-2xl font-bold text-white">
              MagicMint <span className="text-gray-400">Wallet</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={onNewWallet}
                className="glass-button px-3 sm:px-4 py-2 rounded-lg flex items-center space-x-2 text-gray-200 hover:bg-white/10 transition-all text-sm sm:text-base"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">New Wallet</span>
              </button>
              <button
                onClick={onImportWallet}
                className="glass-button px-3 sm:px-4 py-2 rounded-lg flex items-center space-x-2 text-gray-200 hover:bg-white/10 transition-all text-sm sm:text-base"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Import</span>
              </button>
              <button
                onClick={onOpenVault}
                className="glass-button px-3 sm:px-4 py-2 rounded-lg flex items-center space-x-2 text-gray-200 hover:bg-white/10 transition-all text-sm sm:text-base group relative"
              >
                <Shield className="w-4 h-4 group-hover:text-blue-400 transition-colors" />
                <span className="hidden sm:inline group-hover:text-blue-400 transition-colors">Vault</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"></div>
              </button>
            </div>
            
            <div className="flex items-center space-x-1 bg-black/20 rounded-lg p-1">
              {viewModes.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => onViewModeChange(id)}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    viewMode === id
                      ? 'bg-white/10 text-gray-200'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                  }`}
                  title={label}
                >
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}