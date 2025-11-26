import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, ChevronDown } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useStore } from '../store/useStore';
import { Product } from '../types';
import { listPaginated } from '../lib/supabase';

const ProductListingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchQuery: storeSearchQuery, setSearchQuery } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categoriesMap, setCategoriesMap] = useState<Record<string, { name: string; slug: string }>>({});
  
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showFilters, setShowFilters] = useState(false);

  // Parse URL parameters on component mount
  useEffect(() => {
    const category = searchParams.get('category') || '';
    const filter = searchParams.get('filter') || '';
    const search = searchParams.get('search') || '';
    
    setSelectedCategory(category);
    if (search) {
      setSearchQuery(search);
    }
  }, [searchParams, setSearchQuery]);

  // Fetch products & categories from Supabase
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { items: cats } = await listPaginated<any>({
          table: 'categories',
          page: 1,
          pageSize: 100,
          select: 'id,name,slug',
          orderBy: 'created_at',
          ascending: false,
        });
        const cmap: Record<string, { name: string; slug: string }> = {};
        (cats || []).forEach((c: any) => { cmap[c.id] = { name: c.name, slug: c.slug }; });
        const { items: rows } = await listPaginated<any>({
          table: 'products',
          page: 1,
          pageSize: 100,
          select: 'id,name,description,price,original_price,images,colors,sizes,category_id,quantity,created_at,featured,status',
          orderBy: 'created_at',
          ascending: false,
        });
        const mapped: Product[] = (rows || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          description: p.description || '',
          price: p.price,
          originalPrice: p.original_price ?? undefined,
          images: Array.isArray(p.images) ? p.images : [],
          sizes: Array.isArray(p.sizes) ? p.sizes : [],
          colors: Array.isArray(p.colors) ? p.colors : [],
          category: p.category_id && cmap[p.category_id] ? cmap[p.category_id].name : '',
          brand: '',
          rating: 0,
          reviewCount: 0,
          isNew: !!p.created_at && (Date.now() - new Date(p.created_at).getTime()) / (1000*60*60*24) <= 30,
          isBestseller: !!p.featured,
          inStock: (p.quantity ?? 0) > 0,
          createdAt: p.created_at ? new Date(p.created_at) : undefined,
          features: [],
        }));
        if (!active) return;
        setCategoriesMap(cmap);
        setProducts(mapped);
      } catch (_) {
        // ignore
      }
    })();
    return () => { active = false; };
  }, []);

  // Get unique colors from products
  const availableColors = useMemo(() => {
    const colors = new Set<string>();
    products.forEach(product => {
      product.colors.forEach(color => colors.add(color));
    });
    return Array.from(colors);
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product: Product) => {
      // Category filter
      if (selectedCategory && product.category !== selectedCategory) return false;
      
      // Search filter
      if (storeSearchQuery && 
          !product.name.toLowerCase().includes(storeSearchQuery.toLowerCase()) &&
          !product.description.toLowerCase().includes(storeSearchQuery.toLowerCase())) {
        return false;
      }
      
      // Color filter
      if (selectedColors.length > 0) {
        const hasSelectedColor = product.colors.some(color => 
          selectedColors.includes(color)
        );
        if (!hasSelectedColor) return false;
      }
      
      // Price filter
      const productPrice = product.originalPrice 
        ? product.originalPrice 
        : product.price;
      
      if (productPrice < priceRange[0] || productPrice > priceRange[1]) return false;
      
      return true;
    });

    // Sort products
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'price-low':
        filtered.sort((a, b) => {
          const priceA = a.originalPrice || a.price;
        const priceB = b.originalPrice || b.price;
          return priceA - priceB;
        });
        break;
      case 'price-high':
        filtered.sort((a, b) => {
          const priceA = a.originalPrice || a.price;
        const priceB = b.originalPrice || b.price;
          return priceB - priceA;
        });
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    return filtered;
  }, [products, selectedCategory, storeSearchQuery, selectedColors, priceRange, sortBy]);

  const clearFilters = () => {
    setSelectedCategory('');
    setSelectedColors([]);
    setPriceRange([0, 500]);
    setSearchQuery('');
    setSearchParams({});
  };

  const toggleColor = (color: string) => {
    setSelectedColors(prev => 
      prev.includes(color) 
        ? prev.filter(c => c !== color)
        : [...prev, color]
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-light text-gray-900">
            {selectedCategory || 'All Products'}
            <span className="text-lg text-gray-500 ml-2">({filteredProducts.length})</span>
          </h1>
          
          <div className="flex items-center space-x-4">
            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:outline-none focus:ring-2 focus:ring-gray-900"
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
              <ChevronDown className="absolute right-2 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
            
            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center space-x-2 bg-white border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 space-y-6`}>
            <div className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Filters</h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear All
                </button>
              </div>

              {/* Categories */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Category</h4>
                <div className="space-y-2">
                  {['Dresses', 'Tops', 'Bottoms', 'Outerwear', 'Shoes'].map((category) => (
                    <label key={category} className="flex items-center">
                      <input
                        type="radio"
                        name="category"
                        value={category}
                        checked={selectedCategory === category}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="mr-2 text-gray-900 focus:ring-gray-900"
                      />
                      <span className="text-sm text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Color</h4>
                <div className="grid grid-cols-4 gap-2">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => toggleColor(color)}
                      className={`w-8 h-8 rounded-full border-2 ${
                        selectedColors.includes(color) ? 'border-gray-900' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Min"
                    />
                    <span className="text-gray-500">-</span>
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 500])}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="Max"
                    />
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">No products found</p>
                <button
                  onClick={clearFilters}
                  className="text-gray-900 hover:text-gray-700 font-medium"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductListingPage;