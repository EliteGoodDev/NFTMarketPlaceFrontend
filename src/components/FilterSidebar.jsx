import { useState, useEffect } from 'react';

const FilterSidebar = ({ onFilterChange, traits = {} }) => {
  // Initialize dynamic traits state
  const initialTraits = Object.fromEntries(
    Object.keys(traits).map(trait => [trait, ''])
  );

  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest',
    filterBy: 'all',
    traits: initialTraits
  });

  // If traits prop changes (e.g. after fetch), update state
  useEffect(() => {
    setFilters(f => ({
      ...f,
      traits: Object.fromEntries(Object.keys(traits).map(trait => [trait, '']))
    }));
  }, [traits]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleTraitChange = (trait, value) => {
    const newFilters = {
      ...filters,
      traits: {
        ...filters.traits,
        [trait]: value
      }
    };
    console.log(newFilters);
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handlePriceChange = (type, value) => {
    const newFilters = {
      ...filters,
      [type]: value
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="w-72 h-screen max-h-screen overflow-y-auto flex-shrink-0 bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20">
      <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
        Filters
      </h2>

      {/* Sort By Filter */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 text-gray-200">Sort By</h3>
        <select
          className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all hover:cursor-pointer"
          value={filters.sortBy}
          onChange={e => handleFilterChange('sortBy', e.target.value)}
        >
          <option value="newest">Token ID: Low to High</option>
          <option value="oldest">Token ID: High to Low</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 text-gray-200">Filter by</h3>
        <select
          className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all hover:cursor-pointer"
          value={filters.filterBy}
          onChange={e => handleFilterChange('filterBy', e.target.value)}
        >
          <option value="listed">Listed</option>
          <option value="all">All</option>
        </select>
      </div>

      
      {/* Price Range Filter */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 text-gray-200">Price Range (ETH)</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Min Price</label>
            <input
              type="number"
              value={filters.minPrice}
              onChange={(e) => handlePriceChange('minPrice', e.target.value)}
              className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
              placeholder="0"
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Max Price</label>
            <input
              type="number"
              value={filters.maxPrice}
              onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
              className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
              placeholder="∞"
              min="0"
              step="0.01"
            />
          </div>
          <div className="pt-2">
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={filters.maxPrice || 0}
              onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>0 ETH</span>
              <span>5 ETH</span>
            </div>
          </div>
        </div>
      </div>

      
      {/* Dynamic Traits Filter */}
      {Object.keys(traits).length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-3 text-gray-200">Traits</h3>
          {Object.entries(traits).map(([traitType, values]) => (
            <div className="mb-4" key={traitType}>
              <label className="block text-sm text-gray-400 mb-2 capitalize">
                {traitType} ({values.length})
              </label>
              <select
                className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all hover:cursor-pointer"
                value={filters.traits[traitType] || ''}
                onChange={e => handleTraitChange(traitType, e.target.value)}
              >
                <option value="">Any</option>
                {values.map(({ value, count }) => (
                  <option value={value} key={value}>
                    {value} ({count})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterSidebar; 