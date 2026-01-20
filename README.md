# E-commerce Full-stack Application

Website bán hàng đầy đủ tính năng được xây dựng với:

## Tech Stack
- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: JWT
- **Payment**: Stripe, PayPal, VNPay
- **Admin**: Custom React Admin Dashboard

## Features
- 🛒 Shopping cart
- 👤 User authentication & authorization
- 📦 Product management
- 💳 Payment integration
- 📊 Admin dashboard
- 🔍 Product search & filtering
- 📱 Responsive design

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB
- Git

### Installation
```bash
# Clone repository
git clone <repository-url>
cd ecommerce-fullstack

# Install all dependencies
npm run install-all

# Setup environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Running the Application
```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run server  # Backend on http://localhost:5000
npm run client  # Frontend on http://localhost:3000
```

## Project Structure
```
├── frontend/          # Next.js frontend
├── backend/           # Node.js/Express backend
├── shared/            # Shared types and utilities
└── docs/             # Documentation
```

## Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id
```
