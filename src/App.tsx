import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './components/Header';
import Footer from './components/Footer';
import Cart from './components/Cart';
 
import StockNotificationRemover from './components/StockNotificationRemover';
import HomePage from './pages/HomePage';
import ProductListingPage from './pages/ProductListingPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccountPage from './pages/AccountPage';
import SupportPage from './pages/SupportPage';
import ComingSoonPage from './pages/ComingSoonPage';

import { useStore } from './store/useStore';
import './styles/animations.css';
import { getSupabase, toAppUser, hasSupabaseEnv } from './lib/supabase';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Products from './pages/admin/Products';
import Orders from './pages/admin/Orders';
import Users from './pages/admin/Users';
import Settings from './pages/admin/Settings';
import Moderation from './pages/admin/Moderation';
import Reports from './pages/admin/Reports';
import AdminGuard from './pages/admin/AdminGuard';
import AdminLoginPage from './pages/admin/AdminLoginPage';

const App: React.FC = () => {
  const { setProducts, cartOpen, setCartOpen, setUser, setAuthLoading } = useStore();
  const location = useLocation();

  useEffect(() => {
    setAuthLoading(true);
    if (!hasSupabaseEnv()) {
      setAuthLoading(false);
    } else {
      const supabase = getSupabase();
      ;(async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const appUser = toAppUser(session.user);
          setUser(appUser);
        } else {
          setUser(null);
        }
        setAuthLoading(false);
      })();

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const appUser = toAppUser(session.user);
          setUser(appUser);
        } else {
          setUser(null);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }

    return () => {};
  }, [setUser, setAuthLoading]);

  return (
    <div className="min-h-screen bg-white">
      <StockNotificationRemover />
      <Header />
      <main>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductListingPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/coming-soon" element={<ComingSoonPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/*"
            element={
              <AdminGuard>
                <AdminLayout />
              </AdminGuard>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="orders" element={<Orders />} />
            <Route path="users" element={<Users />} />
            <Route path="settings" element={<Settings />} />
            <Route path="moderation" element={<Moderation />} />
            <Route path="reports" element={<Reports />} />
          </Route>
          
          
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <Cart isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      {null}
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white',
          style: {
            background: 'white',
            color: 'black',
          },
        }}
      />
    </div>
  );
};

export default App;
