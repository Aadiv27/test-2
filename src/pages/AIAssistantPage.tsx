import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Bot, Search, MessageCircle, Star, TrendingUp, Lightbulb, Mic, Brain } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AISearchBar from '../components/AISearchBar';
import AIChat from '../components/AIChat';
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
}

const AIAssistantPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'search' | 'chat' | 'recommendations'>('search');
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const loadRecommendations = useCallback(async () => {
    setIsLoading(true);
    try {
      const [recs, trending] = await Promise.all([
        aiAssistant.getProductRecommendations(user?.id || '', user?.activeRole?.type || 'retailer'),
        aiAssistant.getTrendingProducts()
      ]);
      setRecommendations(recs);
      setTrendingProducts(trending);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, user?.activeRole?.type]);

  const tabs = [
    {
      id: 'search',
      label: 'AI Search',
      icon: Search,
      description: 'Search products using natural language'
    },
    {
      id: 'chat',
      label: 'AI Chat',
      icon: MessageCircle,
      description: 'Conversational AI assistant'
    },
    {
      id: 'recommendations',
      label: 'Smart Recommendations',
      icon: TrendingUp,
      description: 'Personalized product suggestions'
    }
  ];

  const aiFeatures = [
    {
      icon: Brain,
      title: 'Natural Language Processing',
      description: 'Understands Hindi, Hinglish, and regional dialects',
      examples: ['chini', 'lauki', 'thanda', 'sabse sasta chawal']
    },
    {
      icon: Mic,
      title: 'Voice Input Support',
      description: 'Speak your queries in local languages',
      examples: ['मुझे चीनी चाहिए', 'लौकी का रेट क्या है?']
    },
    {
      icon: Lightbulb,
      title: 'Smart Suggestions',
      description: 'AI-powered product recommendations',
      examples: ['Similar products', 'Trending items', 'Best deals']
    },
    {
      icon: Star,
      title: 'Contextual Understanding',
      description: 'Understands regional names and synonyms',
      examples: ['chini = sugar', 'lauki = bottle gourd', 'thanda = soft drinks']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF3E0] to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-[#5DAE49] to-[#FFC947] rounded-xl flex items-center justify-center">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-[#0D1B2A]">AI Assistant</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience the future of rural commerce with our intelligent AI assistant. 
            Search products in Hindi, English, or any regional language!
          </p>
        </motion.div>

        {/* AI Features Overview */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          {aiFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-[#5DAE49] to-[#FFC947] rounded-lg flex items-center justify-center mb-4">
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-semibold text-[#0D1B2A] mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm mb-3">{feature.description}</p>
              <div className="space-y-1">
                {feature.examples.map((example, idx) => (
                  <span key={idx} className="inline-block px-2 py-1 bg-gray-100 text-xs text-gray-700 rounded mr-1 mb-1">
                    {example}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex justify-center mb-8"
        >
          <div className="bg-white rounded-xl p-2 shadow-lg">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'search' | 'chat' | 'recommendations')}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'bg-[#5DAE49] text-white shadow-md'
                    : 'text-gray-600 hover:text-[#5DAE49] hover:bg-gray-50'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="min-h-96"
        >
          {activeTab === 'search' && (
            <div>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-[#0D1B2A] mb-2">AI-Powered Product Search</h2>
                <p className="text-gray-600">
                  Search for products using natural language. Try regional names like "chini", "lauki", or "thanda"!
                </p>
              </div>
              <AISearchBar />
            </div>
          )}

          {activeTab === 'chat' && (
            <div>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-[#0D1B2A] mb-2">Conversational AI Assistant</h2>
                <p className="text-gray-600">
                  Chat with our AI assistant in Hindi or English. Ask questions about products, prices, and more!
                </p>
              </div>
              <AIChat />
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-[#0D1B2A] mb-2">Smart Recommendations</h2>
                <p className="text-gray-600">
                  Personalized product suggestions based on your preferences and market trends.
                </p>
              </div>

              {isLoading ? (
                <div className="text-center py-12">
                  <div className="w-8 h-8 border-4 border-[#5DAE49] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading recommendations...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Recommended Products */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-[#0D1B2A] mb-4 flex items-center">
                      <Star className="h-5 w-5 mr-2 text-[#5DAE49]" />
                      Recommended for You
                    </h3>
                    <div className="space-y-4">
                      {recommendations.map((product) => (
                        <div key={product.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-[#0D1B2A]">{product.name}</h4>
                            <p className="text-sm text-gray-600">{product.category}</p>
                            <p className="text-lg font-bold text-[#5DAE49]">{product.price}</p>
                          </div>
                          <button className="px-4 py-2 bg-[#5DAE49] text-white rounded-lg text-sm hover:bg-green-600 transition-colors">
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Trending Products */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-[#0D1B2A] mb-4 flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2 text-[#FFC947]" />
                      Trending Now
                    </h3>
                    <div className="space-y-4">
                      {trendingProducts.map((product) => (
                        <div key={product.id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-[#0D1B2A]">{product.name}</h4>
                            <p className="text-sm text-gray-600">{product.category}</p>
                            <p className="text-lg font-bold text-[#5DAE49]">{product.price}</p>
                          </div>
                          <button className="px-4 py-2 bg-[#FFC947] text-[#0D1B2A] rounded-lg text-sm hover:bg-yellow-500 transition-colors">
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* AI Tips */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 bg-gradient-to-r from-[#5DAE49] to-[#FFC947] rounded-2xl p-8 text-white"
        >
          <h3 className="text-2xl font-bold mb-4 flex items-center">
            <Lightbulb className="h-6 w-6 mr-2" />
            AI Tips for Better Results
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Try Regional Names:</h4>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• "chini" or "cheeni" for sugar</li>
                <li>• "lauki" or "ghiya" for bottle gourd</li>
                <li>• "thanda" for soft drinks</li>
                <li>• "aloo" for potatoes</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Use Natural Language:</h4>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• "sabse sasta chawal"</li>
                <li>• "fresh vegetables"</li>
                <li>• "cheapest oil"</li>
                <li>• "bulk order rice"</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AIAssistantPage; 