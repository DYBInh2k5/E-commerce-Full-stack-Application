import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { 
  ShoppingCart, 
  CreditCard, 
  Truck, 
  Shield, 
  ChevronRight,
  User,
  MapPin,
  Phone,
  Mail
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Checkout() {
  const router = useRouter();
  
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState(1);
  const [paymentMethods, setPaymentMethods] = useState([]);
  
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States'
  });
  
  const [billingAddress, setBillingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States'
  });
  
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cod');
  const [contactInfo, setContactInfo] = useState({
    email: '',
    phone: ''
  });

  useEffect(() => {
    fetchCart();
    fetchPaymentMethods();
    loadUserInfo();
  }, []);

  const fetchCart = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/cart`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCart(response.data.cart);
      } else {
        // Fallback to localStorage
        const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCart(localCart);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      const localCart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCart(localCart);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/payments/methods`);
      setPaymentMethods(response.data.paymentMethods);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const loadUserInfo = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.email) {
      setContactInfo(prev => ({ ...prev, email: user.email }));
    }
    if (user.phone) {
      setContactInfo(prev => ({ ...prev, phone: user.phone }));
    }
    if (user.addresses && user.addresses.length > 0) {
      const defaultAddress = user.addresses.find(addr => addr.isDefault) || user.addresses[0];
      if (defaultAddress) {
        setShippingAddress({
          street: defaultAddress.street || '',
          city: defaultAddress.city || '',
          state: defaultAddress.state || '',
          zipCode: defaultAddress.zipCode || '',
          country: defaultAddress.country || 'United States'
        });
      }
    }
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

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const validateStep1 = () => {
    if (!contactInfo.email || !contactInfo.phone) {
      toast.error('Please fill in all contact information');
      return false;
    }
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode) {
      toast.error('Please fill in all shipping address fields');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!sameAsShipping && (!billingAddress.street || !billingAddress.city || !billingAddress.state || !billingAddress.zipCode)) {
      toast.error('Please fill in all billing address fields');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setProcessing(true);
    try {
      const token = localStorage.getItem('token');
      const orderData = {
        items: cart.map(item => ({
          product: item.product?._id || item._id,
          quantity: item.quantity
        })),
        shippingAddress,
        billingAddress: sameAsShipping ? shippingAddress : billingAddress,
        paymentMethod: selectedPaymentMethod,
        contactInfo
      };

      let response;
      if (token) {
        response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, orderData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        // For guest checkout, you might need a different endpoint
        response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, orderData);
      }

      const order = response.data.order;

      // Handle payment based on method
      if (selectedPaymentMethod === 'cod') {
        await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/payments/cod/confirm`, {
          orderId: order._id
        });
        toast.success('Order placed successfully!');
        router.push(`/order-success/${order._id}`);
      } else if (selectedPaymentMethod === 'stripe') {
        const stripeResponse = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/payments/stripe/create-intent`, {
          orderId: order._id
        });
        // Redirect to Stripe payment page
        // You would integrate Stripe Elements here
        toast.success('Redirecting to payment...');
      } else if (selectedPaymentMethod === 'paypal') {
        const paypalResponse = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/payments/paypal/create-order`, {
          orderId: order._id
        });
        // Redirect to PayPal
        toast.success('Redirecting to PayPal...');
      }

    } catch (error) {
      console.error('Error placing order:', error);
      toast.error(error.response?.data?.message || 'Failed to place order');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-600 mb-4">Your cart is empty</h2>
          <button
            onClick={() => router.push('/')}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Checkout - ShopHub</title>
        <meta name="description" content="Complete your purchase" />
      </Head>

      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50">
        {/* Progress Steps */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-center space-x-4">
              {[1, 2, 3].map((stepNumber) => (
                <div key={stepNumber} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= stepNumber ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {stepNumber}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    step >= stepNumber ? 'text-primary-600' : 'text-gray-500'
                  }`}>
                    {stepNumber === 1 ? 'Contact & Shipping' : stepNumber === 2 ? 'Billing & Payment' : 'Review & Place Order'}
                  </span>
                  {stepNumber < 3 && (
                    <ChevronRight className="w-5 h-5 text-gray-400 ml-4" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {step === 1 && (
                <div className="space-y-6">
                  {/* Contact Information */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                      <User className="w-5 h-5 mr-2" />
                      Contact Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          value={contactInfo.email}
                          onChange={(e) => setContactInfo(prev => ({ ...prev, email: e.target.value }))}
                          className="input-field"
                          placeholder="your@email.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                        <input
                          type="tel"
                          value={contactInfo.phone}
                          onChange={(e) => setContactInfo(prev => ({ ...prev, phone: e.target.value }))}
                          className="input-field"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                      <MapPin className="w-5 h-5 mr-2" />
                      Shipping Address
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                        <input
                          type="text"
                          value={shippingAddress.street}
                          onChange={(e) => setShippingAddress(prev => ({ ...prev, street: e.target.value }))}
                          className="input-field"
                          placeholder="123 Main St"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                          <input
                            type="text"
                            value={shippingAddress.city}
                            onChange={(e) => setShippingAddress(prev => ({ ...prev, city: e.target.value }))}
                            className="input-field"
                            placeholder="New York"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                          <input
                            type="text"
                            value={shippingAddress.state}
                            onChange={(e) => setShippingAddress(prev => ({ ...prev, state: e.target.value }))}
                            className="input-field"
                            placeholder="NY"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                          <input
                            type="text"
                            value={shippingAddress.zipCode}
                            onChange={(e) => setShippingAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                            className="input-field"
                            placeholder="10001"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                        <select
                          value={shippingAddress.country}
                          onChange={(e) => setShippingAddress(prev => ({ ...prev, country: e.target.value }))}
                          className="input-field"
                        >
                          <option value="United States">United States</option>
                          <option value="Canada">Canada</option>
                          <option value="United Kingdom">United Kingdom</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleNextStep}
                    className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-medium"
                  >
                    Continue to Billing
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  {/* Billing Address */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                      <CreditCard className="w-5 h-5 mr-2" />
                      Billing Address
                    </h2>
                    <div className="mb-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={sameAsShipping}
                          onChange={(e) => setSameAsShipping(e.target.checked)}
                          className="mr-2"
                        />
                        <span className="text-sm">Same as shipping address</span>
                      </label>
                    </div>
                    
                    {!sameAsShipping && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                          <input
                            type="text"
                            value={billingAddress.street}
                            onChange={(e) => setBillingAddress(prev => ({ ...prev, street: e.target.value }))}
                            className="input-field"
                            placeholder="123 Main St"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                            <input
                              type="text"
                              value={billingAddress.city}
                              onChange={(e) => setBillingAddress(prev => ({ ...prev, city: e.target.value }))}
                              className="input-field"
                              placeholder="New York"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                            <input
                              type="text"
                              value={billingAddress.state}
                              onChange={(e) => setBillingAddress(prev => ({ ...prev, state: e.target.value }))}
                              className="input-field"
                              placeholder="NY"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                            <input
                              type="text"
                              value={billingAddress.zipCode}
                              onChange={(e) => setBillingAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                              className="input-field"
                              placeholder="10001"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payment Method */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold mb-4 flex items-center">
                      <CreditCard className="w-5 h-5 mr-2" />
                      Payment Method
                    </h2>
                    <div className="space-y-3">
                      {paymentMethods.map((method) => (
                        <label key={method.id} className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                          <input
                            type="radio"
                            name="payment"
                            value={method.id}
                            checked={selectedPaymentMethod === method.id}
                            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                            className="mr-3"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{method.name}</p>
                            <p className="text-sm text-gray-500">{method.description}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-medium"
                    >
                      Review Order
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  {/* Order Review */}
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h2 className="text-lg font-semibold mb-4">Order Review</h2>
                    
                    {/* Contact & Shipping Info */}
                    <div className="mb-6 pb-6 border-b">
                      <h3 className="font-medium mb-2">Contact Information</h3>
                      <p className="text-sm text-gray-600">{contactInfo.email}</p>
                      <p className="text-sm text-gray-600">{contactInfo.phone}</p>
                    </div>

                    <div className="mb-6 pb-6 border-b">
                      <h3 className="font-medium mb-2">Shipping Address</h3>
                      <p className="text-sm text-gray-600">{shippingAddress.street}</p>
                      <p className="text-sm text-gray-600">
                        {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}
                      </p>
                      <p className="text-sm text-gray-600">{shippingAddress.country}</p>
                    </div>

                    {!sameAsShipping && (
                      <div className="mb-6 pb-6 border-b">
                        <h3 className="font-medium mb-2">Billing Address</h3>
                        <p className="text-sm text-gray-600">{billingAddress.street}</p>
                        <p className="text-sm text-gray-600">
                          {billingAddress.city}, {billingAddress.state} {billingAddress.zipCode}
                        </p>
                        <p className="text-sm text-gray-600">{billingAddress.country}</p>
                      </div>
                    )}

                    <div className="mb-6 pb-6 border-b">
                      <h3 className="font-medium mb-2">Payment Method</h3>
                      <p className="text-sm text-gray-600">
                        {paymentMethods.find(m => m.id === selectedPaymentMethod)?.name}
                      </p>
                    </div>

                    {/* Order Items */}
                    <div>
                      <h3 className="font-medium mb-4">Order Items</h3>
                      <div className="space-y-3">
                        {cart.map((item) => (
                          <div key={item._id || item.product?._id} className="flex items-center space-x-4">
                            <img
                              src={item.product?.getMainImage?.() || item.image || '/placeholder-product.jpg'}
                              alt={item.product?.name || item.name}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                            <div className="flex-1">
                              <p className="font-medium">{item.product?.name || item.name}</p>
                              <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                            </div>
                            <p className="font-medium">
                              {formatPrice((item.product?.price || item.price) * item.quantity)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setStep(2)}
                      className="flex-1 border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors duration-200 font-medium"
                    >
                      Back
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={processing}
                      className="flex-1 bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 transition-colors duration-200 font-medium disabled:opacity-50"
                    >
                      {processing ? (
                        <div className="spinner w-5 h-5 mx-auto"></div>
                      ) : (
                        'Place Order'
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                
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

                {/* Security badges */}
                <div className="border-t pt-4">
                  <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                    <Shield className="w-5 h-5" />
                    <span>Secure Checkout</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
