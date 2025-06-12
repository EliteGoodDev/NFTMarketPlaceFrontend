import { useState, useEffect, useCallback } from 'react';
import { Alchemy } from 'alchemy-sdk';
import { CONFIG } from '../config';
import axios from 'axios';
import { Web3Context } from './context';

import '@rainbow-me/rainbowkit/styles.css';
import {
  getDefaultConfig,
  RainbowKitProvider,
} from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import {
  mainnet
} from 'wagmi/chains';
import {
  QueryClientProvider,
  QueryClient,
} from "@tanstack/react-query";
import { useAccount, useReadContract } from 'wagmi';

const config = getDefaultConfig({
  appName: 'NFT marketplace',
  projectId: import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID,
  chains: [mainnet],
  autoConnect: true,
});

const queryClient = new QueryClient();

const Web3ProviderContent = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [account, setAccount] = useState('');
  const [alchemy, setAlchemy] = useState(null);
  const [nfts, setNfts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalSupply, setTotalSupply] = useState(0);
  const [allTraits, setAllTraits] = useState({});

  useEffect(() => {
    if (isConnected) {
      setAccount(address);
    }
  }, [address, isConnected]);

  useEffect(() => {
    setAlchemy(new Alchemy(CONFIG.ALCHEMY_CONFIG));
  }, []);

  const fetchCollectionData = useCallback(async () => {
    if (!alchemy) return;

    try {
      setIsLoading(true);
      setError(null);

      let allNfts = [];
      let pageKey = null;
      
      do {
        const response = await alchemy.nft.getNftsForContract(CONFIG.COLLECTION_ADDRESS, {
          withMetadata: false,
          pageKey: pageKey,
          limit: 100 // Alchemy's maximum per request
        });
        
        allNfts = [...allNfts, ...response.nfts];
        pageKey = response.pageKey;
      } while (pageKey);

      const listedNfts = (await axios.get(`${CONFIG.API_URL}/listnft`)).data;

      const transformedNFTs = allNfts.map((nft) => {
        return {
          id: nft.tokenId,
          name: nft.name,
          image: nft.image.originalUrl,
          price: 0,
          traits: nft.raw?.metadata?.attributes?.reduce((acc, attr) => ({
            ...acc,
            [attr.trait_type.toLowerCase()]: attr.value
          }), {}) || {},
          contract: {
            address: nft.contract.address,
            name: nft.contract.name,
            symbol: nft.contract.symbol,
            totalSupply: nft.contract.totalSupply
          }
        };
      });
      listedNfts.forEach(nft => {
        const nftIndex = transformedNFTs.findIndex(t => t.id == nft.nft_id);
        if (nftIndex !== -1) {
          transformedNFTs[nftIndex].price = parseFloat(nft.nft_price);
        }
      });

      const traitsMap = {};
      const traitCounts = {}; // New object to store counts

      transformedNFTs.forEach(nft => {
        Object.entries(nft.traits).forEach(([traitType, value]) => {
          if (!traitsMap[traitType]) {
            traitsMap[traitType] = new Set();
            traitCounts[traitType] = {}; // Initialize counts for this trait type
          }
          traitsMap[traitType].add(value);
          
          // Count occurrences of each trait value
          if (!traitCounts[traitType][value]) {
            traitCounts[traitType][value] = 0;
          }
          traitCounts[traitType][value]++;
        });
      });

      // Convert sets to arrays and include counts
      const allTraitsObj = {};
      Object.entries(traitsMap).forEach(([trait, values]) => {
        allTraitsObj[trait] = Array.from(values).map(value => ({
          value,
          count: traitCounts[trait][value]
        }));
      });
      setAllTraits(allTraitsObj);

      setNfts(transformedNFTs);
      setTotalSupply(transformedNFTs.length);
      
    } catch (error) {
      console.error('Error fetching collection data:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [alchemy, setNfts, setTotalSupply, setAllTraits, setIsLoading, setError]);

  // Fetch collection data on mount
  useEffect(() => {
    fetchCollectionData();
  }, [alchemy, fetchCollectionData]);

  const { data: marketplaceFee_origin, error: marketplaceFeeError } = useReadContract({
    address: CONFIG.MARKETPLACE_CONTRACT_ADDRESS,
    abi: [{
      name: 'platformFee',
      type: 'function',
      stateMutability: 'view',
      inputs: [],
      outputs: [{ type: 'uint256' }]
    }],
    functionName: 'platformFee',
  });

  const { data: creatorRoyalty_origin, error: creatorRoyaltyError } = useReadContract({
    address: CONFIG.COLLECTION_ADDRESS,
    abi: [{
      name: 'royaltyPercentage',
      type: 'function',
      stateMutability: 'view',
      inputs: [],
      outputs: [{ type: 'uint256' }]
    }],
    functionName: 'royaltyPercentage',
  });

  // Add this to debug
  useEffect(() => {
    if (marketplaceFeeError) {
      console.error('Marketplace fee error:', marketplaceFeeError);
    }
    if (creatorRoyaltyError) {
      console.error('Creator royalty error:', creatorRoyaltyError);
    }
  }, [marketplaceFeeError, creatorRoyaltyError]);

  const value = {
    account,
    isLoading,
    error,
    nfts,
    setNfts,
    totalSupply,
    allTraits,
    fetchCollectionData,
    marketplaceFee_origin: marketplaceFee_origin ? Number(marketplaceFee_origin) : 0,
    creatorRoyalty_origin: creatorRoyalty_origin ? Number(creatorRoyalty_origin) : 0,
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
}; 

export const Web3Provider = ({ children }) => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider 
          modalSize="compact" 
          showRecentTransactions={false}
          initialChain={mainnet}
          connectMode="manual"
        >
          <Web3ProviderContent>
            {children}
          </Web3ProviderContent>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};