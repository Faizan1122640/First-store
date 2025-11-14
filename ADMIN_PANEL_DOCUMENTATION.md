# Admin Panel Documentation

## Overview

This admin panel provides comprehensive management capabilities for your e-commerce store. It includes features for managing users, products, orders, and system settings with a modern, responsive interface.

## Features

### 1. Dashboard
- **Key Metrics**: Real-time statistics for users, products, orders, and revenue
- **Growth Indicators**: Month-over-month growth percentages
- **Interactive Charts**: Sales trends, order analytics, and category distribution
- **Recent Activity**: Latest users and orders with quick actions

### 2. User Management
- **User List**: View all registered users with search and filter capabilities
- **User Details**: Email, registration date, and account status
- **Bulk Actions**: Select multiple users for batch operations
- **Real-time Updates**: Live user count and new user notifications
- **User Actions**: Email users directly or delete accounts

### 3. Product Management
- **Product Catalog**: Grid view with images, pricing, and stock status
- **CRUD Operations**: Create, read, update, and delete products
- **Advanced Search**: Filter by name, description, and category
- **Stock Management**: Track inventory levels and out-of-stock items
- **Featured Products**: Highlight special products
- **Image Management**: Product image upload and display

### 4. Order Management
- **Order Tracking**: Monitor all orders with status updates
- **Order Details**: Customer info, items, totals, and shipping
- **Status Management**: Update order status (pending, processing, shipped, delivered, cancelled)
- **Order Summary**: Visual cards showing order distribution
- **Search & Filter**: Find orders by customer, email, or ID
- **Revenue Tracking**: Total revenue calculations

### 5. Settings
- **General Settings**: Store name, contact information, currency, and timezone
- **Notification Settings**: Email and SMS notification preferences
- **Appearance**: Theme colors and visual customization
- **Feature Toggles**: Enable/disable store features (coupons, wishlist, reviews)
- **Maintenance Mode**: Toggle store availability

## Admin Authentication

### Access Control
- **Admin Role**: Users must be assigned admin role in the `admins` table
- **Protected Routes**: All admin pages require authentication
- **Session Management**: Automatic session handling with Supabase

### Making a User Admin
1. Navigate to the admin panel (requires existing admin access)
2. Go to Users management
3. Find the user you want to make admin
4. Use the admin creation tools available in the admin components

## Technical Implementation

### Frontend Components
- **React + TypeScript**: Modern, type-safe development
- **Tailwind CSS**: Responsive, utility-first styling
- **Zustand**: State management for admin data
- **Recharts**: Interactive charts and data visualization
- **Lucide React**: Consistent iconography

### Backend Integration
- **Supabase**: Database and authentication
- **Real-time Updates**: Live data synchronization
- **Row Level Security**: Secure data access
- **API Integration**: RESTful API for data operations

### Database Schema
- **admins**: Admin user roles and permissions
- **auth.users**: Authentication data (Supabase Auth)
- **Products**: Product catalog (mock data currently)
- **Orders**: Order management (mock data currently)

## Usage Instructions

### Accessing the Admin Panel
1. Log in to your store account
2. If you have admin privileges, navigate to `/admin`
3. Use the sidebar navigation to access different sections

### Managing Products
1. Go to Products section
2. Click "Add Product" to create new products
3. Use the edit button to modify existing products
4. Use the delete button to remove products
5. Filter products by category or search by name

### Managing Orders
1. Go to Orders section
2. View all orders in the table format
3. Update order status using the dropdown
4. Search orders by customer name, email, or order ID
5. Monitor order statistics in the summary cards

### Managing Users
1. Go to Users section
2. View all registered users
3. Search users by email or name
4. Select multiple users for bulk operations
5. Email users directly or delete accounts

### Configuring Settings
1. Go to Settings section
2. Navigate through the tabs (General, Notifications, Appearance, Features)
3. Modify settings as needed
4. Click "Save Settings" to apply changes

## Security Features

### Authentication
- Secure login with Supabase Auth
- Session management with automatic expiration
- Protected routes requiring authentication

### Authorization
- Role-based access control (RBAC)
- Admin-only sections and actions
- User permission validation

### Data Protection
- Secure API endpoints
- Input validation and sanitization
- Error handling without data exposure

## Customization Options

### Theme Customization
- Primary, secondary, and accent colors
- Dark mode support
- Responsive design for all screen sizes

### Feature Configuration
- Toggle store features on/off
- Configure notification preferences
- Set currency and timezone

## Troubleshooting

### Common Issues
1. **Admin Access Denied**: Ensure user has admin role in database
2. **Data Not Loading**: Check Supabase connection and permissions
3. **Charts Not Displaying**: Verify Recharts library installation

### Admin Access Solutions
- Use the admin creation tools in the admin components
- Check database permissions for the `admins` table
- Verify Supabase environment variables

## Future Enhancements

### Planned Features
- Advanced analytics and reporting
- Inventory management system
- Customer support ticketing
- Marketing campaign management
- Advanced user roles and permissions
- Multi-store management
- API rate limiting and usage analytics

### Performance Optimizations
- Data caching strategies
- Pagination for large datasets
- Image optimization and CDN integration
- Database query optimization

## Support

For technical support or feature requests, please refer to the project documentation or contact the development team.

---

**Note**: This admin panel is built with modern web technologies and follows best practices for security, performance, and user experience. Regular updates and maintenance are recommended to ensure optimal functionality.