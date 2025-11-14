import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Search, User, Heart, ShoppingCart, Menu, X, ChevronDown, Shield } from 'lucide-react';
import { useStore } from '../store/useStore';

const Header: React.FC = () => {
  const { cart, user, setCartOpen, setMobileMenuOpen, isMobileMenuOpen, isAdmin } = useStore();
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 logo-hover">
            <ShoppingBag className="h-8 w-8 text-gray-900" />
            <span className="text-xl font-light text-gray-900">Fashion</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/products" className="text-gray-700 hover:text-gray-900 transition-colors nav-link-underline">
              Shop
            </Link>
            <Link to="/coming-soon" className="text-gray-700 hover:text-gray-900 transition-colors nav-link-underline">
              New Arrivals
            </Link>
            <Link to="/coming-soon" className="text-gray-700 hover:text-gray-900 transition-colors nav-link-underline">
              Sale
            </Link>
            <Link to="/coming-soon" className="text-gray-700 hover:text-gray-900 transition-colors nav-link-underline">
              About
            </Link>
          </nav>

          {/* Search and User Actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-gray-600 hover:text-gray-900 transition-colors social-icon-hover"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* User Account */}
            {user ? (
              <Link
                to="/account"
                className="p-2 text-gray-600 hover:text-gray-900 transition-colors social-icon-hover"
                aria-label="Account"
              >
                <User className="h-5 w-5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="p-2 text-gray-600 hover:text-gray-900 transition-colors social-icon-hover"
                aria-label="Login"
              >
                <User className="h-5 w-5" />
              </Link>
            )}

            {/* Admin Link */}
            {user && (
              <Link
                to={isAdmin ? "/admin" : "/admin-access"}
                className="p-2 text-gray-600 hover:text-gray-900 transition-colors social-icon-hover"
                aria-label={isAdmin ? "Admin Panel" : "Admin Access"}
                title={isAdmin ? "Admin Panel" : "Admin Access"}
              >
                <Shield className="h-5 w-5" />
              </Link>
            )}

            {/* Wishlist */}
            <Link
              to="/coming-soon"
              className="p-2 text-gray-600 hover:text-gray-900 transition-colors social-icon-hover"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
            </Link>

            {/* Cart */}
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors social-icon-hover"
              aria-label="Shopping cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gray-900 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center badge-pulse">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:text-gray-900 transition-colors"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Search Bar (Mobile) */}
        {isSearchOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 animate-fade-in-up">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-gray-900 focus:border-gray-900"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-600 hover:text-gray-900"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4 mobile-menu-enter">
            <nav className="space-y-2">
              <Link
                to="/products"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Shop
              </Link>
              <Link
                to="/coming-soon"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                New Arrivals
              </Link>
              <Link
                to="/coming-soon"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sale
              </Link>
              <Link
                to="/coming-soon"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                to="/support"
                className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Support
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
