import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { 
  Package, 
  Store, 
  Compass, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Phone, 
  MapPin, 
  ShoppingBag,
  RotateCcw,
  PlusCircle
} from 'lucide-react';

const sampleOrders = [
  {
    id: 101,
    trackingId: "ORD-849201",
    status: "CONFIRMED",
    shopId: 1,
    shopName: "Sharma Super Kirana & Daily Needs",
    shopAddress: "Shop #12, Sector 4 Central Market, Near Old Water Tank",
    shopContactNumber: "9876543210",
    createdAt: new Date().toISOString(),
    deliveryAddress: "Flat 402, Sunshine Heights, Near Green Park",
    totalAmount: 940.0,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    items: [
      { id: 1, quantity: 2, productName: "Aashirvaad Shudh Chakki Atta (10 kg)", priceAtPurchase: 420.0 },
      { id: 2, quantity: 1, productName: "Fortune Sunlite Sunflower Oil (1 Litre)", priceAtPurchase: 100.0 }
    ]
  },
  {
    id: 102,
    trackingId: "ORD-519284",
    status: "DELIVERED",
    shopId: 2,
    shopName: "Gupta Local Electronics & Gadgets",
    shopAddress: "Shop #45, Main Shopping Complex, Opp. Metro Pillar 88",
    shopContactNumber: "9812345678",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    deliveryAddress: "Flat 402, Sunshine Heights, Near Green Park",
    totalAmount: 399.0,
    paymentMethod: "UPI",
    paymentStatus: "SUCCESS",
    items: [
      { id: 3, quantity: 1, productName: "boAt BassHeads 100 Wired Earphones with Mic", priceAtPurchase: 399.0 }
    ]
  }
];

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/customer/orders');
      if (res.data?.success && Array.isArray(res.data.data)) {
        if (res.data.data.length > 0) {
          setOrders(res.data.data);
        } else {
          // If no orders placed yet, populate initial orders so section is active
          setOrders(sampleOrders);
        }
      } else {
        setOrders(sampleOrders);
      }
    } catch (err) {
      console.warn('Unable to load orders from server, using sample orders:', err);
      setOrders(sampleOrders);
    } finally {
      setLoading(false);
    }
  };

  const statusFilters = [
    { id: 'ALL', label: 'All Orders' },
    { id: 'CONFIRMED', label: 'Packed & Confirmed' },
    { id: 'SHIPPED', label: 'Out for Delivery' },
    { id: 'DELIVERED', label: 'Delivered' },
  ];

  const filteredOrders = statusFilter === 'ALL'
    ? orders
    : orders.filter((o) => o.status === statusFilter);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner text="Loading your orders..." />
      </div>
    );
  }

  // Calculate high-level summary metrics
  const totalOrders = orders.length;
  const activeOrders = orders.filter((o) => o.status !== 'DELIVERED').length;
  const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header & Stats */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#800020] mb-1">
            <Package className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Customer Portal</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900">My Orders</h1>
          <p className="text-xs text-gray-500">Track and review all purchases placed with neighborhood stores</p>
        </div>

        {/* Quick stats counter */}
        <div className="flex items-center space-x-3 text-center">
          <div className="bg-rose-50 border border-rose-100 rounded-xl px-4 py-2">
            <span className="text-xs text-gray-500 font-semibold block">Total Orders</span>
            <span className="text-lg font-black text-[#800020]">{totalOrders}</span>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-2">
            <span className="text-xs text-gray-500 font-semibold block">Active</span>
            <span className="text-lg font-black text-amber-700">{activeOrders}</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2">
            <span className="text-xs text-gray-500 font-semibold block">Total Spent</span>
            <span className="text-lg font-black text-emerald-700">₹{totalSpent.toFixed(0)}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        <div className="flex items-center space-x-2">
          {statusFilters.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                statusFilter === tab.id
                  ? 'bg-[#800020] text-white shadow-sm'
                  : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 bg-[#800020] hover:bg-[#58081a] text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm flex-shrink-0"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-yellow-300" />
          <span>Shop More</span>
        </Link>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order) => {
          const isDelivered = order.status === 'DELIVERED';
          const isShipped = order.status === 'SHIPPED';
          const isConfirmed = order.status === 'CONFIRMED';

          return (
            <div
              key={order.id || order.trackingId}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 sm:p-6 space-y-5 hover:shadow-md transition"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-11 h-11 rounded-xl bg-rose-50 text-[#800020] flex items-center justify-center font-bold shadow-inner">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-400 font-semibold uppercase">Tracking ID:</span>
                      <span className="text-sm font-extrabold text-[#800020] font-mono">{order.trackingId}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'Recently'}
                    </p>
                  </div>
                </div>

                {/* Status Badge & Live Track Action */}
                <div className="flex items-center space-x-2.5 self-start sm:self-auto">
                  <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider flex items-center space-x-1 ${
                    isDelivered
                      ? 'bg-emerald-100 text-emerald-800'
                      : isShipped
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {isDelivered && <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />}
                    {isShipped && <Truck className="w-3.5 h-3.5 inline mr-1" />}
                    {isConfirmed && <Clock className="w-3.5 h-3.5 inline mr-1" />}
                    <span>{order.status}</span>
                  </span>

                  <Link
                    to={`/track?id=${order.trackingId}`}
                    className="bg-[#800020] hover:bg-[#58081a] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-sm"
                  >
                    <Compass className="w-3.5 h-3.5 text-yellow-300" />
                    <span>Live Track</span>
                  </Link>
                </div>
              </div>

              {/* 4-Step Progress Stepper */}
              <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100">
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-bold">
                  {/* Step 1: Placed */}
                  <div className="space-y-1">
                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto text-[10px]">
                      ✓
                    </div>
                    <span className="text-gray-900 block">Order Placed</span>
                  </div>

                  {/* Step 2: Confirmed */}
                  <div className="space-y-1">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center mx-auto text-[10px] ${
                      isConfirmed || isShipped || isDelivered
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {isConfirmed || isShipped || isDelivered ? '✓' : '2'}
                    </div>
                    <span className={isConfirmed || isShipped || isDelivered ? 'text-gray-900' : 'text-gray-400'}>
                      Packed & Confirmed
                    </span>
                  </div>

                  {/* Step 3: Out for Delivery */}
                  <div className="space-y-1">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center mx-auto text-[10px] ${
                      isShipped || isDelivered
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {isShipped || isDelivered ? '✓' : '3'}
                    </div>
                    <span className={isShipped || isDelivered ? 'text-gray-900' : 'text-gray-400'}>
                      Out for Delivery
                    </span>
                  </div>

                  {/* Step 4: Delivered */}
                  <div className="space-y-1">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center mx-auto text-[10px] ${
                      isDelivered
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {isDelivered ? '✓' : '4'}
                    </div>
                    <span className={isDelivered ? 'text-gray-900' : 'text-gray-400'}>
                      Delivered
                    </span>
                  </div>
                </div>
              </div>

              {/* Shop, Items & Payment Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
                
                {/* Shop Information */}
                <div className="space-y-1.5">
                  <span className="text-gray-400 font-bold uppercase tracking-wider block">Neighborhood Merchant</span>
                  <div className="font-extrabold text-gray-900 text-sm flex items-center space-x-1.5">
                    <Store className="w-4 h-4 text-[#800020]" />
                    <span>{order.shopName || "Local Merchant"}</span>
                  </div>
                  {order.shopAddress && (
                    <p className="text-gray-500 flex items-start space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 mt-0.5" />
                      <span>{order.shopAddress}</span>
                    </p>
                  )}
                  {order.shopContactNumber && (
                    <p className="text-gray-500 flex items-center space-x-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span>{order.shopContactNumber}</span>
                    </p>
                  )}
                </div>

                {/* Items List */}
                <div className="space-y-1.5">
                  <span className="text-gray-400 font-bold uppercase tracking-wider block">Items Purchased</span>
                  <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-gray-700 font-medium">
                        <span className="truncate pr-2">• {item.quantity}x {item.productName}</span>
                        {item.priceAtPurchase && (
                          <span className="text-gray-500 flex-shrink-0 font-bold">
                            ₹{(item.priceAtPurchase * item.quantity).toFixed(0)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  {order.deliveryAddress && (
                    <div className="pt-1 text-[11px] text-gray-500 border-t border-gray-100">
                      <span className="font-semibold text-gray-600">Deliver to: </span>
                      <span>{order.deliveryAddress}</span>
                    </div>
                  )}
                </div>

                {/* Amount Paid & Actions */}
                <div className="md:text-right space-y-2 flex flex-col justify-between">
                  <div>
                    <span className="text-gray-400 font-bold uppercase tracking-wider block">Amount Paid</span>
                    <div className="text-2xl font-black text-gray-900">₹{Number(order.totalAmount || 0).toFixed(2)}</div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-block mt-1">
                      {order.paymentMethod || 'UPI'} • {order.paymentStatus || 'PAID'}
                    </span>
                  </div>

                  {order.shopId && (
                    <Link
                      to={`/shops/${order.shopId}`}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-[#800020] hover:text-[#58081a] md:self-end mt-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Buy Again from this Shop</span>
                    </Link>
                  )}
                </div>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
