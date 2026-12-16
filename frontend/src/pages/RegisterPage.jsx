import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Store, User, Lock, Mail, Phone, MapPin, AlertCircle, Sparkles } from 'lucide-react';
import GoogleSignInModal from '../components/GoogleSignInModal';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');

  const [role, setRole] = useState(roleParam === 'SHOP_OWNER' ? 'SHOP_OWNER' : 'CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Shop fields
  const [shopName, setShopName] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopContactNumber, setShopContactNumber] = useState('');
  const [shopDescription, setShopDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  useEffect(() => {
    if (roleParam === 'SHOP_OWNER') {
      setRole('SHOP_OWNER');
    }
  }, [roleParam]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      const payload = {
        name: cleanName,
        email: cleanEmail,
        password,
        role,
        ...(role === 'SHOP_OWNER' && {
          shopName: shopName.trim() || `${cleanName}'s Shop`,
          shopAddress: shopAddress.trim(),
          shopContactNumber: shopContactNumber.trim(),
          shopDescription: shopDescription.trim(),
        }),
      };

      const userData = await register(payload);
      if (userData.role === 'SHOP_OWNER') {
        navigate('/owner/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-lg w-full overflow-hidden">
        
        {/* Header */}
        <div className="bg-[#800020] p-6 text-white text-center space-y-1">
          <h2 className="text-2xl font-black">Join Elena</h2>
          <p className="text-xs text-rose-100">
            {role === 'SHOP_OWNER' ? 'Register your local dukaan and start selling online' : 'Create your neighborhood shopping account'}
          </p>

          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 pt-3 max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => setRole('CUSTOMER')}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                role === 'CUSTOMER'
                  ? 'bg-white text-[#800020] shadow'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('SHOP_OWNER')}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                role === 'SHOP_OWNER'
                  ? 'bg-yellow-400 text-gray-900 shadow'
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Shop Owner
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {/* Continue with Google */}
          <button
            type="button"
            onClick={() => setGoogleModalOpen(true)}
            className="w-full bg-white hover:bg-gray-50 text-gray-700 py-3 px-4 rounded-xl font-bold text-sm border border-gray-300 shadow-sm transition flex items-center justify-center space-x-3 group hover:border-gray-400"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Sign up with Google / Gmail</span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-200 w-full"></div>
            <span className="bg-white px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider relative">
              Or fill registration details
            </span>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                {role === 'SHOP_OWNER' ? 'Owner Full Name *' : 'Your Full Name *'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. ramesh@localmart.com"
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                />
              </div>
            </div>

            {/* Shop Owner Specific Fields */}
            {role === 'SHOP_OWNER' && (
              <div className="pt-3 border-t border-gray-200 space-y-4 animate-in fade-in">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-[#800020] uppercase tracking-wider">
                  <Store className="w-4 h-4" />
                  <span>Your Shop Profile Details</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Shop / Dukaan Name *</label>
                  <input
                    type="text"
                    required={role === 'SHOP_OWNER'}
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Kumar General Store & Dairy"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Shop Address & Market *</label>
                  <input
                    type="text"
                    required={role === 'SHOP_OWNER'}
                    value={shopAddress}
                    onChange={(e) => setShopAddress(e.target.value)}
                    placeholder="e.g. Shop #14, Main Market, Sector 21"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Shop Contact / UPI Phone *</label>
                  <input
                    type="tel"
                    required={role === 'SHOP_OWNER'}
                    value={shopContactNumber}
                    onChange={(e) => setShopContactNumber(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Shop Description</label>
                  <textarea
                    rows={2}
                    value={shopDescription}
                    onChange={(e) => setShopDescription(e.target.value)}
                    placeholder="e.g. Fresh dairy, spices, snacks, and daily groceries delivered to your door."
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#fb641b] hover:bg-[#e05814] text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 transition disabled:bg-gray-400 mt-2"
            >
              {loading ? 'Creating Account...' : role === 'SHOP_OWNER' ? 'Register Local Shop' : 'Register as Customer'}
            </button>
          </form>

          <div className="text-center text-xs text-gray-500 pt-1">
            Already have an account?{' '}
            <Link to="/login" className="text-[#800020] font-bold hover:underline">
              Sign In Here
            </Link>
          </div>
        </div>

      </div>

      <GoogleSignInModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        initialRole={role}
      />
    </div>
  );
}
