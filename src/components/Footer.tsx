import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-2xl font-bold mb-4">LUXE</h2>
            <p className="text-gray-300 mb-6 max-w-md">
              Discover contemporary women's fashion with our curated collection of premium clothing and accessories. 
              Style meets sophistication in every piece.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-300 hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/products" className="text-gray-300 hover:text-white transition-colors">Shop All</Link></li>
              <li><Link to="/products?filter=new" className="text-gray-300 hover:text-white transition-colors">New Arrivals</Link></li>
              <li><Link to="/products?filter=bestsellers" className="text-gray-300 hover:text-white transition-colors">Bestsellers</Link></li>
              <li><Link to="/coming-soon" className="text-gray-300 hover:text-white transition-colors">Sale</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li><Link to="/support" className="text-gray-300 hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/coming-soon" className="text-gray-300 hover:text-white transition-colors">Size Guide</Link></li>
              <li><Link to="/coming-soon" className="text-gray-300 hover:text-white transition-colors">Shipping Info</Link></li>
              <li><Link to="/coming-soon" className="text-gray-300 hover:text-white transition-colors">Returns</Link></li>
              <li><Link to="/coming-soon" className="text-gray-300 hover:text-white transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-300">support@luxe-fashion.com</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <span className="text-gray-300">+1 (555) 123-4567</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="text-gray-300">New York, NY 10001</span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-300 text-sm">
            © 2024 LUXE Fashion. All rights reserved. | 
            <Link to="/coming-soon" className="hover:text-white transition-colors ml-1">Privacy Policy</Link> | 
            <Link to="/coming-soon" className="hover:text-white transition-colors ml-1">Terms of Service</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;