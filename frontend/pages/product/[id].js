import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { 
  ShoppingCart, 
  Heart, 
  Star, 
  Minus, 
  Plus, 
  Truck, 
  Shield, 
  RefreshCw,
  ChevronLeft,
  Share2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const getMainImage = (product) => {
  if (!product.images || product.images.length === 0) {
    return '/placeholder-product.jpg';
  }
  const mainImage = product.images.find(img => img.isMain);
  return mainImage ? mainImage.url : product.images[0].url;
};

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    if (id) {
      fetchProduct();
      fetchRelatedProducts();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async () => {
    try {
      if (product?.category) {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products?category=${product.category}&limit=4`
        );
        setRelatedProducts(response.data.products.filter(p => p._id !== id));
      }
    } catch (error) {
      console.error('Error fetching related products:', error);
    }
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item._id === product._id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        _id: product._id,
        name: product.name,
        price: product.price,
        image: getMainImage(product),
        quantity
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success('Added to cart!');
  };

  const addToWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    if (!wishlist.includes(product._id)) {
      wishlist.push(product._id);
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
      toast.success('Added to wishlist!');
    } else {
      toast.error('Already in wishlist');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-5 h-5 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-600 mb-4">Product not found</h2>
          <button
            onClick={() => router.push('/')}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{product.name} - ShopHub</title>
        <meta name="description" content={product.description} />
        <meta property="og:title" content={product.name} />
        <meta property="og:description" content={product.description} />
        <meta property="og:image" content={getMainImage(product)} />
      </Head>

      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50">
        {/* Breadcrumb */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <button
              onClick={() => router.back()}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-white rounded-lg overflow-hidden">
                <img
                  src={getMainImage(product) || '/placeholder-product.jpg'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.images?.slice(0, 4).map((image, index) => (
                  <div
                    key={index}
                    className="aspect-square bg-white rounded-lg overflow-hidden cursor-pointer hover:opacity-75"
                  >
                    <img
                      src={image.url}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="flex items-center">
                    {renderStars(product.rating.average)}
                    <span className="ml-2 text-sm text-gray-500">
                      {product.rating.average} ({product.rating.count} reviews)
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">SKU: {product.sku}</span>
                </div>
                
                <div className="flex items-center space-x-4 mb-6">
                  <span className="text-3xl font-bold text-primary-600">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-xl text-gray-500 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                  {product.inventory.quantity > 0 && product.inventory.quantity <= product.inventory.lowStockThreshold && (
                    <span className="text-sm text-orange-600 font-medium">
                      Only {product.inventory.quantity} left in stock!
                    </span>
                  )}
                </div>

                <p className="text-gray-600 mb-6">{product.description}</p>

                {/* Variants */}
                {product.variants && product.variants.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-medium mb-3">Options</h3>
                    <div className="space-y-3">
                      {product.variants.map((variant) => (
                        <div key={variant.name}>
                          <p className="text-sm text-gray-600 mb-2">{variant.name}</p>
                          <div className="flex flex-wrap gap-2">
                            {variant.options.map((option) => (
                              <button
                                key={option}
                                onClick={() => setSelectedVariant(option)}
                                className={`px-4 py-2 rounded-lg border ${
                                  selectedVariant === option
                                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                                    : 'border-gray-300 hover:border-gray-400'
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity and Actions */}
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 hover:bg-gray-100"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 py-2 font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 hover:bg-gray-100"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <button
                    onClick={addToCart}
                    disabled={!product.isInStock()}
                    className="flex-1 bg-primary-600 text-white py-3 px-6 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    {product.isInStock() ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                  
                  <button
                    onClick={addToWishlist}
                    className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <Heart className="w-5 h-5" />
                  </button>
                  
                  <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Features */}
                <div className="grid grid-cols-3 gap-4 py-6 border-t border-b">
                  <div className="text-center">
                    <Truck className="w-8 h-8 text-primary-600 mx-auto mb-2" />
                    <p className="text-sm font-medium">Free Shipping</p>
                    <p className="text-xs text-gray-500">On orders over $100</p>
                  </div>
                  <div className="text-center">
                    <Shield className="w-8 h-8 text-primary-600 mx-auto mb-2" />
                    <p className="text-sm font-medium">Secure Payment</p>
                    <p className="text-xs text-gray-500">SSL encrypted</p>
                  </div>
                  <div className="text-center">
                    <RefreshCw className="w-8 h-8 text-primary-600 mx-auto mb-2" />
                    <p className="text-sm font-medium">Easy Returns</p>
                    <p className="text-xs text-gray-500">30 days return</p>
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div>
                <div className="flex space-x-8 border-b">
                  {['description', 'reviews', 'shipping'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="py-6">
                  {activeTab === 'description' && (
                    <div className="prose max-w-none">
                      <p>{product.description}</p>
                      {product.dimensions && (
                        <div className="mt-4">
                          <h4 className="font-medium mb-2">Dimensions</h4>
                          <p className="text-sm text-gray-600">
                            {product.dimensions.length} x {product.dimensions.width} x {product.dimensions.height} {product.dimensions.unit}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center">
                          {renderStars(product.rating.average)}
                          <span className="ml-2 text-lg font-medium">{product.rating.average}</span>
                          <span className="ml-1 text-gray-500">({product.rating.count} reviews)</span>
                        </div>
                        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                          Write a review
                        </button>
                      </div>
                      
                      {product.reviews?.length > 0 ? (
                        <div className="space-y-4">
                          {product.reviews.map((review) => (
                            <div key={review._id} className="border-b pb-4">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center">
                                  {renderStars(review.rating)}
                                  <span className="ml-2 font-medium">{review.user?.name}</span>
                                </div>
                                <span className="text-sm text-gray-500">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-gray-600">{review.comment}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
                      )}
                    </div>
                  )}

                  {activeTab === 'shipping' && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Shipping Information</h4>
                        <p className="text-sm text-gray-600">
                          {product.shipping?.freeShipping ? 'Free shipping on this item' : `Shipping: ${formatPrice(product.shipping?.shippingCost || 10)}`}
                        </p>
                        <p className="text-sm text-gray-600">
                          Estimated delivery: {product.shipping?.estimatedDelivery || '5-7 business days'}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Return Policy</h4>
                        <p className="text-sm text-gray-600">
                          30-day return policy. Items must be unused and in original packaging.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold mb-8">Related Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <div
                    key={relatedProduct._id}
                    className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => router.push(`/product/${relatedProduct._id}`)}
                  >
                    <img
                      src={getMainImage(relatedProduct) || '/placeholder-product.jpg'}
                      alt={relatedProduct.name}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                    <div className="p-4">
                      <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">{relatedProduct.name}</h3>
                      <div className="flex items-center mb-2">
                        <div className="flex items-center">
                          {renderStars(relatedProduct.rating.average)}
                          <span className="ml-1 text-sm text-gray-500">({relatedProduct.rating.count})</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary-600">
                          {formatPrice(relatedProduct.price)}
                        </span>
                        <button className="p-2 hover:bg-gray-100 rounded-lg">
                          <ShoppingCart className="w-4 h-4" />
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
