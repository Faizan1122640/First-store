import React, { useEffect, useState } from 'react';
import { listPaginated, upsertProduct, deleteProduct, logAdminAction } from '../../lib/supabase';
import { useStore } from '../../store/useStore';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import ProductForm from './ProductForm';

interface ProductRow {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  category: string;
  status: string;
  inStock: boolean;
  images: string[];
  isNew: boolean;
  rating?: number;
  reviewCount?: number;
  createdAt: string;
}

interface DBProductRow {
  id: string;
  name: string;
  price: number;
  original_price?: number | null;
  status: string;
  quantity?: number | null;
  category_id?: string | null;
  images?: any;
  created_at: string;
}

const Products: React.FC = () => {
  const [items, setItems] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRow | null>(null);
  const { user } = useStore();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const { items: rows } = await listPaginated<DBProductRow>({
          table: 'products',
          page: 1,
          pageSize: 50,
          select: '*',
          orderBy: 'created_at',
          ascending: false,
        });
        if (!active) return;
        const mapped: ProductRow[] = (rows || []).map((p) => {
          const imgArray = Array.isArray(p.images) ? p.images : [];
          const createdDate = new Date(p.created_at);
          const daysSince = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
          return {
            id: p.id,
            name: p.name,
            originalPrice: typeof (p as any).original_price === 'number' ? (p as any).original_price : undefined,
            price: p.price,
            category: p.category_id ? p.category_id : '-',
            status: p.status,
            inStock: ((p as any).quantity ?? 0) > 0,
            images: imgArray as string[],
            isNew: daysSince <= 30,
            rating: undefined,
            reviewCount: undefined,
            createdAt: p.created_at,
          };
        });
        const offlineRaw = localStorage.getItem('admin_offline_products');
        const offlineList: ProductRow[] = offlineRaw ? JSON.parse(offlineRaw) : [];
        setItems(mapped.length > 0 ? mapped : offlineList);
      } catch (e) {
        if (!active) return;
        const offlineRaw = localStorage.getItem('admin_offline_products');
        const offlineList: ProductRow[] = offlineRaw ? JSON.parse(offlineRaw) : [];
        setItems(offlineList);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadge = (status: string, inStock: boolean) => {
    if (!inStock) {
      return <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Out of Stock</span>;
    }
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Active</span>;
      case 'draft':
        return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">Draft</span>;
      case 'archived':
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">Archived</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  const handleViewProduct = (productId: string) => {
    window.open(`/product/${productId}`, '_blank');
  };

  const handleEditProduct = (productId: string) => {
    const product = items.find(item => item.id === productId);
    if (product) {
      setEditingProduct(product);
      setShowProductForm(true);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(productId);
      const { items: rows } = await listPaginated<DBProductRow>({
        table: 'products',
        page: 1,
        pageSize: 50,
        select: '*',
        orderBy: 'created_at',
        ascending: false,
      });
      const mapped: ProductRow[] = (rows || []).map((p) => {
        const imgArray = Array.isArray(p.images) ? p.images : [];
        const createdDate = new Date(p.created_at);
        const daysSince = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
        return {
          id: p.id,
          name: p.name,
          originalPrice: typeof (p as any).original_price === 'number' ? (p as any).original_price : undefined,
          price: p.price,
          category: p.category_id ? p.category_id : '-',
          status: p.status,
          inStock: ((p as any).quantity ?? 0) > 0,
          images: imgArray as string[],
          isNew: daysSince <= 30,
          rating: undefined,
          reviewCount: undefined,
          createdAt: p.created_at,
        };
      });
      setItems(mapped);
      if (user?.id) {
        await logAdminAction({
          admin_id: user.id,
          action: 'delete_product',
          resource_type: 'product',
          resource_id: productId,
          success: true,
        })
      }
    } catch (e) {
      const offlineRaw = localStorage.getItem('admin_offline_products');
      const offlineList: ProductRow[] = offlineRaw ? JSON.parse(offlineRaw) : [];
      const updated = offlineList.filter(p => p.id !== productId);
      localStorage.setItem('admin_offline_products', JSON.stringify(updated));
      setItems(updated);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (productData: any) => {
    try {
      const slug = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const id = await upsertProduct({
        name: productData.name,
        slug,
        description: productData.description,
        price: parseFloat(productData.price),
        original_price: productData.originalPrice ? parseFloat(productData.originalPrice) : null,
        status: productData.status,
        quantity: productData.inStock ? 10 : 0,
        images: productData.images || [],
        colors: productData.colors || [],
        sizes: productData.sizes || [],
        featured: !!productData.isNew,
        brand: productData.brand || null,
      });
      const { items: rows } = await listPaginated<DBProductRow>({
        table: 'products',
        page: 1,
        pageSize: 50,
        select: 'id,name,price,original_price,status,quantity,category_id,images,created_at',
        orderBy: 'created_at',
        ascending: false,
      });
      const mapped: ProductRow[] = (rows || []).map((p) => {
        const imgArray = Array.isArray(p.images) ? p.images : [];
        const createdDate = new Date(p.created_at);
        const daysSince = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
        return {
          id: p.id,
          name: p.name,
          originalPrice: typeof p.original_price === 'number' ? p.original_price : undefined,
          price: p.price,
          category: p.category_id ? p.category_id : '-',
          status: p.status,
          inStock: ((p.quantity ?? 0) > 0),
          images: imgArray as string[],
          isNew: daysSince <= 30,
          rating: undefined,
          reviewCount: undefined,
          createdAt: p.created_at,
        };
      });
      setItems(mapped);
      if (user?.id) {
        await logAdminAction({
          admin_id: user.id,
          action: 'upsert_product',
          resource_type: 'product',
          resource_id: id,
          after: productData,
          success: true,
        })
      }
    } catch (error) {
      const offlineRaw = localStorage.getItem('admin_offline_products');
      const offlineList: ProductRow[] = offlineRaw ? JSON.parse(offlineRaw) : [];
      const now = new Date().toISOString();
      const offlineProduct: ProductRow = {
        id: `local-${Date.now()}`,
        name: productData.name,
        price: parseFloat(productData.price),
        originalPrice: productData.originalPrice ? parseFloat(productData.originalPrice) : undefined,
        category: productData.category || '-',
        status: productData.status || 'draft',
        inStock: !!productData.inStock,
        images: productData.images || [],
        isNew: !!productData.isNew,
        rating: undefined,
        reviewCount: undefined,
        createdAt: now,
      };
      const updated = [offlineProduct, ...offlineList];
      localStorage.setItem('admin_offline_products', JSON.stringify(updated));
      setItems(updated);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Products</h1>
        <div className="rounded-lg border border-gray-200 bg-white p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <span className="ml-2 text-gray-700">Loading products…</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Products</h1>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <button
          onClick={handleAddProduct}
          className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{items.length}</div>
          <div className="text-sm text-gray-500">Total Products</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-green-600">
            {items.filter(item => item.inStock).length}
          </div>
          <div className="text-sm text-gray-500">In Stock</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600">
            {items.filter(item => item.isNew).length}
          </div>
          <div className="text-sm text-gray-500">New Products</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-red-600">
            {items.filter(item => !item.inStock).length}
          </div>
          <div className="text-sm text-gray-500">Out of Stock</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
            >
              <option value="all">All Categories</option>
              <option value="Dresses">Dresses</option>
              <option value="Tops">Tops</option>
              <option value="Bottoms">Bottoms</option>
              <option value="Outerwear">Outerwear</option>
              <option value="Shoes">Shoes</option>
              <option value="Accessories">Accessories</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredItems.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center">
                      <div className="h-12 w-12 flex-shrink-0">
                        {product.images && product.images[0] && (
                          <img
                            className="h-12 w-12 rounded object-cover"
                            src={product.images[0]}
                            alt={product.name}
                          />
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                          {product.isNew && (
                            <span className="ml-2 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">New</span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">ID: {product.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-gray-900">{product.category}</div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm">
                      {product.originalPrice && product.originalPrice > product.price ? (
                        <div>
                          <span className="text-gray-900 font-medium">${product.price.toFixed(2)}</span>
                          <span className="ml-2 text-sm text-gray-500 line-through">
                            ${product.originalPrice.toFixed(2)}
                          </span>
                          <div className="text-xs text-green-600">
                            Save ${(product.originalPrice - product.price).toFixed(2)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-900 font-medium">${product.price.toFixed(2)}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(product.status, product.inStock)}
                  </td>
                  <td className="px-4 py-4">
                    {product.rating ? (
                      <div className="text-sm">
                        <div className="flex items-center">
                          <span className="text-yellow-400">★</span>
                          <span className="ml-1 text-gray-900">{product.rating.toFixed(1)}</span>
                        </div>
                        <div className="text-xs text-gray-500">({product.reviewCount} reviews)</div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">No rating</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-gray-900">
                      {new Date(product.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewProduct(product.id)}
                        className="text-gray-400 hover:text-gray-600"
                        title="View Product"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditProduct(product.id)}
                        className="text-gray-400 hover:text-gray-600"
                        title="Edit Product"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-gray-400 hover:text-red-600"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td className="px-4 py-8 text-center text-gray-500" colSpan={7}>
                    {items.length === 0 ? 'No products found in database' : 'No products match your filters'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Form Modal */}
      <ProductForm
        isOpen={showProductForm}
        onClose={() => setShowProductForm(false)}
        onSave={handleSaveProduct}
        initialData={editingProduct ? {
          name: editingProduct.name,
          description: '',
          price: editingProduct.price.toString(),
          originalPrice: editingProduct.originalPrice?.toString() || '',
          category: editingProduct.category,
          status: editingProduct.status as any,
          inStock: editingProduct.inStock,
          isNew: editingProduct.isNew,
          colors: [],
          sizes: [],
          brand: '',
          features: [],
          images: editingProduct.images || []
        } : undefined}
      />
    </div>
  );
};

export default Products;