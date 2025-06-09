import { useState,useEffect } from 'react';
import { useWeb3 } from '../context/useWeb3';
import FilterSidebar from './FilterSidebar';
import NFTGrid from './NFTGrid';

const Dashboard = () => {
  const { isLoading, error, totalSupply, allTraits } = useWeb3();
  const { nfts } = useWeb3();
  const [filteredNfts, setFilteredNfts] = useState(nfts);
  const [activeFilters, setActiveFilters] = useState({
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest',
    filterBy: 'all',
    traits: {}
  });
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const sortedNfts = (activeFilters.sortBy === 'newest') ? nfts.sort((a, b) => a.id - b.id) : (activeFilters.sortBy === 'oldest') ? nfts.sort((a, b) => b.id - a.id) : (activeFilters.sortBy === 'price-low') ? nfts.sort((a, b) => a.price - b.price) : nfts.sort((a, b) => b.price - a.price);

    const listFilteredNfts = sortedNfts.filter(nft => {
      if(activeFilters.filterBy === 'listed') {
        return nft.price > 0;
      }
      return true;
    });

    const priceFilteredNfts = listFilteredNfts.filter(nft => {
      const price = parseFloat(nft.price);
      const minPrice = activeFilters.minPrice ? parseFloat(activeFilters.minPrice) : 0;
      const maxPrice = activeFilters.maxPrice ? parseFloat(activeFilters.maxPrice) : Infinity;
      
      return price >= minPrice && price <= maxPrice;
    });

    const traitFilteredNfts = priceFilteredNfts.filter(nft => {
      return Object.keys(activeFilters.traits).every(trait => {
        const selectedValues = activeFilters.traits[trait];
        if (selectedValues.length === 0) {
          return true; // No filters selected for this trait
        }
        return selectedValues.includes(nft.traits[trait]);
      });
    });

    setFilteredNfts(traitFilteredNfts);
  }, [nfts, activeFilters]);

  const handleFilterChange = (newFilters) => {
    setActiveFilters(newFilters);
  };

  return (
    <div className="flex h-screen">
      <FilterSidebar onFilterChange={handleFilterChange} traits={allTraits} />
      <div className="flex-1 h-full overflow-y-auto px-8 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Explore Collection</h2>
              <p className="text-gray-400">Total NFTs: {totalSupply}</p>
              <p className="text-gray-400">Filtered NFTs: {filteredNfts.length}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-white/10 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'grid' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('compact')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'compact' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('mosaic')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'mosaic' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-lg transition-colors cursor-pointer ${
                    viewMode === 'table' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
              {isLoading && (
                <div className="flex items-center text-white">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Loading...
                </div>
              )}
            </div>
          </div>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-4">
              <p className="text-red-400">{error}</p>
            </div>
          )}
        </div>
        <NFTGrid filteredNfts={filteredNfts} viewMode={viewMode} />
      </div>
    </div>
  );
};

export default Dashboard;