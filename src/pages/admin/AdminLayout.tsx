import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, CheckCircle, FileText } from 'lucide-react';

const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <div className="p-4 text-xl font-semibold">Admin Panel</div>
          <nav className="px-2 space-y-1">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </NavLink>
            <NavLink
              to="/admin/products"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
              <Package className="w-4 h-4" /> Products
            </NavLink>
            <NavLink
              to="/admin/orders"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
              <ShoppingCart className="w-4 h-4" /> Orders
            </NavLink>
          <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
            <Users className="w-4 h-4" /> Users
          </NavLink>
          <NavLink
              to="/admin/moderation"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
              <CheckCircle className="w-4 h-4" /> Moderation
            </NavLink>
          <NavLink
              to="/admin/reports"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
              <FileText className="w-4 h-4" /> Reports
            </NavLink>
          <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md ${isActive ? 'bg-gray-900 text-white' : 'text-gray-800 hover:bg-gray-100'}`
              }
            >
              <Settings className="w-4 h-4" /> Settings
            </NavLink>
          </nav>
        </aside>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;