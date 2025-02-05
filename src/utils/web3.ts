import { ethers } from 'ethers';

const TOKEN_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function transfer(address to, uint256 amount) returns (bool)',
];

const ERC721_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256)',
  'function tokenURI(uint256 tokenId) view returns (string)',
  'function name() view returns (string)',
  'function symbol() view returns (string)'
];

export const TOKENS = {
  MINT: {
    address: '0xAbfDC2A4adC15EB8Ee414BB3Cbb512A3ee11811E',
    symbol: 'MINT'
  },
  MAGIC: {
    address: '0x457535b9A90ED7cbE26b6CeB88b192Ee64bc928c',
    symbol: 'MAGIC'
  },
  USDM: {
    address: '0x42574b6f4741B932dACEf037827d0BFE92dbEeb0',
    symbol: 'USDM'
  },
  SHAMAN: {
    address: '0x8d7037aaDafDb18e09a2eAa5E4a1074FF9B2954a',
    symbol: 'SHAMAN'
  },
  MAGICIAN: {
    address: '0x1b812DD91f966154E351D1080b34D267435dEBe5',
    symbol: 'MAGICIAN'
  },
  WIZARD: {
    address: '0x5Ad02a0eD7bB2E0A428D17aC67382D4cb98adE97',
    symbol: 'WIZARD'
  }
};

export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error('MetaMask is not installed');
  }

  await window.ethereum.request({ method: 'eth_requestAccounts' });
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return { provider, signer };
}

export async function getTokenBalance(tokenAddress: string, userAddress: string, provider: ethers.Provider) {
  try {
    const contract = new ethers.Contract(tokenAddress, TOKEN_ABI, provider);
    const [balance, decimals] = await Promise.all([
      contract.balanceOf(userAddress),
      contract.decimals()
    ]);
    return ethers.formatUnits(balance, decimals);
  } catch (error) {
    console.error(`Error fetching token balance for ${tokenAddress}:`, error);
    return '0';
  }
}

export async function getNativeBalance(address: string, provider: ethers.Provider) {
  try {
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error('Error fetching native balance:', error);
    return '0';
  }
}

export async function sendToken(tokenAddress: string, to: string, amount: string, isNative = false) {
  const { signer } = await connectWallet();

  if (isNative) {
    const tx = await signer.sendTransaction({
      to,
      value: ethers.parseEther(amount)
    });
    await tx.wait();
    return tx;
  }

  const contract = new ethers.Contract(tokenAddress, TOKEN_ABI, signer);
  const decimals = await contract.decimals();
  const tx = await contract.transfer(to, ethers.parseUnits(amount, decimals));
  await tx.wait();
  return tx;
}

export async function getWalletNFTs(address: string, provider: ethers.Provider) {
  // Common NFT contract addresses
  const NFT_CONTRACTS = [
    '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D', // BAYC
    '0x60E4d786628Fea6478F785A6d7e704777c86a7c6', // MAYC
    '0x23581767a106ae21c074b2276D25e5C3e136a68b', // Moonbirds
  ];

  const nfts = [];

  for (const contractAddress of NFT_CONTRACTS) {
    try {
      const contract = new ethers.Contract(contractAddress, ERC721_ABI, provider);
      
      // Try to get the contract name first
      let name;
      try {
        name = await contract.name();
      } catch (error) {
        console.warn(`Could not get name for contract ${contractAddress}`, error);
        name = 'Unknown Collection';
      }

      // Get balance with error handling
      let balance;
      try {
        balance = await contract.balanceOf(address);
        balance = Number(balance);
      } catch (error) {
        console.warn(`Could not get balance for contract ${contractAddress}`, error);
        continue;
      }

      if (balance > 0) {
        for (let i = 0; i < balance; i++) {
          try {
            const tokenId = await contract.tokenOfOwnerByIndex(address, i);
            let tokenURI;
            try {
              tokenURI = await contract.tokenURI(tokenId);
            } catch (error) {
              console.warn(`Could not get tokenURI for token ${tokenId}`, error);
              continue;
            }

            // Default NFT data
            const nft = {
              id: `${contractAddress}-${tokenId}`,
              name: `${name} #${tokenId}`,
              collection: name,
              image: '',
              tokenId: tokenId.toString(),
              contractAddress
            };

            // Try to fetch metadata if available
            if (tokenURI && (tokenURI.startsWith('http') || tokenURI.startsWith('ipfs'))) {
              try {
                const url = tokenURI.replace('ipfs://', 'https://ipfs.io/ipfs/');
                const response = await fetch(url);
                const metadata = await response.json();
                
                if (metadata) {
                  nft.name = metadata.name || nft.name;
                  nft.image = metadata.image?.replace('ipfs://', 'https://ipfs.io/ipfs/') || '';
                }
              } catch (error) {
                console.warn(`Could not fetch metadata for token ${tokenId}`, error);
              }
            }

            nfts.push(nft);
          } catch (error) {
            console.warn(`Error processing NFT ${i} from ${contractAddress}:`, error);
            continue;
          }
        }
      }
    } catch (error) {
      console.warn(`Error processing contract ${contractAddress}:`, error);
      continue;
    }
  }

  return nfts;
}

export async function getWalletActivity(address: string, provider: ethers.Provider) {
  const activity = [];
  
  try {
    // Get the last 10 transactions to reduce load and errors
    const history = await provider.getHistory(address, -10);
    
    for (const tx of history) {
      try {
        let type = 'transfer';
        let title = 'Transfer';
        let description = '';
        
        if (tx.data !== '0x') {
          // Contract interaction
          if (tx.data.includes('0xa9059cbb')) {
            type = 'transfer';
            title = 'Token Transfer';
          } else if (tx.data.includes('0x23b872dd')) {
            type = 'transfer';
            title = 'NFT Transfer';
          } else if (tx.data.includes('0x095ea7b3')) {
            type = 'approval';
            title = 'Token Approval';
          }
        }
        
        description = tx.to ? 
          `${tx.from.slice(0, 6)}...${tx.from.slice(-4)} → ${tx.to.slice(0, 6)}...${tx.to.slice(-4)}` :
          `${tx.from.slice(0, 6)}...${tx.from.slice(-4)} → Contract Creation`;
        
        activity.push({
          id: tx.hash,
          type,
          title,
          description,
          timestamp: new Date(),
          status: tx.confirmations > 0 ? 'completed' : 'pending',
          hash: tx.hash,
          value: tx.value ? Number(ethers.formatEther(tx.value)) : undefined
        });
      } catch (error) {
        console.warn('Error processing transaction:', error);
        continue;
      }
    }
  } catch (error) {
    console.error('Error fetching wallet activity:', error);
  }
  
  return activity;
}