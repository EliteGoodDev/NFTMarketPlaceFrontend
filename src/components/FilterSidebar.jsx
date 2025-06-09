import { useState, useEffect } from 'react';

const FilterSidebar = ({ onFilterChange, traits = {} }) => {
  const [expandedTraits, setExpandedTraits] = useState({});
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest',
    filterBy: 'all',
    traits: Object.fromEntries(Object.keys(traits).map(trait => [trait, []])) // Changed to array for multiple selections
  });

  // If traits prop changes (e.g. after fetch), update state
  useEffect(() => {
    setFilters(f => ({
      ...f,
      traits: Object.fromEntries(Object.keys(traits).map(trait => [trait, []]))
    }));
  }, [traits]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const toggleTraitExpansion = (traitType) => {
    setExpandedTraits(prev => ({
      ...prev,
      [traitType]: !prev[traitType]
    }));
  };

  const handleTraitChange = (traitType, value) => {
    const currentValues = filters.traits[traitType] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value) // Remove if already selected
      : [...currentValues, value]; // Add if not selected

    const newFilters = {
      ...filters,
      traits: {
        ...filters.traits,
        [traitType]: newValues
      }
    };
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
              <button
                onClick={() => toggleTraitExpansion(traitType)}
                className="w-full flex justify-between items-center text-left cursor-pointer"
              >
                <label className="block text-sm font-medium text-gray-200 capitalize">
                  {traitType} ({values.length})
                </label>
                <span className="text-gray-400">
                  {expandedTraits[traitType] ? '▲' : '▼'}
                </span>
              </button>
              
              {expandedTraits[traitType] && (
                <div className="mt-2 h-48 overflow-y-auto pr-2 space-y-2">
                  {values.map(({ value, count }) => (
                    <button
                      key={value}
                      onClick={() => handleTraitChange(traitType, value)}
                      className={`w-full p-2 rounded-lg text-sm flex items-center justify-between cursor-pointer
                        ${filters.traits[traitType]?.includes(value)
                          ? 'bg-pink-500 text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    >
                      <span className="truncate">{value}</span>
                      <span className="ml-2 text-xs opacity-75">({count})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FilterSidebar; 