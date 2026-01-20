const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/User');
require('dotenv').config();

const sampleCategories = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Electronic devices and gadgets',
    isActive: true,
    sortOrder: 1
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Fashion and apparel',
    isActive: true,
    sortOrder: 2
  },
  {
    name: 'Home & Garden',
    slug: 'home-garden',
    description: 'Home decoration and garden supplies',
    isActive: true,
    sortOrder: 3
  },
  {
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    description: 'Sports equipment and outdoor gear',
    isActive: true,
    sortOrder: 4
  }
];

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium noise-cancelling wireless headphones with 30-hour battery life and superior sound quality.',
    price: 199.99,
    originalPrice: 299.99,
    sku: 'WBH-001',
    category: null, // Will be set after creating categories
    images: [
      { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', alt: 'Wireless Headphones', isMain: true }
    ],
    inventory: { quantity: 50, lowStockThreshold: 10 },
    dimensions: { length: 7, width: 6, height: 3, weight: 0.5, unit: 'in' },
    shipping: { freeShipping: true, estimatedDelivery: '3-5 business days' },
    status: 'active',
    featured: true,
    rating: { average: 4.5, count: 128 },
    tags: ['wireless', 'bluetooth', 'headphones', 'audio']
  },
  {
    name: 'Smart Watch Pro',
    description: 'Advanced fitness tracking, heart rate monitoring, and smartphone integration in a sleek design.',
    price: 349.99,
    sku: 'SWP-002',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', alt: 'Smart Watch', isMain: true }
    ],
    inventory: { quantity: 30, lowStockThreshold: 5 },
    dimensions: { length: 1.5, width: 1.5, height: 0.4, weight: 0.1, unit: 'in' },
    shipping: { freeShipping: false, shippingCost: 5, estimatedDelivery: '2-3 business days' },
    status: 'active',
    featured: true,
    rating: { average: 4.3, count: 89 },
    tags: ['smartwatch', 'fitness', 'wearable', 'technology']
  },
  {
    name: 'Organic Cotton T-Shirt',
    description: 'Comfortable and sustainable organic cotton t-shirt, perfect for everyday wear.',
    price: 29.99,
    sku: 'OCT-003',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', alt: 'Cotton T-Shirt', isMain: true }
    ],
    inventory: { quantity: 100, lowStockThreshold: 20 },
    dimensions: { length: 28, width: 20, height: 0.5, weight: 0.3, unit: 'in' },
    shipping: { freeShipping: true, estimatedDelivery: '5-7 business days' },
    status: 'active',
    featured: false,
    rating: { average: 4.2, count: 45 },
    tags: ['clothing', 'organic', 'cotton', 'sustainable']
  },
  {
    name: 'Yoga Mat Premium',
    description: 'Extra thick, non-slip yoga mat with alignment markers for perfect practice.',
    price: 49.99,
    originalPrice: 69.99,
    sku: 'YMP-004',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400', alt: 'Yoga Mat', isMain: true }
    ],
    inventory: { quantity: 75, lowStockThreshold: 15 },
    dimensions: { length: 72, width: 24, height: 0.25, weight: 2.5, unit: 'in' },
    shipping: { freeShipping: false, shippingCost: 8, estimatedDelivery: '3-5 business days' },
    status: 'active',
    featured: false,
    rating: { average: 4.7, count: 156 },
    tags: ['yoga', 'fitness', 'exercise', 'mat']
  },
  {
    name: 'Indoor Plant Collection',
    description: 'Set of 3 low-maintenance indoor plants with decorative pots, perfect for home decoration.',
    price: 89.99,
    sku: 'IPC-005',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1485955900006-10f4d724d14e?w=400', alt: 'Indoor Plants', isMain: true }
    ],
    inventory: { quantity: 25, lowStockThreshold: 5 },
    dimensions: { length: 12, width: 12, height: 15, weight: 3, unit: 'in' },
    shipping: { freeShipping: true, estimatedDelivery: '4-6 business days' },
    status: 'active',
    featured: true,
    rating: { average: 4.6, count: 67 },
    tags: ['plants', 'indoor', 'decoration', 'home']
  },
  {
    name: 'Running Shoes Pro',
    description: 'Lightweight and responsive running shoes with advanced cushioning technology.',
    price: 129.99,
    sku: 'RSP-006',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400', alt: 'Running Shoes', isMain: true }
    ],
    inventory: { quantity: 60, lowStockThreshold: 10 },
    dimensions: { length: 11, width: 4, height: 6, weight: 0.8, unit: 'in' },
    shipping: { freeShipping: false, shippingCost: 7, estimatedDelivery: '2-4 business days' },
    status: 'active',
    featured: false,
    rating: { average: 4.4, count: 203 },
    tags: ['running', 'shoes', 'athletic', 'fitness']
  },
  {
    name: 'Coffee Maker Deluxe',
    description: 'Programmable coffee maker with thermal carafe and multiple brewing options.',
    price: 149.99,
    originalPrice: 199.99,
    sku: 'CMD-007',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400', alt: 'Coffee Maker', isMain: true }
    ],
    inventory: { quantity: 35, lowStockThreshold: 7 },
    dimensions: { length: 8, width: 9, height: 14, weight: 4.5, unit: 'in' },
    shipping: { freeShipping: true, estimatedDelivery: '3-5 business days' },
    status: 'active',
    featured: true,
    rating: { average: 4.5, count: 178 },
    tags: ['coffee', 'kitchen', 'appliance', 'brewing']
  },
  {
    name: 'Backpack Adventure',
    description: 'Durable waterproof backpack with multiple compartments and laptop sleeve.',
    price: 79.99,
    sku: 'BPA-008',
    category: null,
    images: [
      { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', alt: 'Backpack', isMain: true }
    ],
    inventory: { quantity: 45, lowStockThreshold: 8 },
    dimensions: { length: 12, width: 8, height: 18, weight: 1.2, unit: 'in' },
    shipping: { freeShipping: false, shippingCost: 6, estimatedDelivery: '2-3 business days' },
    status: 'active',
    featured: false,
    rating: { average: 4.3, count: 92 },
    tags: ['backpack', 'travel', 'outdoor', 'laptop']
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Create categories first
    const Category = require('../models/Category');
    await Category.deleteMany({});
    console.log('Cleared existing categories');

    const createdCategories = await Category.create(sampleCategories);
    console.log(`Created ${createdCategories.length} categories`);

    // Update products with category IDs
    const electronicsCategory = createdCategories.find(cat => cat.slug === 'electronics');
    const clothingCategory = createdCategories.find(cat => cat.slug === 'clothing');
    const homeGardenCategory = createdCategories.find(cat => cat.slug === 'home-garden');
    const sportsCategory = createdCategories.find(cat => cat.slug === 'sports-outdoors');

    // Assign categories to products
    sampleProducts[0].category = electronicsCategory._id; // Headphones
    sampleProducts[1].category = electronicsCategory._id; // Smart Watch
    sampleProducts[2].category = clothingCategory._id; // T-Shirt
    sampleProducts[3].category = sportsCategory._id; // Yoga Mat
    sampleProducts[4].category = homeGardenCategory._id; // Plants
    sampleProducts[5].category = sportsCategory._id; // Running Shoes
    sampleProducts[6].category = homeGardenCategory._id; // Coffee Maker
    sampleProducts[7].category = sportsCategory._id; // Backpack

    // Create products
    const createdProducts = await Product.create(sampleProducts);
    console.log(`Created ${createdProducts.length} products`);

    // Update category product counts
    for (const category of createdCategories) {
      const productCount = await Product.countDocuments({ category: category._id });
      await Category.findByIdAndUpdate(category._id, { productCount });
    }

    console.log('Database seeded successfully!');
    console.log('\nSample products created:');
    createdProducts.forEach(product => {
      console.log(`- ${product.name} (${product.sku}) - $${product.price}`);
    });

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
