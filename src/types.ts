export interface Transaction {
  id: string;
  type: 'send' | 'receive';
  amount: number;
  currency: string;
  timestamp: Date;
  status: 'pending' | 'completed' | 'failed';
  address: string;
}

export interface Asset {
  symbol: string;
  name: string;
  balance: number;
  price: number;
  change24h: number;
  value: number;
}

export interface NFT {
  id: string;
  name: string;
  collection: string;
  image: string;
  lastPrice?: number;
  tokenId: string;
  contractAddress: string;
}

export interface ActivityItem {
  id: string;
  type: 'transfer' | 'mint' | 'sale' | 'listing' | 'offer' | 'approval';
  title: string;
  description: string;
  timestamp: Date;
  status: 'completed' | 'pending' | 'failed';
  hash?: string;
  value?: number;
}