const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// Advanced search with filters
router.get('/', searchController.advancedSearch);

// Get search suggestions
router.get('/suggestions', searchController.getSearchSuggestions);

// Get categories for filters
router.get('/categories', searchController.getCategories);

// Get brands for filters
router.get('/brands', searchController.getBrands);

// Compare products (external integration)
router.post('/compare', searchController.compareProducts);

// Get trending searches
router.get('/trending', searchController.getTrendingSearches);

module.exports = router;
