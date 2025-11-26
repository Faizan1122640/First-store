# E-commerce Store Setup Guide

This guide will help you set up the complete e-commerce store with admin panel, customer interface, and database integration.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account and project

### Step 1: Environment Setup

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Copy your Project URL and Anon Key

2. **Configure Environment Variables**
   ```bash
   # Create .env file in the root directory
   touch .env
   ```

   Add the following to your `.env` file:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

### Step 2: Database Setup

1. **Run the Database Setup Script**
   - Open your Supabase project dashboard
   - Go to the SQL Editor
   - Copy and paste the contents of `setup_database.sql`
   - Click "Run" to execute the script

2. **Verify Database Setup**
   - Check that all tables were created: `categories`, `products`, `orders`, `order_items`, `admins`
   - Verify that RLS policies are enabled

### Step 3: Admin User Setup

1. **Create the Admin User**
   ```bash
   npm run setup:admin
   ```

   This will:
   - Create an admin user with email: `admin@test.com`
   - Set password: `Admin123!`
   - Add the user to the admins table

2. **Alternative: Manual Admin Creation**
   If the script fails, you can manually create the admin user:
   - Sign up at `http://localhost:5174/register` with `admin@test.com`
   - Run: `npm run setup:admin` to add admin privileges

### Step 4: Start the Application

```bash
npm run dev
```

The application will be available at:
- **Store Frontend**: `http://localhost:5174`
- **Admin Login**: `http://localhost:5174/admin/login`

## 🔐 Admin Access

### Login Credentials
- **Email**: `admin@test.com`
- **Password**: `Admin123!`

### Admin Panel Features
- **Dashboard**: Overview with statistics
- **Products**: Manage inventory, add/edit products
- **Orders**: Track and manage customer orders
- **Users**: Manage customer accounts
- **Settings**: Configure store preferences

## 🛒 Customer Features

### Shopping Experience
- Browse products by category
- Search and filter products
- Add items to cart with quantity selection
- Choose colors and sizes
- Secure checkout with multiple payment options
- Order tracking

### Checkout Process
- Multiple delivery options (Standard, Express, Overnight)
- Payment methods (Cash on Delivery, Credit Card, Digital Wallet)
- Promo code support (try: `SAVE10` or `SAVE20`)
- Order confirmation via email

## 📊 Database Structure

### Core Tables
- **categories**: Product categories
- **products**: Product inventory and details
- **orders**: Customer orders and shipping info
- **order_items**: Individual items within orders
- **admins**: Admin user management

### Security Features
- Row Level Security (RLS) on all tables
- Admin-only access to sensitive operations
- User-specific order visibility
- Secure file upload for product images

## 🔧 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run check        # Type checking
npm run setup:admin  # Setup admin user
npm run setup:db     # Database setup instructions
```

### File Structure
```
src/
├── components/           # Reusable UI components
├── pages/               # Page components
│   ├── admin/          # Admin panel pages
│   └── ...             # Customer pages
├── store/              # Zustand state management
├── lib/                # Utility functions
└── styles/             # CSS styles

supabase/
└── migrations/         # Database migration files
```

## 🐛 Troubleshooting

### Common Issues

1. **Supabase Connection Error**
   - Verify your `.env` file has correct values
   - Check your Supabase project is active
   - Ensure RLS policies are properly configured

2. **Admin Access Denied**
   - Run `npm run setup:admin` to create admin user
   - Check user is added to `admins` table
   - Verify email and password are correct

3. **Database Issues**
   - Re-run `setup_database.sql` in Supabase SQL Editor
   - Check that all tables and indexes were created
   - Verify RLS policies are enabled

4. **Build Errors**
   ```bash
   npm install          # Reinstall dependencies
   npm run check        # Check TypeScript types
   npm run lint         # Check for linting issues
   ```

### Getting Help

1. **Check the Console**
   - Open browser DevTools
   - Look for JavaScript errors
   - Check network requests to Supabase

2. **Verify Setup**
   - Ensure all steps in the setup guide were completed
   - Check environment variables are correct
   - Verify database tables exist

3. **Reset Development Environment**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

## 🚀 Deployment

### Production Setup

1. **Environment Variables**
   - Set production environment variables in your hosting platform
   - Update Supabase CORS settings to include your domain

2. **Build Application**
   ```bash
   npm run build
   ```

3. **Database Considerations**
   - Use Supabase's production environment
   - Set up proper authentication providers
   - Configure email templates

4. **Security**
   - Enable HTTPS
   - Set up proper CORS policies
   - Review RLS policies for production data

## 📝 Additional Features

### Future Enhancements
- Real-time order notifications
- Advanced product search
- Customer reviews and ratings
- Inventory management alerts
- Email marketing integration
- Analytics and reporting
- Multi-currency support
- International shipping

### Extending the Admin Panel
- Add custom admin roles
- Create specialized dashboards
- Implement workflow automation
- Add advanced filtering
- Custom reporting tools

## 🤝 Contributing

When adding new features:
1. Follow the existing code structure
2. Use TypeScript for type safety
3. Test admin and customer interfaces
4. Update database migrations if needed
5. Document new features in SETUP.md

## 📄 License

This project is for educational and development purposes. Please ensure you have proper licenses for any production deployment.