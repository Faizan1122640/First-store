import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import HeroBanner from '../components/HeroBanner';
import ProductCard from '../components/ProductCard';
import { useStore } from '../store/useStore';
import { listPaginated } from '../lib/supabase';

const HomePage: React.FC = () => {
  
  const { } = useStore();
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { items: latest } = await listPaginated<any>({
          table: 'products',
          page: 1,
          pageSize: 8,
          select: 'id,name,description,price,original_price,images,colors,sizes,created_at',
          orderBy: 'created_at',
          ascending: false,
        });
        const { items: feat } = await listPaginated<any>({
          table: 'products',
          page: 1,
          pageSize: 8,
          select: 'id,name,description,price,original_price,images,colors,sizes,featured,created_at',
          filters: [{ column: 'featured', op: 'eq', value: true }],
          orderBy: 'created_at',
          ascending: false,
        });
        if (!active) return;
        const mapProduct = (p: any) => ({
          id: p.id,
          name: p.name,
          description: p.description || '',
          price: p.price,
          originalPrice: p.original_price ?? undefined,
          images: Array.isArray(p.images) ? p.images : [],
          sizes: Array.isArray(p.sizes) ? p.sizes : [],
          colors: Array.isArray(p.colors) ? p.colors : [],
          category: '',
          brand: '',
          rating: 0,
          reviewCount: 0,
          isNew: true,
          isBestseller: false,
          inStock: true,
          createdAt: p.created_at ? new Date(p.created_at) : undefined,
          features: [],
        });
        setNewArrivals((latest || []).map(mapProduct));
        setFeatured((feat || []).map(mapProduct));
      } catch (e) {
        // silently fail UI sections
      }
    })();
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner */}
      <HeroBanner />

      

      {/* New Arrivals Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-light text-gray-900">New Arrivals</h2>
            <Link
              to="/products?filter=new"
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors group"
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Bestsellers Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-light text-gray-900">Bestsellers</h2>
            <Link
              to="/products?filter=bestsellers"
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors group"
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-light text-gray-900 text-center mb-12">Shop by Category</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Link
              to="/products?category=Dresses"
              className="group relative overflow-hidden h-96 block"
            >
              <img
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20black%20dress%20on%20mannequin%2C%20minimalist%20studio%20setting%2C%20professional%20fashion%20photography%2C%20clean%20background&image_size=portrait_4_3"
                alt="Dresses"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all duration-300"></div>
              <div className="absolute bottom-8 left-8">
                <h3 className="text-2xl font-light text-white mb-2">Dresses</h3>
                <span className="text-white border-b border-white pb-1">Shop Now →</span>
              </div>
            </Link>

            <Link
              to="/products?category=Tops"
              className="group relative overflow-hidden h-96 block"
            >
              <img
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=stylish%20white%20blouse%20on%20mannequin%2C%20minimalist%20studio%20setting%2C%20professional%20fashion%20photography%2C%20clean%20background&image_size=portrait_4_3"
                alt="Tops"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all duration-300"></div>
              <div className="absolute bottom-8 left-8">
                <h3 className="text-2xl font-light text-white mb-2">Tops</h3>
                <span className="text-white border-b border-white pb-1">Shop Now →</span>
              </div>
            </Link>

            <Link
              to="/products?category=Bottoms"
              className="group relative overflow-hidden h-96 block"
            >
              <img
                src="https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=elegant%20navy%20trousers%20on%20mannequin%2C%20minimalist%20studio%20setting%2C%20professional%20fashion%20photography%2C%20clean%20background&image_size=portrait_4_3"
                alt="Bottoms"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all duration-300"></div>
              <div className="absolute bottom-8 left-8">
                <h3 className="text-2xl font-light text-white mb-2">Bottoms</h3>
                <span className="text-white border-b border-white pb-1">Shop Now →</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-light mb-4">Stay in Style</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Subscribe to our newsletter and be the first to know about new collections, 
            exclusive offers, and style tips.
          </p>
          
          <div className="max-w-md mx-auto">
            <form className="flex gap-4">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent text-white placeholder-gray-400"
              />
              <button
                type="submit"
                className="bg-white text-gray-900 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;