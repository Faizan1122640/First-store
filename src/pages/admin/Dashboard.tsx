import React from 'react';

const StatCard: React.FC<{ title: string; value: string }> = ({ title, value }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4">
    <div className="text-sm text-gray-500">{title}</div>
    <div className="mt-2 text-2xl font-semibold text-gray-900">{value}</div>
  </div>
);

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Users" value="—" />
        <StatCard title="Products" value="—" />
        <StatCard title="Orders" value="—" />
        <StatCard title="Revenue" value="—" />
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="text-gray-700">Welcome to your admin panel. Use the sidebar to navigate.</div>
      </div>
    </div>
  );
};

export default Dashboard;