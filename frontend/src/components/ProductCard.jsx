import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Store, Check, AlertCircle } from 'lucide-react';

export default function ProductCard({ product }) {
  const { cart, addToCart } = useCart();

  const cartItem = cart.find((item) => item.id === product.id);
  const isInCart = !!cartItem;
  const isOutOfStock = product.stockQuantity <= 0;

  // Placeholder image if empty
  const displayImage = product.imageUrl && product.imageUrl.startsWith('http')
    ? product.imageUrl
    : product.imageUrl && product.imageUrl.startsWith('/uploads')
    ? product.imageUrl
    : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80';

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock) {
      addToCart(product, 1);
    }
  };

  // Simulated original MRP for Flipkart discount effect
  const originalPrice = Math.round(product.price * 1.18);
  const discountPercent = Math.round(((originalPrice - product.price) / originalPrice) * 100);

  return (
    <div className="bg-white rounded-lg border border-gray-200/80 hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group">
      <Link to={`/product/${product.id}`} className="block relative">
        {/* Product Image Container */}
        <div className="h-48 w-full bg-gray-50 flex items-center justify-center p-3 overflow-hidden relative">
          <img
            src={displayImage}
            alt={product.name}
            className="h-full w-full object-contain group-hover:scale-105 transition duration-300"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80';
            }}
          />
          {discountPercent > 0 && (
            <span className="absolute top-2 left-2 bg-green-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] flex items-center justify-center">
              <span className="bg-red-50 text-red-600 border border-red-200 text-xs font-bold px-2.5 py-1 rounded-full flex items-center">
                <AlertCircle className="w-3.5 h-3.5 mr-1" /> Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Shop Tag */}
          <div className="flex items-center text-[11px] text-gray-500 mb-1.5 truncate">
            <Store className="w-3 h-3 text-[#800020] mr-1 flex-shrink-0" />
            <span className="truncate font-medium">{product.shopName || 'Neighborhood Store'}</span>
          </div>

          {/* Product Name */}
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-[#800020] transition line-clamp-2 min-h-[40px] mb-2 leading-tight">
            {product.name}
          </h3>

          {/* Price Section */}
          <div className="flex items-baseline space-x-2 mt-auto pt-1">
            <span className="text-lg font-bold text-gray-900">₹{Number(product.price).toFixed(0)}</span>
            <span className="text-xs text-gray-400 line-through">₹{originalPrice}</span>
            <span className="text-xs font-semibold text-green-600">Save ₹{originalPrice - Math.round(product.price)}</span>
          </div>

          <div className="text-[11px] text-gray-500 mt-1 flex items-center justify-between">
            <span>Stock: {product.stockQuantity} left</span>
            <span className="text-green-700 font-medium">⚡ 30m delivery</span>
          </div>
        </div>
      </Link>

      {/* Action Button */}
      <div className="p-3 pt-0 border-t border-gray-100 bg-gray-50/50">
        <button
          onClick={handleAdd}
          disabled={isOutOfStock}
          className={`w-full py-2 px-3 rounded text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
            isOutOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : isInCart
              ? 'bg-green-600 hover:bg-green-700 text-white shadow-sm'
              : 'bg-[#ff9f00] hover:bg-[#f39700] text-gray-900 shadow-sm'
          }`}
        >
          {isInCart ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added ({cartItem.quantity})</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
