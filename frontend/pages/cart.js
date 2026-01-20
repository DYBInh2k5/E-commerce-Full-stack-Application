import { useState, useEffect } from 'react';
import Head from 'next/head';
import axios from 'axios';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { useRouter } from 'next/router';

const getMainImage = (item) => {
  if (item.product && item.product.images && item.product.images.length > 0) {
    const mainImage = item.product.images.find(img => img.isMain);
    return mainImage ? mainImage.url : item.product.images[0].url;
  }
  return item.image || '/placeholder-product.jpg';
};

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        // Fallback to localStorage cart
        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCart(localCart);
        setLoading(false);
        return;
      }

      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCart(response.data.cart);
    } catch (error) {
      console.error('Error fetching cart:', error);
      // Fallback to localStorage
      const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCart(localCart);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/update`, {
          productId,
          quantity: newQuantity
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Update localStorage cart
        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const item = localCart.find(item => item._id === productId);
        if (item) {
          item.quantity = newQuantity;
          localStorage.setItem('cart', JSON.stringify(localCart));
        }
      }
      
      await fetchCart();
      toast.success('Cart updated');
    } catch (error) {
      toast.error('Failed to update cart');
      console.error('Error updating cart:', error);
    } finally {
      setUpdating(false);
    }
  };

  const removeFromCart = async (productId) => {
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      if (token) {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/remove/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // Remove from localStorage cart
        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const updatedCart = localCart.filter(item => item._id !== productId);
        localStorage.setItem('cart', JSON.stringify(updatedCart));
      }
      
      await fetchCart();
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
      console.error('Error removing from cart:', error);
    } finally {
      setUpdating(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => {
      const price = item.product ? item.product.price : item.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const calculateTax = () => calculateSubtotal() * 0.1;
  const calculateShipping = () => calculateSubtotal() > 100 ? 0 : 10;
  const calculateTotal = () => calculateSubtotal() + calculateTax() + calculateShipping();

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    router.push('/checkout');
  };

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
        <title>Shopping Cart - ShopHub</title>
        <meta name="description" content="Review and manage your shopping cart" />
      </Head>

      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

          {cart.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-600 mb-2">Your cart is empty</h2>
              <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet</p>
              <button
                onClick={() => router.push('/')}
                className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors duration-200"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-semibold mb-6">Cart Items ({cart.length})</h2>
                  
                  <div className="space-y-4">
                    {cart.map((item) => (
                      <div key={item._id || item.product?._id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                        <img
                          src={getMainImage(item)}
                          alt={item.product?.name || item.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">
                            {item.product?.name || item.name}
                          </h3>
                          <p className="text-gray-500 text-sm">
                            {formatPrice(item.product?.price || item.price)} each
                          </p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item._id || item.product?._id, item.quantity - 1)}
                            disabled={updating}
                            className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-50"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id || item.product?._id, item.quantity + 1)}
                            disabled={updating}
                            className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-50"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold">
                            {formatPrice((item.product?.price || item.price) * item.quantity)}
                          </p>
                        </div>

                        <button
                          onClick={() => removeFromCart(item._id || item.product?._id)}
                          disabled={updating}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                  <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">{formatPrice(calculateSubtotal())}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax (10%)</span>
                      <span className="font-medium">{formatPrice(calculateTax())}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipping</span>
                      <span className="font-medium">
                        {calculateShipping() === 0 ? 'FREE' : formatPrice(calculateShipping())}
                      </span>
                    </div>
                    <div className="border-t pt-3">
                      <div className="flex justify-between text-lg font-semibold">
                        <span>Total</span>
                        <span className="text-primary-600">{formatPrice(calculateTotal())}</span>
                      </div>
                    </div>
                  </div>

                  {calculateSubtotal() < 100 && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-6">
                      <p className="text-sm text-green-800">
                        Add {formatPrice(100 - calculateSubtotal())} more for FREE shipping!
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleCheckout}
                    className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-medium flex items-center justify-center"
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>

                  <button
                    onClick={() => router.push('/')}
                    className="w-full mt-3 border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
