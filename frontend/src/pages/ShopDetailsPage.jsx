import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Store, MapPin, Phone, ArrowLeft, ShieldCheck, Clock } from 'lucide-react';

export default function ShopDetailsPage() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShopAndProducts = async () => {
      setLoading(true);
      try {
        const [shopRes, productsRes] = await Promise.all([
          api.get(`/public/shops/${id}`),
          api.get(`/public/shops/${id}/products`),
        ]);
        if (shopRes.data.success) {
          setShop(shopRes.data.data);
        }
        if (productsRes.data.success) {
          setProducts(productsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load shop details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchShopAndProducts();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner text="Loading shop information..." />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-gray-800">Shop Not Found</h2>
        <Link to="/" className="text-[#800020] font-semibold mt-4 inline-block">
          &larr; Back to all stores
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Breadcrumb */}
      <Link to="/" className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-[#800020] space-x-1">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Neighborhood Stores</span>
      </Link>

      {/* Shop Banner Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center space-x-1 bg-green-100 text-green-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Local Merchant</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{shop.name}</h1>
          <p className="text-sm text-gray-600 leading-relaxed">{shop.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
            <div className="flex items-center space-x-1">
              <MapPin className="w-4 h-4 text-[#800020]" />
              <span>{shop.address}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Phone className="w-4 h-4 text-[#800020]" />
              <span>Call: <strong className="text-gray-900">{shop.contactNumber}</strong></span>
            </div>
            <div className="flex items-center space-x-1 text-green-700 font-semibold">
              <Clock className="w-4 h-4" />
              <span>Avg Delivery: 25 - 35 mins</span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center min-w-[160px] self-stretch md:self-auto flex md:flex-col justify-around items-center">
          <div>
            <span className="text-xs text-blue-600 font-semibold block uppercase">Total Products</span>
            <span className="text-3xl font-black text-[#800020]">{products.length}</span>
          </div>
          <div className="md:mt-3">
            <span className="inline-block bg-[#ff9f00] text-gray-900 text-[11px] font-black px-2.5 py-1 rounded shadow-sm">
              Instant UPI Order
            </span>
          </div>
        </div>
      </div>

      {/* Products list from this shop */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Products in this store</h2>
        {products.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
            No products currently in stock for this store.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
