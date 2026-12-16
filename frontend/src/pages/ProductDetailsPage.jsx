import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { Store, ShieldCheck, Zap, ArrowLeft, Plus, Minus, ShoppingCart, Check, MapPin, Phone } from 'lucide-react';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api.get(`/public/products/${id}`)
      .then((res) => {
        if (res.data.success) {
          setProduct(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner text="Loading product details..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-gray-800">Product not found</h2>
        <Link to="/" className="text-[#800020] font-semibold mt-4 inline-block">
          &larr; Back to catalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stockQuantity <= 0;
  const originalPrice = Math.round(product.price * 1.18);
  const discountPercent = Math.round(((originalPrice - product.price) / originalPrice) * 100);

  const displayImage = product.imageUrl && product.imageUrl.startsWith('http')
    ? product.imageUrl
    : product.imageUrl && product.imageUrl.startsWith('/uploads')
    ? product.imageUrl
    : 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      addToCart(product, quantity);
    }
  };

  const handleBuyNow = () => {
    if (!isOutOfStock) {
      const added = addToCart(product, quantity);
      if (added !== false) {
        navigate('/checkout');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Breadcrumb */}
      <Link to="/" className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-[#800020] space-x-1">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to all products</span>
      </Link>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* Left Column: Product Image */}
        <div className="flex flex-col items-center">
          <div className="w-full h-80 sm:h-96 bg-gray-50 rounded-xl border border-gray-200/60 p-6 flex items-center justify-center overflow-hidden">
            <img
              src={displayImage}
              alt={product.name}
              className="max-h-full max-w-full object-contain hover:scale-105 transition duration-300"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 w-full mt-6">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`py-3.5 px-4 rounded-xl font-bold flex items-center justify-center space-x-2 text-sm shadow-md transition ${
                isOutOfStock
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#ff9f00] hover:bg-[#e68e00] text-gray-900'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>
            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`py-3.5 px-4 rounded-xl font-bold flex items-center justify-center space-x-2 text-sm shadow-md transition ${
                isOutOfStock
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-[#fb641b] hover:bg-[#e05814] text-white shadow-orange-500/20'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Buy Now (UPI)</span>
            </button>
          </div>
        </div>

        {/* Right Column: Product Specs & Shop Info */}
        <div className="space-y-6">
          <div>
            <div className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded mb-2">
              <Store className="w-3.5 h-3.5" />
              <span>Sold by: {product.shopName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug">
              {product.name}
            </h1>
          </div>

          {/* Pricing Box */}
          <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-1">
            <div className="flex items-baseline space-x-3">
              <span className="text-3xl font-black text-gray-900">₹{Number(product.price).toFixed(2)}</span>
              <span className="text-sm text-gray-400 line-through">₹{originalPrice}</span>
              <span className="text-sm font-bold text-green-600">{discountPercent}% OFF</span>
            </div>
            <p className="text-xs text-gray-500">Inclusive of all local taxes • Free 30-min neighborhood delivery</p>
          </div>

          {/* Stock & Quantity Selector */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-gray-600 uppercase">Availability:</span>
              {isOutOfStock ? (
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded">Out of Stock</span>
              ) : (
                <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded">
                  In Stock ({product.stockQuantity} units available)
                </span>
              )}
            </div>

            {!isOutOfStock && (
              <div className="flex items-center space-x-4 pt-1">
                <span className="text-xs font-bold text-gray-600 uppercase">Quantity:</span>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 hover:bg-gray-100 text-gray-600 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-bold text-gray-800">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                    className="p-2 hover:bg-gray-100 text-gray-600 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Product Description */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Product Description</h3>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {product.description || 'Quality product sourced and delivered fresh from your local neighborhood merchant.'}
            </p>
          </div>

          {/* Local Merchant Trust Badge */}
          <div className="p-4 bg-blue-50/70 border border-blue-200/60 rounded-xl space-y-2">
            <div className="flex items-center space-x-2 text-xs font-bold text-[#800020]">
              <ShieldCheck className="w-4 h-4" />
              <span>Local Store Guarantee</span>
            </div>
            <p className="text-xs text-gray-600">
              Dispatched directly from <strong className="text-gray-800">{product.shopName}</strong>. If you are not satisfied with quality, return it right at your doorstep.
            </p>
            <div className="pt-1">
              <Link
                to={`/shops/${product.shopId}`}
                className="text-xs font-bold text-[#800020] hover:underline"
              >
                Visit Store Page &rarr;
              </Link>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
