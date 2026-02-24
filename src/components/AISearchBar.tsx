import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mic, Bot, Star, Package, Truck, Filter, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import aiAssistant from '../services/aiAssistant';

interface Product {
  id: string;
  name: string;
  category: string;
  price: string;
  wholesaler: string;
  rating: number;
  minOrder: string;
  delivery: string;
  image: string;
  synonyms: string[];
  regionalNames: string[];
}

interface AIResponse {
  products: Product[];
  suggestions: string[];
  clarification?: string;
  confidence: number;
}

const AISearchBar = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<AIResponse | null>(null);
  const [showResults, setShowResults] = useState(false);
  // const [selectedSuggestion, setSelectedSuggestion] = useState<string>('');

  const popularSearches = [
    'chini', 'cheeni', 'sugar',
    'lauki', 'bottle gourd',
    'thanda', 'cold drink',
    'sabse sasta chawal',
    'mustard oil',
    'fresh vegetables'
  ];

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setShowResults(true);

    try {
      const results = await aiAssistant.searchProducts(query, user?.region || 'Ranchi, Jharkhand');
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults({
        products: [],
        suggestions: ['Try searching for "rice", "oil", or "flour"'],
        confidence: 0.5
      });
    } finally {
      setIsSearching(false);
    }
  }, [user?.region]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchQuery);
  };

  const simulateVoiceSearch = () => {
    setIsListening(true);
    setTimeout(() => {
      const voiceQueries = [
        'sabse sasta chawal',
        'chini chahiye',
        'lauki ka rate kya hai',
        'thanda milega?'
      ];
      const randomQuery = voiceQueries[Math.floor(Math.random() * voiceQueries.length)];
      setSearchQuery(randomQuery);
      handleSearch(randomQuery);
      setIsListening(false);
    }, 2000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    handleSearch(suggestion);
  };

  const handlePopularSearchClick = (search: string) => {
    setSearchQuery(search);
    handleSearch(search);
  };

  useEffect(() => {
    if (searchQuery && !isSearching) {
      const timeoutId = setTimeout(() => {
        handleSearch(searchQuery);
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, isSearching, handleSearch]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg p-6 mb-6"
      >
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <form onSubmit={handleSubmit} className="flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Try: 'chini', 'lauki', 'thanda' or speak in Hindi..."
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#5DAE49] focus:border-transparent"
              />
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            </form>
          </div>
          
          <button
            onClick={simulateVoiceSearch}
            className={`p-3 rounded-lg transition-all duration-300 ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'bg-[#5DAE49] text-white hover:bg-green-600'
            }`}
            title="Voice Search"
          >
            <Mic className="h-5 w-5" />
          </button>
          
          <button
            onClick={() => setShowResults(!showResults)}
            className="p-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Filters"
          >
            <Filter className="h-5 w-5" />
          </button>
        </div>

        {/* AI Status */}
        {isSearching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 flex items-center space-x-2 text-[#5DAE49]"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">AI is searching for products...</span>
          </motion.div>
        )}

        {/* Popular Searches */}
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">Popular searches:</p>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => handlePopularSearchClick(search)}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-[#5DAE49] hover:text-white transition-colors"
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Search Results */}
      <AnimatePresence>
        {showResults && searchResults && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            {/* AI Confidence Indicator */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Bot className="h-5 w-5 text-[#5DAE49]" />
                <span className="font-medium text-[#0D1B2A]">AI Search Results</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">
                  {Math.round(searchResults.confidence * 100)}% confident
                </span>
              </div>
            </div>

            {/* Clarification Question */}
            {searchResults.clarification && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg"
              >
                <p className="text-blue-800 text-sm">
                  <strong>AI Question:</strong> {searchResults.clarification}
                </p>
              </motion.div>
            )}

            {/* Products Grid */}
            {searchResults.products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {searchResults.products.map((product) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-start space-x-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#0D1B2A] text-sm">{product.name}</h3>
                        <p className="text-xs text-gray-600 mb-1">{product.category}</p>
                        <p className="text-lg font-bold text-[#5DAE49]">{product.price}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Star className="h-3 w-3 text-yellow-400 fill-current" />
                          <span className="text-xs text-gray-600">{product.rating}</span>
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-xs text-gray-600">{product.wholesaler}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-gray-600">
                      <span>Min: {product.minOrder}</span>
                      <span className="flex items-center">
                        <Truck className="h-3 w-3 mr-1" />
                        {product.delivery}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No products found. Try different keywords.</p>
              </div>
            )}

            {/* Suggestions */}
            {searchResults.suggestions.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="font-medium text-[#0D1B2A] mb-2">Try these searches:</h4>
                <div className="flex flex-wrap gap-2">
                  {searchResults.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-1 bg-[#5DAE49] text-white rounded-full text-sm hover:bg-green-600 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AISearchBar; 