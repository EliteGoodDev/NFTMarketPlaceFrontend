import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../context/useWeb3';

const NFTGrid = ({ filteredNfts, viewMode }) => {
  const navigate = useNavigate();
  const { account } = useWeb3();

  const handleNFTClick = async (nft) => {
    if (!account) {
      return;
    }
    navigate(`/nft/${nft.id}`);
  };

  const renderNFT = (nft) => {
    switch (viewMode) {
      case 'grid':
        return (
          <div 
            key={nft.id} 
            onClick={() => handleNFTClick(nft)}
            className="group bg-white/10 backdrop-blur-lg rounded-2xl overflow-hidden border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="relative pb-[100%] overflow-hidden">
              <img
                src={nft.image}
                alt={nft.name}
                className="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2 text-gray-200 group-hover:text-white transition-colors">
                {nft.name}
              </h3>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-400">Current Price</p>
                  <p className="text-lg font-bold bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
                    {nft.price == 0 ? "Not Listed" : nft.price + " ETH"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'compact':
        return (
          <div 
            key={nft.id} 
            onClick={() => handleNFTClick(nft)}
            className="group bg-white/10 backdrop-blur-lg rounded-xl overflow-hidden border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="flex">
              <div className="w-24 h-24 relative">
                <img
                  src={nft.image}
                  alt={nft.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 p-4">
                <h3 className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors">
                  {nft.name}
                </h3>
                <p className="text-sm font-bold bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
                  {nft.price == 0 ? "Not Listed" : nft.price + " ETH"}
                </p>
              </div>
            </div>
          </div>
        );

      case 'mosaic':
        return (
          <div 
            key={nft.id} 
            onClick={() => handleNFTClick(nft)}
            className="group bg-white/10 backdrop-blur-lg rounded-xl overflow-hidden border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="relative">
              <img
                src={nft.image}
                alt={nft.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <h3 className="text-sm font-bold text-white">{nft.name}</h3>
                <p className="text-sm font-bold text-white">
                  {nft.price == 0 ? "Not Listed" : nft.price + " ETH"}
                </p>
              </div>
            </div>
          </div>
        );

      case 'table':
        return (
          <div 
            key={nft.id} 
            onClick={() => handleNFTClick(nft)}
            className="group bg-white/10 backdrop-blur-lg rounded-xl overflow-hidden border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="flex items-center p-4">
              <div className="w-16 h-16 relative mr-4">
                <img
                  src={nft.image}
                  alt={nft.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors">
                  {nft.name}
                </h3>
                <p className="text-sm text-gray-400">ID: {nft.id}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
                  {nft.price == 0 ? "Not Listed" : nft.price + " ETH"}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`
      ${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6' : ''}
      ${viewMode === 'compact' ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4' : ''}
      ${viewMode === 'mosaic' ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2' : ''}
      ${viewMode === 'table' ? 'space-y-2' : ''}
    `}>
      {filteredNfts.map(renderNFT)}
    </div>
  );
};

export default NFTGrid; 