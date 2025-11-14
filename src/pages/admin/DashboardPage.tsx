import React, { useState, useEffect } from 'react';
import { Users, Package, ShoppingCart, DollarSign, TrendingUp, Eye, Calendar, TrendingDown } from 'lucide-react';
import { getSupabase } from '../../lib/supabase';
import AdminStats from '../../components/Admin/AdminStats';
import DashboardCharts from '../../components/Admin/DashboardCharts';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  userGrowth: string;
  productGrowth: string;
  orderGrowth: string;
  revenueGrowth: string;
  recentOrders: any[];
  recentUsers: any[];
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    userGrowth: '+12%',
    productGrowth: '+8%',
    orderGrowth: '+23%',
    revenueGrowth: '+15%',
    recentOrders: [],
    recentUsers: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const supabase = getSupabase();
      
      // Fetch users count
      const { count: usersCount } = await supabase
        .from('auth.users')
        .select('*', { count: 'exact', head: true });

      // Fetch products count (using mock data for now)
      const productsCount = 24; // Mock data count

      // Fetch orders count (mock data)
      const ordersCount = 156;

      // Fetch recent users
      const { data: recentUsersData } = await supabase
        .from('auth.users')
        .select('id, email, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      // Mock recent orders
      const mockRecentOrders = [
        { id: 'ORD001', customer: 'John Doe', total: 129.99, status: 'completed', date: '2024-01-15' },
        { id: 'ORD002', customer: 'Jane Smith', total: 89.50, status: 'processing', date: '2024-01-14' },
        { id: 'ORD003', customer: 'Bob Johnson', total: 245.00, status: 'completed', date: '2024-01-14' },
        { id: 'ORD004', customer: 'Alice Brown', total: 67.25, status: 'pending', date: '2024-01-13' },
        { id: 'ORD005', customer: 'Charlie Wilson', total: 198.75, status: 'completed', date: '2024-01-13' },
      ];

      setStats({
        totalUsers: usersCount || 0,
        totalProducts: productsCount,
        totalOrders: ordersCount,
        totalRevenue: 12543.75,
        userGrowth: '+12%',
        productGrowth: '+8%',
        orderGrowth: '+23%',
        revenueGrowth: '+15%',
        recentOrders: mockRecentOrders,
        recentUsers: recentUsersData || [],
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sample data for charts
  const salesData = [
    { month: 'Jan', sales: 12543.75, orders: 156 },
    { month: 'Feb', sales: 15234.50, orders: 189 },
    { month: 'Mar', sales: 18765.25, orders: 223 },
    { month: 'Apr', sales: 16432.80, orders: 198 },
    { month: 'May', sales: 19876.15, orders: 245 },
    { month: 'Jun', sales: 21345.90, orders: 267 },
  ];

  const categoryData = [
    { name: 'Electronics', value: 45678, color: '#3B82F6' },
    { name: 'Clothing', value: 34210, color: '#10B981' },
    { name: 'Home & Garden', value: 28900, color: '#F59E0B' },
    { name: 'Sports', value: 23450, color: '#EF4444' },
    { name: 'Books', value: 18750, color: '#8B5CF6' },
    { name: 'Other', value: 12500, color: '#06B6D4' },
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow p-6">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Welcome to your admin dashboard</p>
      </div>

      {/* Enhanced Stats Grid */}
      <AdminStats stats={stats} />

      {/* Charts Section */}
      <DashboardCharts salesData={salesData} categoryData={categoryData} />

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Users */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Users</h3>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {stats.recentUsers.map((user) => (
              <div key={user.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user.email}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Joined {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Active
                </span>
              </div>
            ))}
            {stats.recentUsers.length === 0 && (
              <div className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                No recent users found
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Orders</h3>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {stats.recentOrders.map((order) => (
              <div key={order.id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{order.id}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">${order.total}</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    order.status === 'completed' ? 'bg-green-100 text-green-800' :
                    order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;