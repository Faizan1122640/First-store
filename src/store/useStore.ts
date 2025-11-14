import { create } from 'zustand';
import { Product, CartItem, User, FilterOptions } from '../types';

interface AppState {
  // User state
  user: User | null;
  isAuthenticated: boolean;
  authLoading?: boolean;
  isAdmin: boolean;

  // Cart state
  cart: CartItem[];
  cartOpen: boolean;

  // Product state
  products: Product[];
  filteredProducts: Product[];
  searchQuery: string;
  filters: FilterOptions;

  // UI state
  showNewUserPopup: boolean;
  wishlist: string[];
  isMobileMenuOpen: boolean;

  // Orders
  orders: any[];

  // Actions
  setUser: (user: User | null) => void;
  setAuthLoading: (loading: boolean) => void;
  setIsAdmin: (isAdmin: boolean) => void;
  addToCart: (product: Product, quantity: number, size: string, color: string) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  setProducts: (products: Product[]) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: FilterOptions) => void;
  applyFilters: () => void;
  setShowNewUserPopup: (show: boolean) => void;
  // Backward-compat alias
  setNewUserPopup?: (show: boolean) => void;
  toggleWishlist: (productId: string) => void;
  setMobileMenuOpen: (open: boolean) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  user: null,
  isAuthenticated: false,
  authLoading: false,
  isAdmin: false,
  cart: [],
  cartOpen: false,
  products: [],
  filteredProducts: [],
  searchQuery: '',
  filters: {},
  showNewUserPopup: false,
  wishlist: [],
  orders: [],
  isMobileMenuOpen: false,
  
  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setAuthLoading: (loading) => set({ authLoading: loading }),
  setIsAdmin: (isAdmin) => set({ isAdmin }),
  
  addToCart: (product, quantity, size, color) => {
    const { cart } = get();
    const existingItem = cart.find(
      item => item.product.id === product.id && 
               item.selectedSize === size && 
               item.selectedColor === color
    );
    
    if (existingItem) {
      set({
        cart: cart.map(item =>
          item.id === existingItem.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      });
    } else {
      const newItem: CartItem = {
        id: `${product.id}-${size}-${color}-${Date.now()}`,
        product,
        quantity,
        selectedSize: size,
        selectedColor: color
      };
      set({ cart: [...cart, newItem] });
    }
  },
  
  removeFromCart: (itemId) => {
    const { cart } = get();
    set({ cart: cart.filter(item => item.id !== itemId) });
  },
  
  updateCartQuantity: (itemId, quantity) => {
    const { cart } = get();
    if (quantity <= 0) {
      set({ cart: cart.filter(item => item.id !== itemId) });
    } else {
      set({
        cart: cart.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        )
      });
    }
  },
  
  clearCart: () => set({ cart: [] }),
  
  toggleCart: () => set((state) => ({ cartOpen: !state.cartOpen })),

  setCartOpen: (open) => set({ cartOpen: open }),
  
  setProducts: (products) => set({ products, filteredProducts: products }),
  
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  
  setFilters: (filters) => set({ filters }),
  
  applyFilters: () => {
    const { products, searchQuery, filters } = get();
    let filtered = [...products];
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Category filter
    if (filters.category) {
      filtered = filtered.filter(product => product.category === filters.category);
    }
    
    // Price range filter
    if (filters.priceRange) {
      filtered = filtered.filter(product =>
        product.price >= filters.priceRange![0] &&
        product.price <= filters.priceRange![1]
      );
    }
    
    // Sorting
    if (filters.sortBy) {
      switch (filters.sortBy) {
        case 'price-asc':
          filtered.sort((a, b) => a.price - b.price);
          break;
        case 'price-desc':
          filtered.sort((a, b) => b.price - a.price);
          break;
        case 'newest':
          // Assuming newer products have higher IDs or would have createdAt field
          filtered.sort((a, b) => b.id.localeCompare(a.id));
          break;
        case 'popular':
          filtered.sort((a, b) => b.reviewCount - a.reviewCount);
          break;
        case 'rating':
          filtered.sort((a, b) => b.rating - a.rating);
          break;
      }
    }
    
    set({ filteredProducts: filtered });
  },
  
  setShowNewUserPopup: (show) => set({ showNewUserPopup: show }),
  // Backward-compat alias for older code paths
  setNewUserPopup: (show) => set({ showNewUserPopup: show }),
  
  toggleWishlist: (productId) => set((state) => ({
    wishlist: state.wishlist.includes(productId)
      ? state.wishlist.filter(id => id !== productId)
      : [...state.wishlist, productId]
  })),

  setMobileMenuOpen: (open) => set({ isMobileMenuOpen: open })
}));
