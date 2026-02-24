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

// Mock product database with regional names and synonyms
const productDatabase: Product[] = [
  {
    id: '1',
    name: 'Premium Basmati Rice',
    category: 'Grains',
    price: '₹85/kg',
    wholesaler: 'Gupta Enterprises',
    rating: 4.8,
    minOrder: '25kg',
    delivery: '2-3 days',
    image: 'https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['chawal', 'rice', 'bhaat', 'anna'],
    regionalNames: ['chawal', 'bhaat', 'anna', 'arisi']
  },
  {
    id: '2',
    name: 'Mustard Oil (Kachi Ghani)',
    category: 'Oils',
    price: '₹180/L',
    wholesaler: 'Singh Oil Mills',
    rating: 4.6,
    minOrder: '10L',
    delivery: '1-2 days',
    image: 'https://images.pexels.com/photos/33783/olive-oil-salad-dressing-cooking-olive.jpg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['sarson ka tel', 'mustard oil', 'rai ka tel'],
    regionalNames: ['sarson ka tel', 'rai ka tel', 'kadugu ennai']
  },
  {
    id: '3',
    name: 'Wheat Flour (Chakki Fresh)',
    category: 'Grains',
    price: '₹42/kg',
    wholesaler: 'Sharma Mills',
    rating: 4.7,
    minOrder: '50kg',
    delivery: '1 day',
    image: 'https://images.pexels.com/photos/1070945/pexels-photo-1070945.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['atta', 'wheat flour', 'gehun ka atta'],
    regionalNames: ['atta', 'gehun ka atta', 'godhuma maavu']
  },
  {
    id: '4',
    name: 'Sugar (Refined)',
    category: 'Essentials',
    price: '₹45/kg',
    wholesaler: 'Sweet Foods Ltd',
    rating: 4.5,
    minOrder: '25kg',
    delivery: '1-2 days',
    image: 'https://images.pexels.com/photos/5949890/pexels-photo-5949890.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['chini', 'cheeni', 'sugar', 'sakkar'],
    regionalNames: ['chini', 'cheeni', 'sakkar', 'vennai']
  },
  {
    id: '5',
    name: 'Bottle Gourd',
    category: 'Vegetables',
    price: '₹30/kg',
    wholesaler: 'Fresh Farms',
    rating: 4.3,
    minOrder: '10kg',
    delivery: 'Same day',
    image: 'https://images.pexels.com/photos/533360/pexels-photo-533360.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['lauki', 'ghiya', 'bottle gourd', 'dudhi'],
    regionalNames: ['lauki', 'ghiya', 'dudhi', 'sorakkai']
  },
  {
    id: '6',
    name: 'Coca Cola (Soft Drinks)',
    category: 'Beverages',
    price: '₹35/L',
    wholesaler: 'Beverage Hub',
    rating: 4.4,
    minOrder: '24 bottles',
    delivery: '1 day',
    image: 'https://images.pexels.com/photos/2789328/pexels-photo-2789328.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['thanda', 'cold drink', 'soft drink', 'pepsi'],
    regionalNames: ['thanda', 'cold drink', 'pepsi', 'cola']
  },
  {
    id: '7',
    name: 'Toor Dal',
    category: 'Pulses',
    price: '₹120/kg',
    wholesaler: 'Pulse Traders',
    rating: 4.6,
    minOrder: '10kg',
    delivery: '2-3 days',
    image: 'https://images.pexels.com/photos/5949890/pexels-photo-5949890.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['arhar dal', 'toor dal', 'tuvar dal'],
    regionalNames: ['arhar dal', 'tuvar dal', 'thuvaram paruppu']
  },
  {
    id: '8',
    name: 'Potato',
    category: 'Vegetables',
    price: '₹25/kg',
    wholesaler: 'Fresh Farms',
    rating: 4.2,
    minOrder: '50kg',
    delivery: 'Same day',
    image: 'https://images.pexels.com/photos/144387/pexels-photo-144387.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    synonyms: ['aloo', 'potato', 'batata'],
    regionalNames: ['aloo', 'batata', 'urulaikilangu']
  }
];

// Gemini API configuration
const GEMINI_API_KEY = 'AIzaSyAuRH8ZpqL_KOs4kLFQm6mdrkl7Vhq-d1M';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

export class AIAssistant {
  private static instance: AIAssistant;

  private constructor() {}

  static getInstance(): AIAssistant {
    if (!AIAssistant.instance) {
      AIAssistant.instance = new AIAssistant();
    }
    return AIAssistant.instance;
  }

  async searchProducts(query: string, userLocation: string = 'Ranchi, Jharkhand'): Promise<AIResponse> {
    try {
      // First, try to match with local synonyms and regional names
      const localMatches = this.findLocalMatches(query);
      
      if (localMatches.length > 0) {
        return {
          products: localMatches.slice(0, 5),
          suggestions: this.generateSuggestions(),
          confidence: 0.9
        };
      }

      // If no local matches, use Gemini API for intelligent search
      const geminiResponse = await this.queryGemini(query, userLocation);
      return geminiResponse;

    } catch (error) {
      console.error('AI search error:', error);
      // Fallback to basic search
      return this.fallbackSearch(query);
    }
  }

  private findLocalMatches(query: string): Product[] {
    const normalizedQuery = query.toLowerCase().trim();
    
    return productDatabase.filter(product => {
      const searchableText = [
        product.name.toLowerCase(),
        product.category.toLowerCase(),
        ...product.synonyms,
        ...product.regionalNames
      ].join(' ');

      return searchableText.includes(normalizedQuery) ||
             product.synonyms.some(synonym => synonym.includes(normalizedQuery)) ||
             product.regionalNames.some(name => name.includes(normalizedQuery));
    });
  }

  private async queryGemini(query: string, userLocation: string): Promise<AIResponse> {
    const prompt = `You are an intelligent, retail-focused AI assistant for a B2B commerce platform named 'MarketChain'. 

Your job is to understand natural language queries from shopkeepers and retailers, mainly in Hindi, Hinglish, and broken English. Users may search for products using regional or local names. You must interpret these using contextual understanding and return relevant product matches.

User Query: "${query}"
User Location: "${userLocation}"

Available products in our database:
${productDatabase.map(p => `- ${p.name} (${p.category}): ${p.price}, synonyms: ${p.synonyms.join(', ')}, regional names: ${p.regionalNames.join(', ')}`).join('\n')}

Please analyze the query and return a JSON response with:
1. "interpreted_query": What the user is actually looking for
2. "matched_products": Array of 3-5 most relevant product IDs from the database
3. "confidence": 0-1 score of how confident you are in the match
4. "clarification": If needed, ask one clarifying question in simple Hindi/English
5. "suggestions": Array of 2-3 related search suggestions

Always return 3–5 related products with category tags. If unsure, ask one clarifying question. Use simple, friendly language suited for small-town retailers. Don't return errors — always try to guide the user to the right product or category, even if their spelling or terminology is incorrect.

For example, if a user says 'chini' or 'cheeni', you should return 'sugar'. If someone says 'lauki', map it to 'bottle gourd'. If the user types 'thanda', suggest soft drinks. Prioritize relevance over literal keyword match.`;

    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();
      const responseText = data.candidates[0].content.parts[0].text;
      
      // Parse the JSON response from Gemini
      const parsedResponse = JSON.parse(responseText);
      
      // Map product IDs back to actual products
      const matchedProducts = parsedResponse.matched_products
        .map((id: string) => productDatabase.find(p => p.id === id))
        .filter(Boolean);

      return {
        products: matchedProducts,
        suggestions: parsedResponse.suggestions || [],
        clarification: parsedResponse.clarification,
        confidence: parsedResponse.confidence || 0.7
      };

    } catch (error) {
      console.error('Gemini API error:', error);
      return this.fallbackSearch(query);
    }
  }

  private fallbackSearch(query: string): AIResponse {
    const normalizedQuery = query.toLowerCase();
    const matches = productDatabase.filter(product => 
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery)
    );

    return {
      products: matches.slice(0, 5),
      suggestions: ['Try searching for "rice", "oil", or "flour"'],
      confidence: 0.5
    };
  }

  private generateSuggestions(): string[] {
    const suggestions = [
      'Try searching for "cheapest rice"',
      'Looking for "mustard oil"?',
      'Need "fresh vegetables"?'
    ];
    return suggestions;
  }

  async getProductRecommendations(userId: string, userRole: string): Promise<Product[]> {
    // Mock recommendations based on user role and behavior
    if (userRole === 'retailer') {
      return productDatabase.slice(0, 4); // Return first 4 products as recommendations
    }
    return productDatabase.slice(0, 3);
  }

  async getTrendingProducts(): Promise<Product[]> {
    // Mock trending products
    return productDatabase.filter(p => ['1', '2', '3'].includes(p.id));
  }
}

export default AIAssistant.getInstance(); 