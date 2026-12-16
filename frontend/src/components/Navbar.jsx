import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
  ShoppingCart, 
  Search, 
  Store, 
  User as UserIcon, 
  LogOut, 
  Package, 
  ChevronDown, 
  Compass,
  LayoutDashboard
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isCustomer, isShopOwner, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#800020] text-white shadow-md">
      {/* Top Banner */}
      <div className="bg-[#58081a] text-[11px] font-medium text-center py-1 px-4 text-rose-100 flex items-center justify-center space-x-2">
        <span className="bg-yellow-400 text-gray-900 font-bold px-1.5 py-0.5 rounded text-[10px] uppercase">Hyperlocal</span>
        <span>Get instant 30-minute delivery from verified neighborhood shops near you • Direct UPI Checkout</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Logo (Without Explore Plus text) */}
          <Link to="/" className="flex items-center space-x-1.5 flex-shrink-0 group py-1">
            <span className="text-2xl font-black italic tracking-tight text-white group-hover:text-yellow-300 transition">
              El<span className="text-yellow-400">ena</span>
            </span>
            <Store className="w-5 h-5 text-yellow-400" />
          </Link>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl relative">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for local groceries, electronics, dairy, breads and more..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-4 pr-11 py-2 rounded bg-white text-gray-800 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 shadow-sm"
              />
              <button
                type="submit"
                className="absolute right-0 top-0 bottom-0 px-3 flex items-center justify-center text-[#800020] hover:text-[#58081a]"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Actions Menu */}
          <div className="flex items-center space-x-4 text-sm font-semibold">
            
            {/* Track Order Direct Link */}
            <Link 
              to="/track" 
              className="hidden md:flex items-center space-x-1.5 text-white/90 hover:text-white hover:bg-white/10 px-3 py-1.5 rounded transition"
            >
              <Compass className="w-4 h-4 text-yellow-300" />
              <span>Track Order</span>
            </Link>

            {/* Customer Direct 'My Orders' Button */}
            {isCustomer && (
              <Link 
                to="/my-orders" 
                className="flex items-center space-x-1.5 bg-yellow-400 hover:bg-yellow-300 text-gray-950 px-3.5 py-1.5 rounded shadow transition font-bold"
              >
                <Package className="w-4 h-4 text-gray-900" />
                <span>My Orders</span>
              </Link>
            )}

            {/* Shop Owner Portal Switcher */}
            {isShopOwner ? (
              <Link
                to="/owner/dashboard"
                className="flex items-center space-x-1.5 bg-yellow-400 hover:bg-yellow-300 text-gray-900 px-3 py-1.5 rounded shadow transition font-bold"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Shop Portal</span>
              </Link>
            ) : (
              <Link
                to="/register?role=SHOP_OWNER"
                className="hidden lg:flex items-center space-x-1 text-white/90 hover:text-yellow-300 transition text-xs"
              >
                <span>Become a Seller</span>
              </Link>
            )}

            {/* User Dropdown / Login */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-1 bg-white text-[#800020] px-4 py-1.5 rounded shadow hover:bg-gray-100 transition"
                >
                  <UserIcon className="w-4 h-4" />
                  <span className="truncate max-w-[100px]">{user?.name?.split(' ')[0] || 'Account'}</span>
                  <ChevronDown className="w-3.5 h-3.5 ml-1" />
                </button>

                {dropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-md shadow-xl py-1 z-50 border border-gray-100 font-normal text-sm"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-gray-100 bg-gray-50">
                      <p className="text-xs text-gray-500">Signed in as</p>
                      <p className="font-semibold text-gray-900 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 text-[10px] bg-rose-100 text-[#800020] font-bold px-2 py-0.5 rounded-full uppercase">
                        {user?.role}
                      </span>
                    </div>

                    {!isShopOwner && (
                      <Link to="/my-orders" className="flex items-center px-4 py-2 hover:bg-gray-100 transition font-semibold text-gray-800">
                        <Package className="w-4 h-4 mr-2 text-[#800020]" />
                        My Orders
                      </Link>
                    )}

                    {isShopOwner && (
                      <>
                        <Link to="/owner/dashboard" className="flex items-center px-4 py-2 hover:bg-gray-100 transition">
                          <LayoutDashboard className="w-4 h-4 mr-2 text-gray-500" />
                          Dashboard
                        </Link>
                        <Link to="/owner/orders" className="flex items-center px-4 py-2 hover:bg-gray-100 transition">
                          <Package className="w-4 h-4 mr-2 text-gray-500" />
                          Manage Orders
                        </Link>
                        <Link to="/owner/products" className="flex items-center px-4 py-2 hover:bg-gray-100 transition">
                          <Store className="w-4 h-4 mr-2 text-gray-500" />
                          Manage Products
                        </Link>
                      </>
                    )}

                    <button
                      onClick={logout}
                      className="w-full text-left flex items-center px-4 py-2 text-red-600 hover:bg-red-50 transition border-t border-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-white text-[#800020] hover:bg-gray-100 px-5 py-1.5 rounded shadow font-bold transition"
              >
                Login
              </Link>
            )}

            {/* Shopping Cart */}
            <Link
              to="/cart"
              className="flex items-center space-x-1.5 text-white hover:text-yellow-300 transition relative p-1"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#ff9f00] text-gray-900 text-xs font-black rounded-full h-4 w-4 flex items-center justify-center ring-2 ring-[#800020]">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Cart</span>
            </Link>

          </div>

        </div>
      </div>
    </header>
  );
}
