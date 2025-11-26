import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingBag, CreditCard, Package, Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

const Cart: React.FC<CartProps> = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateCartQuantity, toggleCart } = useStore();
  
  const subtotal = cart.reduce((sum, item) => {
    return sum + (item.product.price * item.quantity);
  }, 0);
  
  const shipping = subtotal > 100 ? 0 : 15;
  const tax = Math.round(subtotal * 0.08);
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Shopping Cart</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto p-6">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
                <p className="text-gray-500 mb-6">Add some items to get started</p>
                <button
                  onClick={onClose}
                  className="bg-gray-900 text-white px-6 py-2 hover:bg-gray-800 transition-colors mb-3"
                >
                  Start Shopping
                </button>
                <div className="space-y-2">
                  <button className="text-sm text-gray-600 hover:text-gray-900 flex items-center justify-center space-x-1 mx-auto">
                    <Package className="h-4 w-4" />
                    <span>Browse Featured Products</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => {
                  return (
                    <div key={item.id} className="flex space-x-4 py-4 border-b border-gray-200">
                      <img
                        src={item.product.images?.[0] ?? ''}
                        alt={item.product.name}
                        className="w-20 h-24 object-cover"
                      />
                      
                      <div className="flex-1">
                        <h3 className="text-sm font-medium text-gray-900">{item.product.name}</h3>
                        <p className="text-sm text-gray-500 mb-1">
                          {item.selectedColor} / Size {item.selectedSize}
                        </p>
                        <p className="text-xs text-green-600 font-medium">In Stock</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="p-1 text-gray-400 hover:text-gray-600"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              className="p-1 text-gray-400 hover:text-gray-600"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">${item.product.price * item.quantity}</p>
                            <button className="text-xs text-red-600 hover:text-red-800 mt-1">
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cart Summary */}
          {cart.length > 0 && (
            <div className="border-t border-gray-200 p-6">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `$${shipping}`}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax</span>
                  <span>${tax}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg border-t pt-2">
                  <span>Total</span>
                  <span>${total}</span>
                </div>
              </div>
              
              <button
                onClick={() => {
                  onClose();
                  // Navigate to checkout
                  window.location.href = '/checkout';
                }}
                className="w-full bg-gray-900 text-white py-3 font-medium hover:bg-gray-800 transition-colors flex items-center justify-center space-x-2"
              >
                <CreditCard className="h-5 w-5" />
                <span>Proceed to Checkout</span>
              </button>
              
              <button
                onClick={onClose}
                className="w-full mt-2 text-gray-600 hover:text-gray-900 transition-colors py-2"
              >
                Continue Shopping
              </button>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="w-full flex items-center justify-center space-x-2 text-gray-600 hover:text-red-600 transition-colors py-2">
                  <Heart className="h-4 w-4" />
                  <span>Save Cart for Later</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;