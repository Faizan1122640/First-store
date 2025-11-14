import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../store/useStore';

interface ProductCardProps {
  product: Product;
  showQuickAdd?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, showQuickAdd = true }) => {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const isInWishlist = wishlist.includes(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    const defaultSize = product.sizes?.[0] ?? '';
    const defaultColor = product.colors?.[0] ?? '';
    addToCart(product, 1, defaultSize, defaultColor);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product.id);
  };

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative overflow-hidden bg-gray-100 rounded-none">
        <div className="aspect-w-3 aspect-h-4">
          <img
            src={product.images[0] || 'https://via.placeholder.com/400x600?text=No+Image'}
            alt={product.name}
            className="w-full h-96 object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        
        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:scale-110"
        >
          <Heart 
            className={`h-5 w-5 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
          />
        </button>

        {/* Quick Add Button */}
        {showQuickAdd && (
          <button
            onClick={handleAddToCart}
            className="absolute bottom-4 left-4 right-4 bg-gray-900 text-white py-2 px-4 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-gray-800 flex items-center justify-center space-x-2"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Quick Add</span>
          </button>
        )}

        {/* Sale Badge */}
        {product.originalPrice && product.originalPrice > product.price && (
          <div className="absolute top-4 left-4 bg-gray-900 text-white px-2 py-1 text-xs font-medium">
            -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
          </div>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <h3 className="text-sm font-medium text-gray-900 group-hover:text-gray-600 transition-colors">
          {product.name}
        </h3>
        
        <div className="flex items-center space-x-2">
          {product.originalPrice && product.originalPrice > product.price ? (
            <>
              <span className="text-lg font-semibold text-gray-900">
                ${product.price}
              </span>
              <span className="text-sm text-gray-500 line-through">
                ${product.originalPrice}
              </span>
            </>
          ) : (
            <span className="text-lg font-semibold text-gray-900">
              ${product.price}
            </span>
          )}
        </div>

        {/* Colors */}
        {product.colors && product.colors.length > 0 && (
          <div className="flex space-x-1">
            {product.colors.slice(0, 4).map((color, index) => (
              <div
                key={index}
                className="w-4 h-4 rounded-full border border-gray-300"
                style={{ backgroundColor: color }}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-xs text-gray-500 ml-1">+{product.colors.length - 4}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;