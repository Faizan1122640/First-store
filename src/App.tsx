import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './components/Header';
import Footer from './components/Footer';
import Cart from './components/Cart';
import NewUserPopup from './components/NewUserPopup';
import HomePage from './pages/HomePage';
import ProductListingPage from './pages/ProductListingPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AccountPage from './pages/AccountPage';
import SupportPage from './pages/SupportPage';
import ComingSoonPage from './pages/ComingSoonPage';
import AdminAccessHelper from './pages/AdminAccessHelper';
import AdminLayout from './components/Admin/AdminLayout';
import AdminGuard from './components/Admin/AdminGuard';
import DashboardPage from './pages/admin/DashboardPage';
import UsersPage from './pages/admin/UsersPage';
import ProductsPage from './pages/admin/ProductsPage';
import OrdersPage from './pages/admin/OrdersPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import { useStore } from './store/useStore';
import { products as mockProducts } from './data/mockData';
import './styles/animations.css';
import { getSupabase, toAppUser, hasSupabaseEnv } from './lib/supabase';

const App: React.FC = () => {
  const { setProducts, setShowNewUserPopup, showNewUserPopup, cartOpen, setCartOpen, setUser, setAuthLoading, setIsAdmin } = useStore();

  useEffect(() => {
    setProducts(mockProducts);
    const timer = setTimeout(() => {
      setShowNewUserPopup(true);
    }, 3000);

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
          
          // Check if user is admin
          const { data: adminData } = await supabase
            .from('admins')
            .select('id')
            .eq('id', session.user.id)
            .single();
          
          setIsAdmin(!!adminData);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
        setAuthLoading(false);
      })();

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          const appUser = toAppUser(session.user);
          setUser(appUser);
          
          // Check if user is admin
          const { data: adminData } = await supabase
            .from('admins')
            .select('id')
            .eq('id', session.user.id)
            .single();
          
          setIsAdmin(!!adminData);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      });

      return () => {
        clearTimeout(timer);
        subscription.unsubscribe();
      };
    }

    return () => {
      clearTimeout(timer);
    };
  }, [setProducts, setShowNewUserPopup, setUser, setAuthLoading, setIsAdmin]);

  return (
    <div className="min-h-screen bg-white">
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
          <Route path="/admin-access" element={<AdminAccessHelper />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }>
            <Route index element={<DashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          
          {/* Direct Admin Access (for testing) */}
          <Route path="/admin-direct" element={
            <AdminLayout />
          }>
            <Route index element={<DashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <Cart isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <NewUserPopup isOpen={showNewUserPopup} onClose={() => setShowNewUserPopup(false)} />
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
