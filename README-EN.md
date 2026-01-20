# ShopHub - Full-Stack E-Commerce Platform

A modern, feature-rich e-commerce application built with Next.js, Node.js, and MongoDB.

## 🚀 Features

### Frontend (Next.js)
- **Modern UI/UX** - Responsive design with Tailwind CSS
- **Product Management** - Browse, search, filter products
- **Shopping Cart** - Persistent cart functionality
- **User Authentication** - Login, register, profile management
- **Order Management** - Order history and tracking
- **Wishlist System** - Save favorite products
- **Advanced Search** - Full-text search with filters
- **Admin Dashboard** - Complete admin management panel

### Backend (Node.js/Express)
- **RESTful API** - Well-structured API endpoints
- **JWT Authentication** - Secure user authentication
- **Database Integration** - MongoDB with Mongoose
- **Payment Gateway** - Stripe/PayPal integration
- **Email Service** - Nodemailer with templates
- **File Upload** - Product image management
- **Security** - Helmet, CORS, rate limiting

### Admin Features
- **Dashboard Analytics** - Sales, orders, user metrics
- **Product Management** - CRUD operations, inventory
- **Order Management** - Status updates, tracking, CSV export
- **User Management** - Role-based access control
- **Email Campaigns** - Marketing and transactional emails
- **Reports & Analytics** - Business intelligence dashboard

### External Integrations
- **Payment Processors** - Stripe, PayPal
- **Email Services** - SMTP, SendGrid, Mailgun
- **Search APIs** - External price comparison
- **Analytics** - Google Analytics, custom tracking
- **Social Media** - OAuth integration ready

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14
- **Language**: JavaScript/React
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **File Upload**: Multer
- **Email**: Nodemailer
- **Security**: Helmet, CORS, Rate Limiting

### Development Tools
- **Version Control**: Git
- **Package Manager**: npm
- **Environment**: dotenv
- **Code Quality**: ESLint, Prettier

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- MongoDB 5.0+
- npm or yarn

### Backend Setup
1. Clone the repository
2. Navigate to backend directory
3. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
4. Create environment file:
   ```bash
   cp .env.example .env
   ```
5. Configure environment variables:
   ```bash
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your-jwt-secret
   EMAIL_HOST=smtp.gmail.com
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   STRIPE_SECRET_KEY=your-stripe-secret
   PAYPAL_CLIENT_ID=your-paypal-client-id
   ```
6. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to frontend directory
2. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Create environment file:
   ```bash
   cp .env.example .env.local
   ```
4. Configure environment variables:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your-stripe-key
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

## 🌐 Access Points

### Frontend
- **Main Application**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin

### Backend API
- **API Base URL**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

### Admin Access
- **Default Admin**: admin@shophub.com / admin123
- **Admin Dashboard**: http://localhost:3000/admin

## 📊 Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String,
  password: String, // hashed
  role: String, // user, admin, moderator
  status: String, // active, inactive, suspended
  addresses: [AddressSchema],
  preferences: Object,
  createdAt: Date,
  lastLogin: Date
}
```

### Products Collection
```javascript
{
  name: String,
  description: String,
  price: Number,
  originalPrice: Number,
  category: ObjectId,
  brand: String,
  images: [ImageSchema],
  inventory: {
    quantity: Number,
    lowStockThreshold: Number
  },
  rating: {
    average: Number,
    count: Number
  },
  status: String, // active, inactive
  createdAt: Date
}
```

### Orders Collection
```javascript
{
  orderNumber: String,
  user: ObjectId,
  items: [OrderItemSchema],
  total: Number,
  status: String, // pending, confirmed, processing, shipped, delivered
  shippingAddress: AddressSchema,
  paymentMethod: String,
  paymentStatus: String,
  trackingNumber: String,
  createdAt: Date
}
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/forgot-password` - Password reset

### Products
- `GET /api/products` - List products with filters
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (admin)

### Search
- `GET /api/search` - Advanced search with filters
- `GET /api/search/suggestions` - Search suggestions
- `GET /api/search/trending` - Trending searches

### Email
- `POST /api/email/welcome` - Send welcome email
- `POST /api/email/promotional` - Send campaign
- `GET /api/email/stats` - Email analytics

## 🎨 UI Components

### Product Display
- Product cards with images and pricing
- Product detail pages with reviews
- Product comparison functionality
- Wishlist and cart integration

### User Interface
- Responsive navigation with search
- User profile management
- Order history and tracking
- Address book management

### Admin Dashboard
- Analytics and reporting
- Product management interface
- Order management system
- User management with roles
- Email campaign manager

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt for password security
- **Rate Limiting** - Prevent brute force attacks
- **CORS Configuration** - Cross-origin security
- **Input Validation** - Express-validator middleware
- **Helmet.js** - Security headers
- **Admin Authorization** - Role-based access control

## 📧 Email Templates

### Transactional Emails
- Welcome email for new users
- Order confirmation and receipts
- Shipping notifications
- Delivery confirmations
- Password reset emails
- Review reminders

### Marketing Emails
- Promotional campaigns
- Newsletter templates
- Special offers and discounts
- Abandoned cart reminders

## 🚀 Deployment

### Production Deployment
1. **Environment Setup**
   - Configure production environment variables
   - Set up production database
   - Configure email services

2. **Build Process**
   ```bash
   # Frontend build
   cd frontend
   npm run build
   
   # Backend production
   cd backend
   npm start
   ```

3. **Deployment Options**
   - **Vercel** (Frontend)
   - **Heroku** (Backend)
   - **AWS** (Full stack)
   - **DigitalOcean** (Full stack)

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up -d
```

## 🧪 Testing

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Test Coverage
- Unit tests for API endpoints
- Integration tests for user flows
- Component testing for React components
- E2E testing with Cypress

## 📈 Performance Optimization

### Frontend
- **Code Splitting** - Dynamic imports
- **Image Optimization** - Next.js Image component
- **Caching** - Browser and CDN caching
- **Lazy Loading** - Components and images

### Backend
- **Database Indexing** - MongoDB indexes
- **API Caching** - Redis for frequent queries
- **Compression** - Gzip compression
- **Pagination** - Efficient data loading

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Email: support@shophub.com
- Documentation: [Wiki](https://github.com/username/shophub/wiki)

## 🎯 Roadmap

### Phase 2 Features
- [ ] Mobile app (React Native)
- [ ] Multi-vendor marketplace
- [ ] Advanced analytics dashboard
- [ ] AI-powered recommendations
- [ ] Real-time chat support

### Phase 3 Features
- [ ] International shipping
- [ ] Multi-currency support
- [ ] Subscription services
- [ ] Loyalty program
- [ ] Social commerce integration

---

**Built with ❤️ using modern web technologies**
