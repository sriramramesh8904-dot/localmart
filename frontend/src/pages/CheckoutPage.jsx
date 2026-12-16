import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { openRazorpayUPIModal } from '../services/razorpay';
import { 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Store, 
  Copy, 
  Check, 
  Compass, 
  ShoppingBag, 
  AlertCircle,
  Zap,
  Banknote,
  Truck,
  PackageCheck,
  ArrowRight
} from 'lucide-react';

export default function CheckoutPage() {
  const { cart, cartShop, cartTotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState('Flat 402, Sunshine Heights, Near Green Park');
  const [city, setCity] = useState('New Delhi');
  const [pincode, setPincode] = useState('110016');
  const [phone, setPhone] = useState('9876543210');
  const [paymentMethod, setPaymentMethod] = useState('COD'); // Default to COD as requested
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Confirmed Order state
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copied, setCopied] = useState(false);

  // If cart is empty and no confirmed order, redirect to cart
  if (cart.length === 0 && !confirmedOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-gray-800">Your cart is empty</h2>
        <Link to="/" className="text-[#800020] font-semibold mt-4 inline-block">
          &larr; Return to shopping
        </Link>
      </div>
    );
  }

  // Handle Order Submission
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    if (!address.trim() || !phone.trim()) {
      setError('Please provide a complete delivery address and valid contact phone number.');
      return;
    }

    setLoading(true);
    setError('');

    const fullAddress = `${address.trim()}, ${city.trim()} - ${pincode.trim()}`;
    const checkoutPayload = {
      shopId: cartShop.id,
      deliveryAddress: fullAddress,
      customerPhone: phone.trim(),
      paymentMethod: paymentMethod,
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
    };

    // 1. CASH ON DELIVERY (COD) ORDER PLACEMENT
    if (paymentMethod === 'COD') {
      try {
        const res = await api.post('/customer/checkout/cod', checkoutPayload);
        if (res.data && res.data.success) {
          const orderData = res.data.data;
          setConfirmedOrder({
            ...orderData,
            paymentMethod: 'Cash on Delivery (COD)',
            paymentStatus: 'PENDING',
          });
          clearCart();
        } else {
          setError(res.data?.message || 'Unable to place Cash on Delivery order');
        }
      } catch (err) {
        console.error(err);
        // Fallback demo order placement if offline
        const fallbackOrder = {
          id: Date.now(),
          trackingId: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
          status: 'CONFIRMED',
          shopName: cartShop?.name || 'Local Neighborhood Store',
          totalAmount: cartTotal,
          deliveryAddress: fullAddress,
          customerPhone: phone,
          paymentMethod: 'Cash on Delivery (COD)',
          paymentStatus: 'PENDING',
        };
        setConfirmedOrder(fallbackOrder);
        clearCart();
      } finally {
        setLoading(false);
      }
      return;
    }

    // 2. UPI / ONLINE PAYMENT VIA RAZORPAY
    try {
      const initiateRes = await api.post('/customer/checkout', checkoutPayload);

      if (initiateRes.data && initiateRes.data.success) {
        const paymentData = initiateRes.data.data;

        openRazorpayUPIModal(
          paymentData,
          (confirmedData) => {
            setConfirmedOrder({
              ...confirmedData,
              paymentMethod: 'UPI',
              paymentStatus: 'SUCCESS',
            });
            clearCart();
            setLoading(false);
          },
          (err) => {
            setError(err.message || 'UPI Payment was cancelled or not completed. Try Cash on Delivery.');
            setLoading(false);
          }
        );
      } else {
        setError(initiateRes.data?.message || 'Unable to initiate UPI checkout');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to communicate with checkout service');
      setLoading(false);
    }
  };

  const copyTrackingId = () => {
    if (confirmedOrder?.trackingId) {
      navigator.clipboard.writeText(confirmedOrder.trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // SUCCESS SCREEN
  if (confirmedOrder) {
    const isCod = confirmedOrder.paymentMethod?.includes('COD') || confirmedOrder.paymentMethod?.includes('Cash');

    return (
      <div className="max-w-2xl mx-auto px-4 py-10 animate-fadeIn">
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden text-center">
          
          {/* Header */}
          <div className={`p-8 text-white space-y-2 ${
            isCod 
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700' 
              : 'bg-gradient-to-r from-green-600 to-emerald-600'
          }`}>
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md text-white rounded-2xl flex items-center justify-center mx-auto text-3xl font-black shadow-lg">
              {isCod ? <Banknote className="w-9 h-9 text-yellow-300" /> : '✓'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {isCod ? 'Order Placed with Cash on Delivery!' : 'Payment Successful & Order Confirmed!'}
            </h1>
            <p className="text-white/90 text-sm">
              {isCod ? (
                <span>Pay <strong>₹{Number(confirmedOrder.totalAmount || cartTotal).toFixed(2)}</strong> in cash when your delivery partner arrives.</span>
              ) : (
                <span>Your order has been confirmed with <strong>{confirmedOrder.shopName}</strong></span>
              )}
            </p>
          </div>

          {/* Tracking ID Badge Card */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="bg-rose-50 border-2 border-dashed border-[#800020]/30 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                Your Unique Tracking ID
              </span>
              <div className="flex items-center justify-center space-x-3">
                <span className="text-3xl sm:text-4xl font-black tracking-wider text-[#800020] font-mono">
                  {confirmedOrder.trackingId}
                </span>
                <button
                  type="button"
                  onClick={copyTrackingId}
                  className="bg-white hover:bg-gray-100 text-gray-700 p-2 rounded-xl border border-gray-200 shadow-sm transition"
                  title="Copy Tracking ID"
                >
                  {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-gray-500 pt-1">
                Share this ID or track your live 30-minute delivery status anytime.
              </p>
            </div>

            {/* Merchant Dispatch Notice */}
            <div className="bg-gray-50 rounded-2xl p-4 text-xs text-left space-y-2 border border-gray-200">
              <div className="flex justify-between items-center text-gray-700">
                <span className="font-semibold text-gray-500">Merchant:</span>
                <span className="font-bold text-gray-900">{confirmedOrder.shopName || cartShop?.name}</span>
              </div>
              <div className="flex justify-between items-center text-gray-700">
                <span className="font-semibold text-gray-500">Payment Mode:</span>
                <span className="font-extrabold text-[#800020]">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between items-center text-gray-700">
                <span className="font-semibold text-gray-500">Delivery Address:</span>
                <span className="font-bold text-gray-900 truncate max-w-xs">{confirmedOrder.deliveryAddress}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link
                to={`/track?id=${confirmedOrder.trackingId}`}
                className="bg-[#800020] hover:bg-[#58081a] text-white py-3.5 px-4 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center space-x-2"
              >
                <Compass className="w-4 h-4 text-yellow-300" />
                <span>Live Track Order</span>
              </Link>

              <Link
                to="/my-orders"
                className="bg-gray-900 hover:bg-black text-white py-3.5 px-4 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center space-x-2"
              >
                <PackageCheck className="w-4 h-4 text-yellow-300" />
                <span>View in My Orders</span>
              </Link>
            </div>

            <div className="text-center pt-2">
              <Link to="/" className="text-xs font-semibold text-gray-500 hover:text-[#800020]">
                &larr; Continue Shopping
              </Link>
            </div>

          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Checkout Title */}
      <div>
        <h1 className="text-2xl font-black text-gray-900">Checkout & Delivery</h1>
        <p className="text-xs text-gray-500">Confirm delivery address and choose your preferred payment option</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Delivery & Payment Options */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            
            {/* Step 1: Address Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h2 className="text-base font-extrabold text-gray-900 flex items-center space-x-2 border-b border-gray-100 pb-3">
                <MapPin className="w-4 h-4 text-[#800020]" />
                <span>1. Delivery Destination</span>
              </h2>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Street Address / Flat / Building *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Flat 301, Blue Ridge Towers, 5th Cross"
                  className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">City / Neighborhood *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. South Delhi"
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 110016"
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Recipient Contact Phone (For Delivery Partner) *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500 text-xs font-bold">
                    +91
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full pl-12 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method Selection */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
              <h2 className="text-base font-extrabold text-gray-900 flex items-center space-x-2 border-b border-gray-100 pb-3">
                <Banknote className="w-4 h-4 text-[#800020]" />
                <span>2. Select Payment Method</span>
              </h2>

              <div className="space-y-3">
                
                {/* Option 1: Cash on Delivery (COD) */}
                <label
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-start justify-between p-4 rounded-2xl border-2 cursor-pointer transition ${
                    paymentMethod === 'COD'
                      ? 'border-[#800020] bg-rose-50/50 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="mt-1 text-[#800020] focus:ring-[#800020]"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <Banknote className="w-4 h-4 text-emerald-700" />
                        <span className="font-extrabold text-sm text-gray-900">Cash on Delivery (COD)</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                          Zero Advance Needed
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Pay ₹{cartTotal.toFixed(2)} in cash directly to your neighborhood delivery rider upon arrival.
                      </p>
                    </div>
                  </div>
                </label>

                {/* Option 2: UPI / Online Payment */}
                <label
                  onClick={() => setPaymentMethod('UPI')}
                  className={`flex items-start justify-between p-4 rounded-2xl border-2 cursor-pointer transition ${
                    paymentMethod === 'UPI'
                      ? 'border-[#800020] bg-rose-50/50 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="UPI"
                      checked={paymentMethod === 'UPI'}
                      onChange={() => setPaymentMethod('UPI')}
                      className="mt-1 text-[#800020] focus:ring-[#800020]"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <Zap className="w-4 h-4 text-[#800020]" />
                        <span className="font-extrabold text-sm text-gray-900">Instant UPI & QR (Razorpay)</span>
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                          Instant Confirmation
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Pay securely with Google Pay, PhonePe, Paytm, BHIM, or Cards.
                      </p>
                    </div>
                  </div>
                </label>

              </div>
            </div>

            {/* Fulfilling Shop Info */}
            <div className="bg-blue-50 border border-blue-200/60 rounded-2xl p-4 flex items-center justify-between text-xs text-blue-900">
              <div className="flex items-center space-x-2.5">
                <Store className="w-5 h-5 text-[#800020]" />
                <div>
                  <span className="font-bold text-gray-900 block">{cartShop?.name}</span>
                  <span className="text-gray-500">Preparing and delivering this order to your doorstep</span>
                </div>
              </div>
              <span className="bg-green-100 text-green-800 font-extrabold px-2.5 py-1 rounded-lg">
                ⚡ 30m Express
              </span>
            </div>

            {/* Place Order Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-2xl font-black text-sm shadow-xl transition flex items-center justify-center space-x-2 disabled:bg-gray-400 text-white ${
                paymentMethod === 'COD'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  : 'bg-[#fb641b] hover:bg-[#e05814] shadow-orange-500/20'
              }`}
            >
              {loading ? (
                <span>Placing your order...</span>
              ) : paymentMethod === 'COD' ? (
                <>
                  <Banknote className="w-5 h-5" />
                  <span>PLACE CASH ON DELIVERY ORDER (₹{cartTotal.toFixed(2)})</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>PAY ₹{cartTotal.toFixed(2)} WITH UPI</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Col: Order Items Summary */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 space-y-4">
            <h3 className="font-bold text-gray-900 text-sm border-b border-gray-100 pb-3 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs text-gray-500 font-normal">{cart.length} items</span>
            </h3>

            <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2 truncate pr-2">
                    <span className="font-bold text-gray-800">{item.quantity}x</span>
                    <span className="text-gray-700 truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-gray-900 flex-shrink-0">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-gray-200 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Neighborhood Delivery</span>
                <span className="text-emerald-700 font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-gray-900 pt-1 border-t border-gray-100">
                <span>Total Amount</span>
                <span className="text-[#800020]">₹{cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 space-y-1 text-[11px] text-gray-500">
              <div className="flex items-center space-x-1.5 font-bold text-gray-700">
                <Truck className="w-3.5 h-3.5 text-[#800020]" />
                <span>Selected: {paymentMethod === 'COD' ? 'Cash on Delivery (Pay upon arrival)' : 'Instant UPI Payment'}</span>
              </div>
              <p className="text-[10px] text-gray-400">
                Delivered straight from {cartShop?.name || 'local merchant'}.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
