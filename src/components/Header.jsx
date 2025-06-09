import { useNavigate } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useWeb3 } from '../context/useWeb3';

const Header = () => {
  const navigate = useNavigate();
  const { nfts } = useWeb3();

  // Calculate floor price
  const floorPrice = nfts
    .filter(nft => nft.price > 0) // Only consider listed NFTs
    .reduce((min, nft) => {
      const price = parseFloat(nft.price);
      return price < min ? price : min;
    }, Infinity);

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500 cursor-pointer" 
            onClick={() => navigate('/')}>
              NFT Marketplace
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <ConnectButton />
          </div>
        </div>
        {/* Floor Price Display */}
        <div className="mt-2 flex items-center justify-end">
          <div className="flex items-center space-x-2">
            <span className="text-gray-300">Floor Price:</span>
            <span className="text-xl font-bold bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
              {floorPrice === Infinity ? 'No Listings' : `${floorPrice} ETH`}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 