import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Store, ShieldCheck, Zap } from 'lucide-react';

export default function CartPage() {
  const { cart, cartShop, cartCount, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  // MRP calculation for Flipkart discount display
  const totalMrp = Math.round(cartTotal * 1.18);
  const totalDiscount = totalMrp - Math.round(cartTotal);

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 space-y-4">
          <div className="w-20 h-20 bg-blue-50 text-[#800020] rounded-full flex items-center justify-center mx-auto text-3xl">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Your Cart is Empty!</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Explore daily essentials and items from your favorite neighborhood stores with fast 30-min delivery.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center space-x-2 bg-[#800020] hover:bg-[#58081a] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition"
            >
              <span>Start Shopping Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Active Shop Notification */}
      {cartShop && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-center justify-between text-xs text-blue-900">
          <div className="flex items-center space-x-2">
            <Store className="w-4 h-4 text-[#800020]" />
            <span>Fulfilling Store: <strong className="font-bold text-gray-900">{cartShop.name}</strong></span>
          </div>
          <button
            onClick={clearCart}
            className="text-red-600 hover:text-red-700 font-semibold hover:underline"
          >
            Clear Cart
          </button>
        </div>
      )}

      {/* Flipkart 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/80 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900 text-base">Shopping Cart ({cartCount} items)</h2>
              <span className="text-xs text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded">
                ⚡ 30-Min Delivery
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {cart.map((item) => {
                const itemMrp = Math.round(item.price * 1.18);
                const displayImage = item.imageUrl && item.imageUrl.startsWith('http')
                  ? item.imageUrl
                  : item.imageUrl && item.imageUrl.startsWith('/uploads')
                  ? item.imageUrl
                  : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80';

                return (
                  <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Image & Title */}
                    <div className="flex items-center space-x-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-lg border border-gray-100 p-2 flex items-center justify-center flex-shrink-0">
                        <img
                          src={displayImage}
                          alt={item.name}
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80';
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-gray-900 text-sm hover:text-[#800020] transition">
                          <Link to={`/product/${item.id}`}>{item.name}</Link>
                        </h3>
                        <div className="flex items-baseline space-x-2">
                          <span className="font-extrabold text-gray-900 text-base">₹{Number(item.price).toFixed(2)}</span>
                          <span className="text-xs text-gray-400 line-through">₹{itemMrp}</span>
                          <span className="text-xs font-bold text-green-600">Save ₹{itemMrp - Math.round(item.price)}</span>
                        </div>
                        <span className="text-[11px] text-gray-500 block">Sold by: {item.shopName}</span>
                      </div>
                    </div>

                    {/* Quantity Controls & Remove */}
                    <div className="flex items-center space-x-4 self-end sm:self-center">
                      <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 hover:bg-gray-100 text-gray-600 transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-gray-800">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 hover:bg-gray-100 text-gray-600 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-red-600 p-1.5 transition"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <Link to="/" className="text-xs font-bold text-[#800020] hover:underline">
                &larr; Add more items
              </Link>
              <button
                onClick={() => navigate('/checkout')}
                className="bg-[#fb641b] hover:bg-[#e05814] text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center space-x-1.5"
              >
                <span>PLACE ORDER</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Flipkart Price Details Card */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200/80 p-5 space-y-4 sticky top-24">
            <h3 className="font-bold text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100 pb-3">
              Price Details
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Price ({cartCount} items)</span>
                <span>₹{totalMrp.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-green-700 font-semibold">
                <span>Discount</span>
                <span>- ₹{totalDiscount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Delivery Charges</span>
                <span className="text-green-700 font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Platform Convenience Fee</span>
                <span className="text-green-700 font-bold">FREE</span>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between text-base font-black text-gray-900">
                <span>Total Amount</span>
                <span className="text-[#800020]">₹{cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="p-3 bg-green-50 rounded-lg text-xs font-bold text-green-800 text-center">
              You will save ₹{totalDiscount.toFixed(2)} on this order
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-[#fb641b] hover:bg-[#e05814] text-white py-3 rounded-xl font-black text-sm shadow-lg shadow-orange-500/20 transition flex items-center justify-center space-x-2"
            >
              <Zap className="w-4 h-4" />
              <span>PROCEED TO UPI CHECKOUT</span>
            </button>

            <div className="flex items-center justify-center space-x-1.5 text-[11px] text-gray-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>Safe and Secure Payments via Razorpay UPI</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
