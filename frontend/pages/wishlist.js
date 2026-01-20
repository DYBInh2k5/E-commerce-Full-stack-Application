import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  Search,
  ArrowRight,
  Package
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Wishlist() {
  const router = useRouter();
  
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/users/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setWishlist(response.data.wishlist);
      } else {
        // Fallback to localStorage
        const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const productIds = localWishlist.join(',');
        if (productIds) {
          const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/products?ids=${productIds}`);
          setWishlist(response.data.products);
        }
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/users/wishlist/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Update localStorage
        const localWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const updatedWishlist = localWishlist.filter(id => id !== productId);
        localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
        setWishlist(updatedWishlist);
      }
      
      toast.success('Item removed from wishlist');
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove item');
    }
  };

  const addToCart = async (product) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/add`, {
          productId: product._id,
          quantity: 1
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Update localStorage cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item._id === product._id);
        
        if (existingItem) {
          existingItem.quantity += 1;
        } else {
          cart.push({
            _id: product._id,
            name: product.name,
            price: product.price,
            image: getMainImage(product),
            quantity: 1
          });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
      }
      
      toast.success('Added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  const moveToCart = async () => {
    if (selectedItems.length === 0) {
      toast.error('Please select items to move to cart');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (token) {
        await Promise.all(
          selectedItems.map(product =>
            axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/add`, {
              productId: product._id,
              quantity: 1
            }, {
              headers: { Authorization: `Bearer ${token}` }
            })
          )
        );
      } else {
        // Update localStorage cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        selectedItems.forEach(product => {
          const existingItem = cart.find(item => item._id === product._id);
          if (existingItem) {
            existingItem.quantity += 1;
          } else {
            cart.push({
              _id: product._id,
              name: product.name,
              price: product.price,
              image: getMainImage(product),
              quantity: 1
            });
          }
        });
        localStorage.setItem('cart', JSON.stringify(cart));
      }
      
      // Remove from wishlist
      await Promise.all(
        selectedItems.map(product =>
          axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/users/wishlist/${product._id}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );
      
      setSelectedItems([]);
      setWishlist(prev => prev.filter(item => !selectedItems.some(selected => selected._id === item._id)));
      
      toast.success(`${selectedItems.length} items moved to cart!`);
      router.push('/cart');
    } catch (error) {
      console.error('Error moving to cart:', error);
      toast.error('Failed to move items to cart');
    }
  };

  const clearWishlist = async () => {
    if (!confirm('Are you sure you want to clear your wishlist?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/users/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        localStorage.setItem('wishlist', JSON.stringify([]));
        setWishlist([]);
      }
      
      toast.success('Wishlist cleared');
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      toast.error('Failed to clear wishlist');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const getMainImage = (product) => {
    if (!product.images || product.images.length === 0) {
      return '/placeholder-product.jpg';
    }
    const mainImage = product.images.find(img => img.isMain);
    return mainImage ? mainImage.url : product.images[0].url;
  };

  const handleSelectAll = () => {
    setSelectedItems(wishlist.length === selectedItems.length ? [] : wishlist);
  };

  const filteredWishlist = wishlist.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>My Wishlist - ShopHub</title>
        <meta name="description" content="Manage your wishlist" />
      </Head>

      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
                <span className="ml-2 px-2 py-1 bg-primary-100 text-primary-600 text-sm rounded-full">
                  {wishlist.length} items
                </span>
              </div>

              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search wishlist..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                {selectedItems.length > 0 && (
                  <button
                    onClick={moveToCart}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Move to Cart ({selectedItems.length})
                  </button>
                )}
                
                {wishlist.length > 0 && (
                  <button
                    onClick={clearWishlist}
                    className="text-red-600 hover:text-red-700 px-4 py-2 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {wishlist.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-600 mb-4">Your wishlist is empty</h2>
              <p className="text-gray-500 mb-8">Start adding items you love to your wishlist</p>
              <button
                onClick={() => router.push('/')}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700"
              >
                Start Shopping
              </button>
            </div>
          ) : filteredWishlist.length === 0 ? (
            <div className="text-center py-16">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-600 mb-2">No items found</h3>
              <p className="text-gray-500">Try adjusting your search terms</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Bulk Actions */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedItems.length === wishlist.length}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                  <label className="ml-2 text-sm font-medium">
                    Select All ({wishlist.length} items)
                  </label>
                </div>
                
                <p className="text-sm text-gray-500">
                  {selectedItems.length} selected
                </p>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredWishlist.map((product) => (
                  <div key={product._id} className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300">
                    <div className="relative">
                      <img
                        src={getMainImage(product)}
                        alt={product.name}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                      
                      {/* Checkbox */}
                      <div className="absolute top-2 left-2">
                        <input
                          type="checkbox"
                          checked={selectedItems.some(item => item._id === product._id)}
                          onChange={() => {
                            setSelectedItems(prev => 
                              prev.some(item => item._id === product._id)
                                ? prev.filter(item => item._id !== product._id)
                                : [...prev, product]
                            );
                          }}
                          className="rounded border-gray-300"
                        />
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromWishlist(product._id)}
                        className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>

                      {/* Sale Badge */}
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="absolute top-2 left-12 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
                          Sale
                        </span>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                      
                      <div className="flex items-center mb-2">
                        <div className="flex items-center">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span key={i} className="text-yellow-400">★</span>
                          ))}
                          <span className="ml-1 text-sm text-gray-500">({product.rating?.average || 0})</span>
                        </div>
                        <span className="ml-auto text-sm text-gray-500">{product.salesCount || 0} sold</span>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <span className="text-lg font-bold text-primary-600">
                            {formatPrice(product.price)}
                          </span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="ml-2 text-sm text-gray-500 line-through">
                              {formatPrice(product.originalPrice)}
                            </span>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-500">
                          {product.inventory?.quantity > 0 ? 
                            `${product.inventory.quantity} in stock` : 
                            'Out of stock'
                          }
                        </p>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => router.push(`/product/${product._id}`)}
                          className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 text-sm"
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => addToCart(product)}
                          disabled={product.inventory?.quantity === 0}
                          className="flex-1 bg-primary-600 text-white px-3 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                          <ShoppingCart className="w-4 h-4 mr-1" />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
