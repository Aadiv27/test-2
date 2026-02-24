import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, Mic, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import aiAssistant from '../services/aiAssistant';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  products?: Product[];
  suggestions?: string[];
}

const AIChat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Namaste! Main aapka AI assistant hoon. Aap mujhe koi bhi product search karne ke liye bata sakte hain. Jaise "chini", "lauki", ya "thanda" - main samajh jaaunga!',
      sender: 'ai',
      timestamp: new Date(),
      suggestions: ['chini', 'lauki', 'thanda', 'sabse sasta chawal']
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 1000));

      const aiResponse = await aiAssistant.searchProducts(text, user?.region || 'Ranchi, Jharkhand');
      
      let aiMessageText = '';
      if (aiResponse.products.length > 0) {
        aiMessageText = `Maine ${aiResponse.products.length} products dhundhe hain aapke liye!`;
      } else {
        aiMessageText = 'Sorry, maine koi products nahi dhundhe. Kya aap kuch aur try kar sakte hain?';
      }

      if (aiResponse.clarification) {
        aiMessageText += `\n\n${aiResponse.clarification}`;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiMessageText,
        sender: 'ai',
        timestamp: new Date(),
        products: aiResponse.products,
        suggestions: aiResponse.suggestions
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, kuch problem hui. Kya aap dubara try kar sakte hain?',
        sender: 'ai',
        timestamp: new Date(),
        suggestions: ['chini', 'lauki', 'thanda']
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  const simulateVoiceInput = () => {
    setIsListening(true);
    const voiceQueries = [
      'chini chahiye',
      'lauki ka rate kya hai',
      'thanda milega?',
      'sabse sasta chawal'
    ];
    const randomQuery = voiceQueries[Math.floor(Math.random() * voiceQueries.length)];
    
    setTimeout(() => {
      setInputText(randomQuery);
      setIsListening(false);
    }, 2000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
      >
        {/* Chat Header */}
        <div className="bg-gradient-to-r from-[#5DAE49] to-[#FFC947] p-4 text-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold">AI Assistant</h3>
              <p className="text-sm opacity-90">Ask me anything about products!</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="h-96 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs lg:max-w-md ${
                  message.sender === 'user' 
                    ? 'bg-[#5DAE49] text-white' 
                    : 'bg-gray-100 text-gray-800'
                } rounded-lg p-3`}>
                  <p className="text-sm">{message.text}</p>
                  
                  {/* Products Display */}
                  {message.products && message.products.length > 0 && (
                    <div className="mt-3 space-y-2">
                                             {message.products.slice(0, 3).map((product: Product) => (
                        <div key={product.id} className="bg-white/80 rounded p-2 text-xs">
                          <div className="font-medium text-gray-800">{product.name}</div>
                          <div className="text-gray-600">{product.price} • {product.wholesaler}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggestions */}
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="px-2 py-1 bg-white/20 rounded text-xs hover:bg-white/30 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-gray-100 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#5DAE49]" />
                  <span className="text-sm text-gray-600">AI is thinking...</span>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex items-center space-x-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message in Hindi or English..."
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#5DAE49] focus:border-transparent"
                disabled={isTyping}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isTyping}
                className="absolute right-3 top-3 text-[#5DAE49] hover:text-green-600 disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
            
            <button
              type="button"
              onClick={simulateVoiceInput}
              disabled={isTyping}
              className={`p-3 rounded-lg transition-all duration-300 ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-[#5DAE49] text-white hover:bg-green-600'
              } disabled:opacity-50`}
            >
              <Mic className="h-5 w-5" />
            </button>
          </form>

          {/* Quick Actions */}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => handleSendMessage('chini')}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-[#5DAE49] hover:text-white transition-colors"
            >
              चीनी
            </button>
            <button
              onClick={() => handleSendMessage('lauki')}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-[#5DAE49] hover:text-white transition-colors"
            >
              लौकी
            </button>
            <button
              onClick={() => handleSendMessage('thanda')}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-[#5DAE49] hover:text-white transition-colors"
            >
              ठंडा
            </button>
            <button
              onClick={() => handleSendMessage('sabse sasta chawal')}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-[#5DAE49] hover:text-white transition-colors"
            >
              सबसे सस्ता चावल
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AIChat; 