const Product = require('../models/Product');
const Category = require('../models/Category');

// Advanced search with filters
exports.advancedSearch = async (req, res) => {
  try {
    const {
      q = '',
      category = '',
      brand = '',
      priceMin = '',
      priceMax = '',
      rating = '',
      inStock = false,
      freeShipping = false,
      sale = false,
      sortBy = 'relevance',
      page = 1,
      limit = 12
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    let searchQuery = {};
    
    // Text search
    if (q) {
      searchQuery.$text = { $search: q };
    }

    // Category filter
    if (category) {
      searchQuery.category = category;
    }

    // Brand filter
    if (brand) {
      searchQuery.brand = brand;
    }

    // Price range filter
    if (priceMin || priceMax) {
      searchQuery.price = {};
      if (priceMin) {
        searchQuery.price.$gte = parseFloat(priceMin);
      }
      if (priceMax) {
        searchQuery.price.$lte = parseFloat(priceMax);
      }
    }

    // Rating filter
    if (rating) {
      searchQuery['rating.average'] = { $gte: parseFloat(rating) };
    }

    // Stock filter
    if (inStock === 'true') {
      searchQuery['inventory.quantity'] = { $gt: 0 };
    }

    // Free shipping filter
    if (freeShipping === 'true') {
      searchQuery['shipping.free'] = true;
    }

    // Sale filter
    if (sale === 'true') {
      searchQuery.originalPrice = { $exists: true, $gt: 0 };
    }

    // Only active products
    searchQuery.status = 'active';

    // Build sort options
    let sortOptions = {};
    switch (sortBy) {
      case 'price-low':
        sortOptions = { price: 1 };
        break;
      case 'price-high':
        sortOptions = { price: -1 };
        break;
      case 'rating':
        sortOptions = { 'rating.average': -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      case 'popular':
        sortOptions = { salesCount: -1 };
        break;
      case 'relevance':
      default:
        if (q) {
          sortOptions = { score: { $meta: 'textScore' } };
        } else {
          sortOptions = { createdAt: -1 };
        }
        break;
    }

    // Execute search
    const products = await Product.find(searchQuery)
      .select('name description price originalPrice images rating salesCount inventory category brand shipping')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Product.countDocuments(searchQuery);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Advanced search error:', error);
    res.status(500).json({ message: 'Server error during search' });
  }
};

// Get search suggestions
exports.getSearchSuggestions = async (req, res) => {
  try {
    const { q = '' } = req.query;
    
    if (q.length < 2) {
      return res.json({ suggestions: [] });
    }

    const suggestions = [];

    // Product suggestions
    const productSuggestions = await Product.find({
      $and: [
        { status: 'active' },
        {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { description: { $regex: q, $options: 'i' } },
            { tags: { $in: [new RegExp(q, 'i')] } }
          ]
        }
      ]
    })
    .select('name')
    .limit(5)
    .lean();

    productSuggestions.forEach(product => {
      suggestions.push({
        query: product.name,
        type: 'product',
        count: Math.floor(Math.random() * 100) + 10 // Mock count
      });
    });

    // Category suggestions
    const categorySuggestions = await Category.find({
      name: { $regex: q, $options: 'i' }
    })
    .select('name')
    .limit(3)
    .lean();

    categorySuggestions.forEach(category => {
      suggestions.push({
        query: category.name,
        type: 'category',
        count: Math.floor(Math.random() * 50) + 5 // Mock count
      });
    });

    // Brand suggestions (mock data for demo)
    const brands = ['Nike', 'Adidas', 'Apple', 'Samsung', 'Sony', 'LG'];
    const brandSuggestions = brands.filter(brand => 
      brand.toLowerCase().includes(q.toLowerCase())
    ).slice(0, 2);

    brandSuggestions.forEach(brand => {
      suggestions.push({
        query: brand,
        type: 'brand',
        count: Math.floor(Math.random() * 80) + 20 // Mock count
      });
    });

    // Remove duplicates and limit
    const uniqueSuggestions = suggestions
      .filter((suggestion, index, self) => 
        index === self.findIndex(s => s.query === suggestion.query)
      )
      .slice(0, 10);

    res.json({ suggestions: uniqueSuggestions });
  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({ message: 'Server error fetching suggestions' });
  }
};

// Get categories for filters
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({})
      .select('name description')
      .sort({ name: 1 });

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error fetching categories' });
  }
};

// Get brands for filters
exports.getBrands = async (req, res) => {
  try {
    // Get unique brands from products
    const brands = await Product.distinct('brand', { status: 'active' });
    
    // Filter out empty values and sort
    const sortedBrands = brands
      .filter(brand => brand && brand.trim() !== '')
      .sort();

    res.json({ brands: sortedBrands });
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({ message: 'Server error fetching brands' });
  }
};

// External API integration - Product comparison
exports.compareProducts = async (req, res) => {
  try {
    const { productIds } = req.body;
    
    if (!productIds || productIds.length < 2) {
      return res.status(400).json({ message: 'At least 2 products required for comparison' });
    }

    const products = await Product.find({
      _id: { $in: productIds },
      status: 'active'
    })
    .select('name price originalPrice images rating description features specifications brand category')
    .lean();

    // Fetch external comparison data (mock implementation)
    const comparisonData = await Promise.all(
      products.map(async (product) => {
        try {
          // Mock external API call for price comparison
          const externalPrices = await fetchExternalPrices(product.name);
          
          return {
            ...product,
            externalPrices,
            bestPrice: Math.min(
              product.price,
              ...externalPrices.map(p => p.price)
            )
          };
        } catch (error) {
          return {
            ...product,
            externalPrices: [],
            bestPrice: product.price
          };
        }
      })
    );

    res.json({ products: comparisonData });
  } catch (error) {
    console.error('Product comparison error:', error);
    res.status(500).json({ message: 'Server error comparing products' });
  }
};

// Mock external price fetching
async function fetchExternalPrices(productName) {
  // This would integrate with external APIs like:
  // - Amazon Product Advertising API
  // - eBay API
  // - Google Shopping API
  // - Price comparison services
  
  // Mock implementation for demo
  const mockExternalData = [
    {
      retailer: 'Amazon',
      price: Math.random() * 100 + 50,
      url: `https://amazon.com/s?k=${encodeURIComponent(productName)}`,
      availability: Math.random() > 0.2 ? 'In Stock' : 'Out of Stock'
    },
    {
      retailer: 'eBay',
      price: Math.random() * 100 + 40,
      url: `https://ebay.com/sch/i.html?_nkw=${encodeURIComponent(productName)}`,
      availability: 'In Stock'
    }
  ];

  return mockExternalData;
}

// Trending searches
exports.getTrendingSearches = async (req, res) => {
  try {
    // Mock trending searches - in real implementation, this would come from:
    // - Google Trends API
    // - Internal search analytics
    // - Popular product queries
    
    const trendingSearches = [
      { query: 'wireless headphones', count: 1250, trend: 'up' },
      { query: 'smartphone case', count: 980, trend: 'up' },
      { query: 'laptop stand', count: 750, trend: 'stable' },
      { query: 'fitness tracker', count: 620, trend: 'up' },
      { query: 'bluetooth speaker', count: 580, trend: 'down' },
      { query: 'usb-c cable', count: 450, trend: 'up' },
      { query: 'gaming mouse', count: 380, trend: 'stable' },
      { query: 'webcam hd', count: 320, trend: 'up' }
    ];

    res.json({ trending: trendingSearches });
  } catch (error) {
    console.error('Get trending searches error:', error);
    res.status(500).json({ message: 'Server error fetching trending searches' });
  }
};
