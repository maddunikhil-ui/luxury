import React, { useState, useMemo } from 'react';
import { useApp } from '../AppContext';
import { ProductCard } from './ProductCard';
import { SlidersHorizontal, ArrowUpDown, RefreshCw, X, Search, Star } from 'lucide-react';

export const ShopView: React.FC = () => {
  const {
    products,
    categories,
    brands,
    searchQuery,
    setSearchQuery
  } = useApp();

  // Local filter states
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(1200);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortOption, setSortOption] = useState<string>('featured');

  // Computed and filtered products list
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Category match
    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Brand match
    if (selectedBrand) {
      result = result.filter((p) => p.brand === selectedBrand);
    }

    // Price range
    result = result.filter((p) => p.price <= maxPrice);

    // Rating minimum
    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }

    // Sort order
    if (sortOption === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOption === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortOption === 'newest') {
      result.sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0));
    }

    return result;
  }, [products, searchQuery, selectedCategory, selectedBrand, maxPrice, minRating, sortOption]);

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedBrand('');
    setMaxPrice(1200);
    setMinRating(0);
    setSearchQuery('');
    setSortOption('featured');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title & Sort Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-gray-100 pb-5 mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-gray-950">Shop Collection</h1>
          <p className="text-xs text-gray-400 mt-1">
            {filteredProducts.length} premium pieces curated for modern ergonomics
          </p>
        </div>

        {/* Sort option */}
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-gray-400">
            <ArrowUpDown className="h-4 w-4" />
            <span>Sort By</span>
          </span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 outline-none focus:border-gray-950 font-medium text-gray-700 cursor-pointer"
          >
            <option value="featured">Featured Picks</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Customer Rated</option>
            <option value="newest">New Releases</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Side: Sidebar Filters panel */}
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm space-y-5 text-xs">
            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-gray-500">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
              </span>
              <button 
                onClick={handleClearFilters}
                className="font-bold text-gray-400 hover:text-gray-950 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Clear</span>
              </button>
            </div>

            {/* Keyword Search field */}
            <div className="space-y-1.5">
              <label className="block font-bold text-gray-500 uppercase">Search Phrase</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. wool, audio..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50/50 py-2 pl-3 pr-8 outline-none focus:border-gray-950 focus:bg-white"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-900">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category selection */}
            <div className="space-y-2">
              <label className="block font-bold text-gray-500 uppercase">Category Hub</label>
              <div className="space-y-1.5">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`w-full text-left py-1.5 px-2 rounded-md font-medium transition-colors ${selectedCategory === '' ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategory(c.name)}
                    className={`w-full text-left py-1.5 px-2 rounded-md font-medium transition-colors ${selectedCategory === c.name ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Brand selection */}
            <div className="space-y-2">
              <label className="block font-bold text-gray-500 uppercase">Brand Lab</label>
              <div className="space-y-1.5">
                <button
                  onClick={() => setSelectedBrand('')}
                  className={`w-full text-left py-1.5 px-2 rounded-md font-medium transition-colors ${selectedBrand === '' ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  All Brands
                </button>
                {brands.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBrand(b.name)}
                    className={`w-full text-left py-1.5 px-2 rounded-md font-medium transition-colors ${selectedBrand === b.name ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price slider */}
            <div className="space-y-2">
              <div className="flex justify-between font-bold text-gray-500 uppercase">
                <span>Max Price</span>
                <span className="font-mono text-gray-950 font-bold">${maxPrice}</span>
              </div>
              <input
                type="range"
                min="10"
                max="1200"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-full accent-gray-900 cursor-pointer"
              />
            </div>

            {/* Rating Filter buttons */}
            <div className="space-y-2">
              <label className="block font-bold text-gray-500 uppercase">Minimum Rating</label>
              <div className="flex flex-col gap-1">
                {[4.5, 4.0, 3.0].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setMinRating(stars)}
                    className={`flex items-center gap-1.5 w-full text-left py-1.5 px-2 rounded-md font-medium transition-colors ${minRating === stars ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    <div className="flex items-center text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                    </div>
                    <span>{stars} Stars &amp; Above</span>
                  </button>
                ))}
                <button
                  onClick={() => setMinRating(0)}
                  className={`w-full text-left py-1.5 px-2 rounded-md font-medium transition-colors ${minRating === 0 ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600 hover:text-gray-900'}`}
                >
                  All Ratings
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Product Catalog Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-gray-100 bg-white py-20 px-6 text-center shadow-sm">
              <Search className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <h3 className="text-base font-bold text-gray-950">No matching pieces found</h3>
              <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
                We couldn't locate items satisfying these selected filter parameters. Try clearing filters or revising your query phrases.
              </p>
              <button 
                onClick={handleClearFilters}
                className="mt-6 rounded-full bg-gray-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-gray-800 cursor-pointer"
              >
                Reset Filter Choices
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
