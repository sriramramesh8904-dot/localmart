import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Phone, 
  ArrowLeft, 
  Check, 
  AlertCircle,
  Filter
} from 'lucide-react';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const statuses = [
    { id: 'ALL', label: 'All Orders' },
    { id: 'CONFIRMED', label: 'Packed & Confirmed' },
    { id: 'SHIPPED', label: 'Out for Delivery' },
    { id: 'DELIVERED', label: 'Delivered' },
    { id: 'PENDING', label: 'Pending Payment' },
  ];

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = statusFilter === 'ALL' ? '/owner/orders' : `/owner/orders?status=${statusFilter}`;
      const res = await api.get(url);
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.warn('Backend loading, using demo store orders');
      const demoOrders = [
        {
          id: 101,
          trackingId: "ORD-849201",
          status: "CONFIRMED",
          createdAt: new Date().toISOString(),
          customerName: "Rahul Sharma",
          customerPhone: "9876543210",
          deliveryAddress: "Flat 402, Sunshine Heights, Near Green Park",
          totalAmount: 940.0,
          paymentMethod: "UPI",
          paymentStatus: "SUCCESS",
          items: [
            { id: 1, quantity: 2, productName: "Aashirvaad Shudh Chakki Atta (10 kg)", subtotal: 840.0 },
            { id: 2, quantity: 1, productName: "Fortune Sunflower Oil (1L)", subtotal: 100.0 }
          ]
        },
        {
          id: 102,
          trackingId: "ORD-519284",
          status: "SHIPPED",
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          customerName: "Sneha Patel",
          customerPhone: "9811223344",
          deliveryAddress: "B-12, Sector 5, Market Road",
          totalAmount: 385.0,
          paymentMethod: "UPI",
          paymentStatus: "SUCCESS",
          items: [
            { id: 3, quantity: 1, productName: "Daawat Rozana Super Basmati Rice (5 kg)", subtotal: 385.0 }
          ]
        }
      ];
      setOrders(statusFilter === 'ALL' ? demoOrders : demoOrders.filter(o => o.status === statusFilter));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.patch(`/owner/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        setSuccessMsg(`Order #${orderId} marked as ${newStatus}!`);
        fetchOrders();
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err) {
      console.warn('Backend unavailable, updating order locally for demo:', err);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      setSuccessMsg(`Order #${orderId} marked as ${newStatus} (Demo Mode)!`);
      setTimeout(() => setSuccessMsg(''), 3000);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div>
        <Link to="/owner/dashboard" className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-[#800020] space-x-1 mb-2">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
        <h1 className="text-2xl font-black text-gray-900">Manage Store Orders</h1>
        <p className="text-xs text-gray-500">Track incoming customer orders, dispatch packages, and update delivery statuses</p>
      </div>

      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3.5 rounded-xl text-xs font-bold flex items-center space-x-2">
          <Check className="w-4 h-4 text-green-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {statuses.map((tab) => (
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

      {loading ? (
        <div className="py-16">
          <LoadingSpinner text="Fetching your orders..." />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 space-y-3">
          <Package className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="font-bold text-gray-800 text-base">No Orders Found</h3>
          <p className="text-xs text-gray-400">There are currently no orders in status "{statusFilter}".</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4 hover:shadow-md transition"
            >
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-2">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs text-gray-400 font-semibold uppercase">Tracking ID</span>
                    <span className="text-base font-extrabold text-[#800020]">{order.trackingId}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      order.status === 'DELIVERED'
                        ? 'bg-green-100 text-green-800'
                        : order.status === 'SHIPPED'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Order Time: {new Date(order.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-xs text-gray-400 font-semibold block uppercase">Total Bill</span>
                  <div className="text-xl font-black text-gray-900">₹{Number(order.totalAmount).toFixed(2)}</div>
                  <span className="text-[10px] text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded">
                    {order.paymentMethod} • {order.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Customer & Address Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-gray-50 rounded-xl p-3.5 space-y-1">
                  <span className="font-bold text-gray-800 uppercase tracking-wide block mb-1">
                    Customer Details
                  </span>
                  <p className="text-gray-900 font-bold text-sm">{order.customerName}</p>
                  <p className="text-gray-600 flex items-center space-x-1">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    <span>Phone: {order.customerPhone || 'Not specified'}</span>
                  </p>
                  <p className="text-gray-600 flex items-center space-x-1">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <span>Delivery Address: {order.deliveryAddress}</span>
                  </p>
                </div>

                <div className="bg-gray-50 rounded-xl p-3.5 space-y-1">
                  <span className="font-bold text-gray-800 uppercase tracking-wide block mb-1">
                    Ordered Products ({order.items?.length || 0})
                  </span>
                  <div className="divide-y divide-gray-200/80 max-h-24 overflow-y-auto">
                    {order.items?.map((item) => (
                      <div key={item.id} className="py-1 flex justify-between">
                        <span className="text-gray-700">
                          <strong className="text-gray-900">{item.quantity}x</strong> {item.productName}
                        </span>
                        <span className="font-bold text-gray-900">₹{Number(item.subtotal).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status Action Workflow Buttons */}
              <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-500 font-semibold">Change Status:</span>
                  <select
                    value={order.status}
                    onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    disabled={updatingId === order.id}
                    className="border border-gray-300 rounded-lg px-2.5 py-1 text-xs font-semibold focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED (Packed)</option>
                    <option value="SHIPPED">SHIPPED (Out for Delivery)</option>
                    <option value="DELIVERED">DELIVERED</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2">
                  {order.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'SHIPPED')}
                      disabled={updatingId === order.id}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold transition flex items-center space-x-1.5 shadow"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Dispatch (Out for Delivery)</span>
                    </button>
                  )}

                  {order.status === 'SHIPPED' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'DELIVERED')}
                      disabled={updatingId === order.id}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl font-bold transition flex items-center space-x-1.5 shadow"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Mark Delivered</span>
                    </button>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
