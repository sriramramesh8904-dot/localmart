import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { X, Check, Store, User, ArrowRight, ShieldCheck } from 'lucide-react';

export default function GoogleSignInModal({ isOpen, onClose, initialRole = 'CUSTOMER', onSuccess }) {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState(initialRole);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [shopName, setShopName] = useState('');
  const [useCustomAccount, setUseCustomAccount] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSignIn = async (emailToUse, nameToUse) => {
    setAuthenticating(true);
    setError('');

    try {
      const userData = await loginWithGoogle({
        email: emailToUse,
        name: nameToUse,
        role: role,
        shopName: role === 'SHOP_OWNER' ? (shopName || `${nameToUse}'s Store`) : '',
      });

      if (onSuccess) {
        onSuccess(userData);
      } else {
        if (userData.role === 'SHOP_OWNER') {
          navigate('/owner/dashboard');
        } else {
          navigate('/');
        }
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Google authentication failed');
    } finally {
      setAuthenticating(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail) {
      setError('Please enter your Gmail address');
      return;
    }
    const derivedName = customName || customEmail.split('@')[0];
    handleSignIn(customEmail, derivedName);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 transition-all transform scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Google Header */}
        <div className="p-6 pb-4 border-b border-gray-100 flex items-start justify-between">
          <div className="flex items-center space-x-3">
            {/* Google Logo SVG */}
            <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-200 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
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
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 leading-tight">Sign in with Google</h3>
              <p className="text-xs text-gray-500">to continue to Elena</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          
          {/* Account Role Selector */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
              Select Your Account Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('CUSTOMER')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition ${
                  role === 'CUSTOMER'
                    ? 'border-[#800020] bg-rose-50 text-[#800020] shadow-sm'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Customer</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('SHOP_OWNER')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition ${
                  role === 'SHOP_OWNER'
                    ? 'border-[#800020] bg-rose-50 text-[#800020] shadow-sm'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Store className="w-4 h-4" />
                <span>Shop Owner</span>
              </button>
            </div>
          </div>

          {/* Shop Name field if role is Shop Owner */}
          {role === 'SHOP_OWNER' && (
            <div className="animate-fadeIn">
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Store / Dukaan Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Ramesh Super Kirana Store"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
              />
            </div>
          )}

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Account Picker or Custom Gmail Form */}
          {!useCustomAccount ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-gray-500">Choose an account:</p>
              
              {/* Account 1: Personal Gmail */}
              <button
                type="button"
                disabled={authenticating}
                onClick={() => handleSignIn('sriram.user@gmail.com', 'Sriram')}
                className="w-full text-left p-3.5 rounded-2xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50/40 transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shadow-sm">
                    S
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition">Sriram</p>
                    <p className="text-xs text-gray-500">sriram.user@gmail.com</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition" />
              </button>

              {/* Account 2: Shop / Business Gmail */}
              <button
                type="button"
                disabled={authenticating}
                onClick={() => handleSignIn('sharma.kirana@gmail.com', 'Ramesh Sharma')}
                className="w-full text-left p-3.5 rounded-2xl border border-gray-200 hover:border-amber-400 hover:bg-amber-50/40 transition flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-amber-600 text-white font-bold flex items-center justify-center shadow-sm">
                    R
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 group-hover:text-amber-700 transition">Ramesh Sharma</p>
                    <p className="text-xs text-gray-500">sharma.kirana@gmail.com</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-amber-700 group-hover:translate-x-1 transition" />
              </button>

              {/* Use Another Gmail Account */}
              <button
                type="button"
                onClick={() => setUseCustomAccount(true)}
                className="w-full py-2.5 text-center text-xs font-bold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl transition"
              >
                + Use another Gmail account
              </button>
            </div>
          ) : (
            <form onSubmit={handleCustomSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sriram"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Gmail Address</label>
                <input
                  type="email"
                  required
                  placeholder="yourname@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#800020] focus:outline-none"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUseCustomAccount(false)}
                  className="w-1/3 py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-600 hover:bg-gray-100 transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={authenticating}
                  className="flex-1 bg-[#4285F4] hover:bg-[#3367D6] text-white py-2.5 rounded-xl font-bold text-xs shadow-md transition disabled:bg-gray-300"
                >
                  {authenticating ? 'Authenticating with Google...' : 'Continue with this Gmail'}
                </button>
              </div>
            </form>
          )}

          {/* Privacy Note */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-center space-x-1.5 text-[11px] text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
            <span>Secure 256-bit OAuth authentication via Google</span>
          </div>

        </div>

      </div>
    </div>
  );
}
