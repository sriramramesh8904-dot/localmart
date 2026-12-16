import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public & Customer Pages
import HomePage from './pages/HomePage';
import ShopDetailsPage from './pages/ShopDetailsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import CustomerOrdersPage from './pages/CustomerOrdersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Shop Owner Pages
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ShopProfile from './pages/owner/ShopProfile';
import ManageProducts from './pages/owner/ManageProducts';
import ManageOrders from './pages/owner/ManageOrders';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="flex flex-col min-h-screen bg-[#f1f3f6]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Catalog Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/shops/:id" element={<ShopDetailsPage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/track" element={<OrderTrackingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/cart" element={<CartPage />} />

                {/* Customer Protected Routes */}
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute role="CUSTOMER">
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-orders"
                  element={
                    <ProtectedRoute>
                      <CustomerOrdersPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shop Owner Protected Routes */}
                <Route
                  path="/owner/dashboard"
                  element={
                    <ProtectedRoute role="SHOP_OWNER">
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/profile"
                  element={
                    <ProtectedRoute role="SHOP_OWNER">
                      <ShopProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/products"
                  element={
                    <ProtectedRoute role="SHOP_OWNER">
                      <ManageProducts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/orders"
                  element={
                    <ProtectedRoute role="SHOP_OWNER">
                      <ManageOrders />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}
