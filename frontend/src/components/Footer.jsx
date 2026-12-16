import React from 'react';
import { Store, ShieldCheck, Zap, HeartHandshake } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#172337] text-gray-300 text-xs mt-16 border-t border-gray-800">
      {/* Value props */}
      <div className="border-b border-gray-700/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start space-y-1">
            <Zap className="w-5 h-5 text-yellow-400 mb-1" />
            <h4 className="font-bold text-white text-sm">30-Min Local Delivery</h4>
            <p className="text-gray-400">Packed and dispatched straight from neighborhood shops</p>
          </div>
          <div className="flex flex-col items-center md:items-start space-y-1">
            <ShieldCheck className="w-5 h-5 text-yellow-400 mb-1" />
            <h4 className="font-bold text-white text-sm">Instant UPI & Razorpay</h4>
            <p className="text-gray-400">100% secure payment verification with zero hassle</p>
          </div>
          <div className="flex flex-col items-center md:items-start space-y-1">
            <Store className="w-5 h-5 text-yellow-400 mb-1" />
            <h4 className="font-bold text-white text-sm">Empowering Local Stores</h4>
            <p className="text-gray-400">Helping your local dukandaars compete digitally</p>
          </div>
          <div className="flex flex-col items-center md:items-start space-y-1">
            <HeartHandshake className="w-5 h-5 text-yellow-400 mb-1" />
            <h4 className="font-bold text-white text-sm">Live Order Tracking</h4>
            <p className="text-gray-400">Track your package from shop packaging to delivery</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-400">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-white text-base">Elena</span>
          <span>© 2026 Elena Technologies India Pvt. Ltd.</span>
        </div>
        <div className="flex space-x-6 text-xs">
          <span>Privacy Policy</span>
          <span>Terms of Use</span>
          <span>Security</span>
          <span>Local Shop Partner Program</span>
        </div>
      </div>
    </footer>
  );
}
