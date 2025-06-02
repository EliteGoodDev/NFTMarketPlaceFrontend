import { useState, useEffect } from 'react';

const FilterSidebar = ({ onFilterChange, traits = {} }) => {
  // Initialize dynamic traits state
  const initialTraits = Object.fromEntries(
    Object.keys(traits).map(trait => [trait, ''])
  );

  const [filters, setFilters] = useState({
    priceRange: '',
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
          <option value="recently_listed">Recently Listed</option>
          <option value="listed">Listed</option>
          <option value="all">All</option>
        </select>
      </div>

      
      {/* Price Range Filter */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3 text-gray-200">Price Range</h3>
        <select
          className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all hover:cursor-pointer"
          value={filters.priceRange}
          onChange={e => handleFilterChange('priceRange', e.target.value)}
        >
          <option value="">All Prices</option>
          <option value="0-0.000000000000000001">Not Listed</option>
          <option value="0.000000000000000001-0.2">0 - 0.2 ETH</option>
          <option value="0.2-0.5">0.2 - 0.5 ETH</option>
          <option value="0.5-1">0.5 - 1 ETH</option>
          <option value="1-5">1 - 5 ETH</option>
        </select>
      </div>

      
      {/* Dynamic Traits Filter */}
      {Object.keys(traits).length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-3 text-gray-200">Traits</h3>
          {Object.entries(traits).map(([traitType, values]) => (
            <div className="mb-4" key={traitType}>
              <label className="block text-sm text-gray-400 mb-2 capitalize">
                {traitType}
              </label>
              <select
                className="w-full p-3 bg-gray-800 text-white border border-pink-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all hover:cursor-pointer"
                value={filters.traits[traitType] || ''}
                onChange={e => handleTraitChange(traitType, e.target.value)}
              >
                <option value="">Any</option>
                {values.map(val => (
                  <option value={val} key={val}>{val}</option>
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