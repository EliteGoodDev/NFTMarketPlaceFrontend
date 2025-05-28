import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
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
  sepolia,
  mainnet
} from 'wagmi/chains';
import {
  QueryClientProvider,
  QueryClient,
} from "@tanstack/react-query";

import { useAccount } from 'wagmi';

const config = getDefaultConfig({
  appName: 'NFT marketplace',
  projectId: import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID,
  chains: [mainnet, sepolia],
});

const queryClient = new QueryClient();

const Web3ProviderContent = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [account, setAccount] = useState('');
  const [provider, setProvider] = useState(null);
  const [alchemy, setAlchemy] = useState(null);
  const [nfts, setNfts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalSupply, setTotalSupply] = useState(0);
  const [allTraits, setAllTraits] = useState({});
  const [marketplaceFee_origin, setMarketplaceFee_origin] = useState(0);
  const [creatorRoyalty_origin, setCreatorRoyalty_origin] = useState(0);

  useEffect(() => {
    if (isConnected) {
      setAccount(address);
    }
  }, [address, isConnected]);

  // Initialize providers
  useEffect(() => {
    if (window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(provider);
      setAlchemy(new Alchemy(CONFIG.ALCHEMY_CONFIG));

      // Listen for account changes
      window.ethereum.on('accountsChanged', (accounts) => {
        setAccount(accounts[0] || '');
      });

      // Listen for chain changes
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }
  }, []);

  const fetchMarketplaceFee = useCallback(async () => {
    if (!provider) return;
    const MARKETPLACE_FEE_ABI = ["function platformFee() view returns (uint256)"];
    const contract = new ethers.Contract(CONFIG.MARKETPLACE_CONTRACT_ADDRESS, MARKETPLACE_FEE_ABI, provider);
    const fee = await contract.platformFee();
    setMarketplaceFee_origin(parseInt(fee));
  }, [provider]);

  const fetchCreatorRoyalty = useCallback(async () => {
    if (!provider) return;
    const ROYALTY_PERCENTAGE_ABI = ["function royaltyPercentage() view returns (uint256)"];
    const contract = new ethers.Contract(CONFIG.COLLECTION_ADDRESS, ROYALTY_PERCENTAGE_ABI, provider);
    const royalty = await contract.royaltyPercentage();
    setCreatorRoyalty_origin(parseInt(royalty));
  }, [provider]);

  const fetchCollectionData = useCallback(async () => {
    if (!alchemy) return;

    try {
      setIsLoading(true);
      setError(null);

      const nfts = await alchemy.nft.getNftsForContract(CONFIG.COLLECTION_ADDRESS, {
        withMetadata: false,
        limit: 10000 // Adjust this based on your collection size
      });

      const listedNfts = (await axios.get(`${CONFIG.API_URL}/listnft`)).data;

      const transformedNFTs = nfts.nfts.map((nft) => {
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
      transformedNFTs.forEach(nft => {
        Object.entries(nft.traits).forEach(([traitType, value]) => {
          if (!traitsMap[traitType]) traitsMap[traitType] = new Set();
          traitsMap[traitType].add(value);
        });
      });
      // Convert sets to arrays
      const allTraitsObj = {};
      Object.entries(traitsMap).forEach(([trait, values]) => {
        allTraitsObj[trait] = Array.from(values);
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

  useEffect(() => {
    fetchMarketplaceFee();
    fetchCreatorRoyalty();
  }, [fetchMarketplaceFee, fetchCreatorRoyalty]);

  const value = {
    account,
    provider,
    isLoading,
    error,
    nfts,
    setNfts,
    totalSupply,
    allTraits,
    fetchCollectionData,
    marketplaceFee_origin,
    creatorRoyalty_origin,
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
        <RainbowKitProvider>
          <Web3ProviderContent>
            {children}
          </Web3ProviderContent>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};