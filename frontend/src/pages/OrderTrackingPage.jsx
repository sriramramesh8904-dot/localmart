import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Compass, 
  Search, 
  Store, 
  Phone, 
  MapPin, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  AlertCircle 
} from 'lucide-react';

export default function OrderTrackingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [trackingIdInput, setTrackingIdInput] = useState(initialId);
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialId) {
      handleTrack(initialId);
    }
  }, [initialId]);

  const handleTrack = async (idToSearch) => {
    const id = idToSearch || trackingIdInput;
    if (!id || !id.trim()) {
      setError('Please enter a valid tracking ID (e.g. ORD-12345)');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/public/order/track/${id.trim()}`);
      if (res.data.success) {
        setOrderData(res.data.data);
        setSearchParams({ id: id.trim() });
      } else {
        setError(res.data.message || 'Order not found');
        setOrderData(null);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'No order found with this tracking ID. Please verify and try again.');
      setOrderData(null);
    } finally {
      setLoading(false);
    }
  };

  const getStepStatus = (stepName) => {
    if (!orderData) return 'upcoming';
    const status = orderData.status; // PENDING, CONFIRMED, SHIPPED, DELIVERED

    const hierarchy = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
    const currentIdx = hierarchy.indexOf(status);
    const targetIdx = hierarchy.indexOf(stepName);

    if (currentIdx > targetIdx) return 'completed';
    if (currentIdx === targetIdx) return 'current';
    return 'upcoming';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-1.5 bg-blue-100 text-[#800020] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
          <Compass className="w-4 h-4" />
          <span>Real-time Order Tracker</span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900">Track Your Neighborhood Order</h1>
        <p className="text-xs sm:text-sm text-gray-500">
          Enter your unique tracking ID provided after UPI payment confirmation (e.g., ORD-739104)
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6 max-w-xl mx-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Enter Tracking ID (e.g. ORD-12345)"
              value={trackingIdInput}
              onChange={(e) => setTrackingIdInput(e.target.value.toUpperCase())}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold tracking-wider uppercase focus:ring-2 focus:ring-[#800020] focus:outline-none"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#800020] hover:bg-[#58081a] text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md transition disabled:bg-gray-400"
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-center space-x-1.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {loading && (
        <div className="py-12">
          <LoadingSpinner text="Locating your package in the local store pipeline..." />
        </div>
      )}

      {/* TRACKING TIMELINE RESULT */}
      {orderData && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden space-y-6 p-6 sm:p-8 animate-in fade-in duration-200">
          
          {/* Order Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
            <div>
              <span className="text-xs text-gray-500 font-semibold block uppercase">Tracking ID</span>
              <span className="text-2xl font-black text-[#800020]">{orderData.trackingId}</span>
              <p className="text-xs text-gray-500 mt-0.5">
                Placed on: {new Date(orderData.orderDate).toLocaleString('en-IN')}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-gray-500 font-semibold block uppercase">Current Status</span>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                orderData.status === 'DELIVERED'
                  ? 'bg-green-100 text-green-800'
                  : orderData.status === 'SHIPPED'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {orderData.status}
              </span>
            </div>
          </div>

          {/* Visual Progress Stepper (Flipkart Style) */}
          <div className="py-4">
            <div className="relative flex items-center justify-between max-w-2xl mx-auto px-4">
              
              {/* Step 1: Placed */}
              <div className="flex flex-col items-center relative z-10">
                <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center font-bold shadow-md">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2 text-center">Order Placed</span>
                <span className="text-[10px] text-green-600 font-medium">UPI Confirmed</span>
              </div>

              {/* Step 2: Confirmed / Packed */}
              <div className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md transition ${
                  getStepStatus('CONFIRMED') === 'completed' || getStepStatus('CONFIRMED') === 'current'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}>
                  <Package className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2 text-center">Shop Packed</span>
                <span className="text-[10px] text-gray-500">
                  {getStepStatus('CONFIRMED') === 'completed' || getStepStatus('CONFIRMED') === 'current' ? 'Verified' : 'Pending'}
                </span>
              </div>

              {/* Step 3: Shipped / Out for delivery */}
              <div className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md transition ${
                  getStepStatus('SHIPPED') === 'completed' || getStepStatus('SHIPPED') === 'current'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}>
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2 text-center">Out for Delivery</span>
                <span className="text-[10px] text-gray-500">Local Dispatch</span>
              </div>

              {/* Step 4: Delivered */}
              <div className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-md transition ${
                  getStepStatus('DELIVERED') === 'current' || getStepStatus('DELIVERED') === 'completed'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}>
                  <CheckCircle className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2 text-center">Delivered</span>
                <span className="text-[10px] text-gray-500">Doorstep</span>
              </div>

              {/* Progress Line */}
              <div className="absolute top-5 left-10 right-10 h-1 bg-gray-200 -z-0">
                <div
                  className="h-full bg-green-600 transition-all duration-500"
                  style={{
                    width:
                      orderData.status === 'DELIVERED'
                        ? '100%'
                        : orderData.status === 'SHIPPED'
                        ? '66%'
                        : orderData.status === 'CONFIRMED'
                        ? '33%'
                        : '0%',
                  }}
                />
              </div>

            </div>
          </div>

          {/* Local Shop Partner Card with Direct Calling */}
          <div className="bg-blue-50/70 border border-blue-200/60 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-blue-700 tracking-wider">
                Fulfilling Local Merchant
              </span>
              <h3 className="font-extrabold text-gray-900 text-base flex items-center space-x-1.5">
                <Store className="w-4 h-4 text-[#800020]" />
                <span>{orderData.shopName}</span>
              </h3>
              <p className="text-xs text-gray-600 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>{orderData.shopAddress}</span>
              </p>
            </div>

            {orderData.shopContactNumber && (
              <a
                href={`tel:${orderData.shopContactNumber}`}
                className="bg-white border border-blue-300 hover:bg-blue-100 text-[#800020] px-4 py-2 rounded-xl text-xs font-bold shadow-sm flex items-center space-x-1.5 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Shop: {orderData.shopContactNumber}</span>
              </a>
            )}
          </div>

          {/* Delivery & Items Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Delivery Details */}
            <div className="space-y-3 bg-gray-50 p-4 rounded-xl text-xs">
              <h4 className="font-bold text-gray-900 uppercase tracking-wide border-b border-gray-200 pb-2">
                Delivery Information
              </h4>
              <div className="space-y-1.5 text-gray-600">
                <div>
                  <strong className="text-gray-800">Customer:</strong> {orderData.customerName}
                </div>
                <div>
                  <strong className="text-gray-800">Address:</strong> {orderData.deliveryAddress}
                </div>
                <div>
                  <strong className="text-gray-800">Payment:</strong> {orderData.paymentMethod} ({orderData.paymentStatus})
                </div>
                <div>
                  <strong className="text-gray-800">Total Paid:</strong> <span className="font-bold text-[#800020]">₹{Number(orderData.totalAmount).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3 bg-gray-50 p-4 rounded-xl text-xs">
              <h4 className="font-bold text-gray-900 uppercase tracking-wide border-b border-gray-200 pb-2">
                Items in Package ({orderData.items?.length || 0})
              </h4>
              <div className="divide-y divide-gray-200/80 max-h-48 overflow-y-auto">
                {orderData.items?.map((item) => (
                  <div key={item.id} className="py-2 flex justify-between items-center">
                    <span className="text-gray-700 truncate pr-2">
                      <strong className="text-gray-900">{item.quantity}x</strong> {item.productName}
                    </span>
                    <span className="font-bold text-gray-900 flex-shrink-0">
                      ₹{Number(item.subtotal).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
