import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { Store, ShoppingBag, Sparkles, MapPin, Phone, Filter, ArrowRight, CheckCircle2, Package } from 'lucide-react';

export default function HomePage() {
  const { user, isCustomer } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParamQuery = searchParams.get('q') || '';
  const selectedShopParam = searchParams.get('shop') || '';

  const [products, setProducts] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedShop, setSelectedShop] = useState(selectedShopParam);

  const categories = [
    { id: 'ALL', name: 'All Essentials', icon: '🛒' },
    { id: 'GROCERY', name: 'Atta, Rice & Dal', icon: '🌾' },
    { id: 'DAIRY', name: 'Dairy & Ghee', icon: '🥛' },
    { id: 'BAKERY', name: 'Breads & Sweets', icon: '🥐' },
    { id: 'ELECTRONICS', name: 'Cables & Audio', icon: '🔌' },
    { id: 'SNACKS', name: 'Snacks & Oil', icon: '🌻' },
  ];

  useEffect(() => {
    setSelectedShop(selectedShopParam);
  }, [selectedShopParam]);

  useEffect(() => {
    fetchData();
  }, [searchParamQuery]);

  const defaultShops = [
    {
      id: 1,
      name: "Sharma Super Kirana & Daily Needs",
      description: "Your friendly neighborhood grocery store providing fresh grains, pulses, dairy, and household essentials with fast 30-min doorstep delivery.",
      address: "Shop #12, Sector 4 Central Market, Near Old Water Tank",
      contactNumber: "9876543210",
      productCount: 5,
    },
    {
      id: 2,
      name: "Gupta Local Electronics & Gadgets",
      description: "Trusted electronics store offering genuine smartphone accessories, high-speed cables, power banks, and audio gear.",
      address: "Shop #45, Main Shopping Complex, Opp. Metro Pillar 88",
      contactNumber: "9812345678",
      productCount: 4,
    },
    {
      id: 3,
      name: "Annapurna Fresh Bakery & Sweets",
      description: "Freshly baked artisanal breads, pure desi ghee sweets, hot puffs, and celebration cakes made fresh every morning.",
      address: "Plot 7, Lake View Road, Near Community Hall",
      contactNumber: "9945671230",
      productCount: 3,
    }
  ];

  const defaultProducts = [
    {
      id: 1,
      name: "Aashirvaad Shudh Chakki Atta (10 kg)",
      price: 420.0,
      description: "100% whole wheat flour, fiber-rich, perfectly milled for soft rotis.",
      imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
      shopId: 1,
      shopName: "Sharma Super Kirana & Daily Needs",
      stockQuantity: 45,
    },
    {
      id: 2,
      name: "Daawat Rozana Super Basmati Rice (5 kg)",
      price: 385.0,
      description: "Long grain fragrant basmati rice ideal for everyday cooking and biryani.",
      imageUrl: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
      shopId: 1,
      shopName: "Sharma Super Kirana & Daily Needs",
      stockQuantity: 30,
    },
    {
      id: 3,
      name: "Fortune Sunlite Refined Sunflower Oil (1 Litre)",
      price: 135.0,
      description: "Light and healthy cooking oil enriched with vitamins A & D.",
      imageUrl: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80",
      shopId: 1,
      shopName: "Sharma Super Kirana & Daily Needs",
      stockQuantity: 60,
    },
    {
      id: 4,
      name: "Tata Salt Vacuum Evaporated Iodized Salt (1 kg)",
      price: 28.0,
      description: "Desh ka namak with guaranteed purity and adequate iodine.",
      imageUrl: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=600&q=80",
      shopId: 1,
      shopName: "Sharma Super Kirana & Daily Needs",
      stockQuantity: 120,
    },
    {
      id: 5,
      name: "boAt BassHeads 100 Wired Earphones with Mic",
      price: 399.0,
      description: "Super extra bass, 10mm dynamic drivers, tangle-free cable, Hawk-inspired design.",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
      shopId: 2,
      shopName: "Gupta Local Electronics & Gadgets",
      stockQuantity: 35,
    },
    {
      id: 6,
      name: "Mi 10000mAh Power Bank 3i (18W Fast Charging)",
      price: 1199.0,
      description: "Dual input with Type-C and Micro USB, dual output, metallic aluminum casing.",
      imageUrl: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=600&q=80",
      shopId: 2,
      shopName: "Gupta Local Electronics & Gadgets",
      stockQuantity: 18,
    },
    {
      id: 7,
      name: "Fresh Whole Wheat Multigrain Bread (400g)",
      price: 55.0,
      description: "Handmade loaf baked fresh at 6 AM daily with seeds and high fiber.",
      imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
      shopId: 3,
      shopName: "Annapurna Fresh Bakery & Sweets",
      stockQuantity: 20,
    },
    {
      id: 8,
      name: "Pure Kaju Katli Diamond Cut (250g Box)",
      price: 320.0,
      description: "Premium Goan cashews crafted with silver vark and subtle cardamom notes.",
      imageUrl: "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=600&q=80",
      shopId: 3,
      shopName: "Annapurna Fresh Bakery & Sweets",
      stockQuantity: 15,
    }
  ];

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, shopsRes] = await Promise.all([
        api.get(`/public/products${searchParamQuery ? `?q=${encodeURIComponent(searchParamQuery)}` : ''}`),
        api.get('/public/shops'),
      ]);

      if (productsRes.data.success && productsRes.data.data?.length > 0) {
        setProducts(productsRes.data.data);
      } else {
        setProducts(defaultProducts);
      }
      if (shopsRes.data.success && shopsRes.data.data?.length > 0) {
        setShops(shopsRes.data.data);
      } else {
        setShops(defaultShops);
      }
    } catch (err) {
      console.warn('Backend loading, using local catalog data');
      setProducts(defaultProducts);
      setShops(defaultShops);
    } finally {
      setLoading(false);
    }
  };

  // Filter products by selected shop and category
  const filteredProducts = products.filter((product) => {
    const matchesShop = !selectedShop || product.shopId.toString() === selectedShop.toString();
    const matchesCategory =
      selectedCategory === 'ALL' ||
      (selectedCategory === 'GROCERY' && (product.name.toLowerCase().includes('atta') || product.name.toLowerCase().includes('rice') || product.name.toLowerCase().includes('salt'))) ||
      (selectedCategory === 'DAIRY' && (product.name.toLowerCase().includes('ghee') || product.name.toLowerCase().includes('milk') || product.name.toLowerCase().includes('butter'))) ||
      (selectedCategory === 'BAKERY' && (product.name.toLowerCase().includes('bread') || product.name.toLowerCase().includes('sweet') || product.name.toLowerCase().includes('katli') || product.name.toLowerCase().includes('pastry'))) ||
      (selectedCategory === 'ELECTRONICS' && (product.name.toLowerCase().includes('earphone') || product.name.toLowerCase().includes('cable') || product.name.toLowerCase().includes('power') || product.name.toLowerCase().includes('bulb'))) ||
      (selectedCategory === 'SNACKS' && (product.name.toLowerCase().includes('oil') || product.name.toLowerCase().includes('toast')));

    return matchesShop && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Flipkart Style Banner Hero */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#58081a] via-[#800020] to-[#9b1b38] text-white p-6 sm:p-10 shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center space-x-1.5 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hyperlocal Neighborhood Delivery</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Order from Local Stores. <br />
            <span className="text-yellow-300">Delivered in 30 Mins.</span>
          </h1>
          <p className="text-rose-100 text-sm sm:text-base font-medium">
            Support your local dukandaars. Fresh daily groceries, snacks, sweets, electronics, and household staples paid seamlessly via UPI.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-semibold">
            <div className="flex items-center space-x-1 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-yellow-300" />
              <span>Instant UPI & QR</span>
            </div>
            <div className="flex items-center space-x-1 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-yellow-300" />
              <span>Live Order Tracking</span>
            </div>
            <div className="flex items-center space-x-1 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-yellow-300" />
              <span>Zero Delivery Markup</span>
            </div>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute right-0 bottom-0 top-0 opacity-15 pointer-events-none hidden md:flex items-center pr-10">
          <Store className="w-72 h-72 text-white" />
        </div>
      </div>

      {/* Customer Quick Navigation Banner */}
      {isCustomer && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm animate-fadeIn">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#800020] text-yellow-300 flex items-center justify-center font-bold shadow-sm">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-gray-900">
                Welcome back, {user?.name?.split(' ')[0] || 'Customer'}!
              </p>
              <p className="text-xs text-gray-600">
                Track your active neighborhood orders and view purchase history.
              </p>
            </div>
          </div>
          <Link
            to="/my-orders"
            className="inline-flex items-center space-x-1.5 bg-[#800020] hover:bg-[#58081a] text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm self-start sm:self-auto"
          >
            <Package className="w-4 h-4 text-yellow-300" />
            <span>Go to My Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Category Navigation Bar (Flipkart Icons Pill Bar) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200/80 p-3 overflow-x-auto">
        <div className="flex items-center space-x-3 min-w-max">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                selectedCategory === cat.id
                  ? 'bg-[#800020] text-white shadow-sm'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              <span className="text-sm">{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Local Neighborhood Stores Directory Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
              <Store className="w-5 h-5 text-[#800020]" />
              <span>Neighborhood Shops Near You</span>
            </h2>
            <p className="text-xs text-gray-500">Pick a specific local shop to browse their full catalog</p>
          </div>
          {selectedShop && (
            <button
              onClick={() => {
                setSelectedShop('');
                setSearchParams({});
              }}
              className="text-xs text-[#800020] hover:underline font-semibold"
            >
              Show All Shops
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {shops.map((shop) => {
            const isSelected = selectedShop.toString() === shop.id.toString();
            return (
              <div
                key={shop.id}
                onClick={() => {
                  if (isSelected) {
                    setSelectedShop('');
                    setSearchParams({});
                  } else {
                    setSelectedShop(shop.id.toString());
                    setSearchParams({ shop: shop.id.toString() });
                  }
                }}
                className={`p-4 rounded-xl border cursor-pointer transition relative bg-white ${
                  isSelected
                    ? 'border-[#800020] ring-2 ring-red-500/20 shadow-md bg-rose-50/20'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[#800020] bg-rose-50 px-2 py-0.5 rounded">
                      Local Merchant
                    </span>
                    <h3 className="font-bold text-gray-900 text-base leading-tight mt-1">{shop.name}</h3>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-rose-50 text-[#800020] flex items-center justify-center font-bold">
                    <Store className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-xs text-gray-500 line-clamp-2 mt-2">{shop.description}</p>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                  <div className="flex items-center space-x-1 truncate max-w-[200px]">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{shop.address}</span>
                  </div>
                  <span className="font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded text-[11px]">
                    {shop.productCount || 0} items
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Product Catalog Grid */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-[#800020]" />
              <span>
                {selectedShop
                  ? `Products from ${shops.find((s) => s.id.toString() === selectedShop.toString())?.name || 'Selected Shop'}`
                  : searchParamQuery
                  ? `Search Results for "${searchParamQuery}"`
                  : 'Popular Daily Products'}
              </span>
            </h2>
            <p className="text-xs text-gray-500">
              Showing {filteredProducts.length} items available for immediate order
            </p>
          </div>

          {(selectedShop || selectedCategory !== 'ALL' || searchParamQuery) && (
            <button
              onClick={() => {
                setSelectedShop('');
                setSelectedCategory('ALL');
                setSearchParams({});
              }}
              className="text-xs font-semibold text-[#800020] hover:text-[#58081a] flex items-center self-start sm:self-auto"
            >
              Clear all filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="py-20">
            <LoadingSpinner text="Fetching products from neighborhood stores..." />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-[#800020] flex items-center justify-center mx-auto text-2xl">
              🔍
            </div>
            <h3 className="text-lg font-bold text-gray-900">No products found matching your criteria</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Try searching with another keyword or select a different category/shop.
            </p>
            <button
              onClick={() => {
                setSelectedShop('');
                setSelectedCategory('ALL');
                setSearchParams({});
              }}
              className="bg-[#800020] text-white px-5 py-2 rounded-lg text-sm font-bold shadow hover:bg-[#58081a] transition"
            >
              Browse All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
