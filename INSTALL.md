# E-commerce Full-stack Installation Guide

## Prerequisites

Make sure you have the following installed on your system:

- **Node.js** (v18 or higher)
- **MongoDB** (running locally or connection string)
- **Git**

## Step 1: Clone and Install Dependencies

```bash
# Navigate to project directory
cd d:\Downloads\vvvv

# Install all dependencies (root, backend, and frontend)
npm run install-all
```

## Step 2: Environment Setup

### Backend Environment Variables

Copy the example environment file and update it:

```bash
# Navigate to backend directory
cd backend

# Copy environment file
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRE=7d

# Stripe (Get keys from https://dashboard.stripe.com/)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# PayPal (Get credentials from https://developer.paypal.com/)
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox

# Email (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5000000

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Frontend Environment Variables

```bash
# Navigate to frontend directory
cd ../frontend

# Copy environment file
cp .env.example .env.local
```

Edit the `.env.local` file:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# PayPal
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id

# App Configuration
NEXT_PUBLIC_APP_NAME=E-Commerce Store
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 3: Start MongoDB

Make sure MongoDB is running on your system:

### Option A: Local MongoDB
```bash
# Start MongoDB service
mongod
```

### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your backend `.env` file

## Step 4: Start the Application

### Method 1: Start Both Frontend and Backend Together

```bash
# From the root directory
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend server on http://localhost:3000

### Method 2: Start Individually

```bash
# Start backend (from root directory)
npm run server

# Start frontend (from root directory) 
npm run client
```

## Step 5: Verify Installation

1. **Backend Health Check**: Open http://localhost:5000/api/health in your browser
   - You should see: `{"status":"OK","timestamp":"..."}`

2. **Frontend**: Open http://localhost:3000 in your browser
   - You should see the ShopHub e-commerce homepage

## Step 6: Create Admin Account

1. Register a new account at http://localhost:3000/login
2. Update the user role to admin in MongoDB:
```javascript
// Connect to MongoDB and run:
db.users.updateOne(
   { email: "your-email@example.com" },
   { $set: { role: "admin" } }
)
```

## Optional: Seed Sample Data

To populate your database with sample products and categories:

```bash
# Navigate to backend directory
cd backend

# Create a seed script (you can create this file manually)
# node utils/seedData.js
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill processes on ports 3000 and 5000
   npx kill-port 3000
   npx kill-port 5000
   ```

2. **MongoDB Connection Error**
   - Verify MongoDB is running
   - Check connection string in `.env`
   - Ensure MongoDB service is started

3. **Module Not Found Errors**
   ```bash
   # Reinstall dependencies
   npm run install-all
   ```

4. **CORS Errors**
   - Verify `FRONTEND_URL` in backend `.env` matches your frontend URL
   - Check that both servers are running

5. **Tailwind CSS Not Working**
   ```bash
   # Navigate to frontend directory
   cd frontend
   
   # Install Tailwind dependencies
   npm install -D tailwindcss postcss autoprefixer @tailwindcss/forms @tailwindcss/typography @tailwindcss/aspect-ratio
   
   # Initialize Tailwind
   npx tailwindcss init -p
   ```

### Development Tips

1. **Hot Reload**: Both frontend and backend support hot reload during development
2. **API Testing**: Use tools like Postman or Insomnia to test backend endpoints
3. **Database Management**: Use MongoDB Compass for GUI database management
4. **Logs**: Check console logs for debugging information

## Production Deployment

For production deployment:

1. **Environment Variables**: Update all environment variables for production
2. **Build Frontend**: `npm run build` in frontend directory
3. **Security**: Enable HTTPS, update CORS settings
4. **Database**: Use MongoDB Atlas or a production MongoDB instance
5. **Payment Gateways**: Use live Stripe and PayPal keys instead of test keys

## Support

If you encounter any issues:

1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Ensure MongoDB is accessible
4. Check that all dependencies are installed

Happy coding! 🚀
