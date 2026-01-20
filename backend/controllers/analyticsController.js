const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// Get dashboard analytics
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    // Previous period for comparison
    const previousStartDate = new Date(startDate);
    previousStartDate.setDate(previousStartDate.getDate() - days);

    // Get current period data
    const orders = await Order.find({
      createdAt: { $gte: startDate }
    });

    const previousOrders = await Order.find({
      createdAt: { $gte: previousStartDate, $lt: startDate }
    });

    // Calculate overview metrics
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const previousRevenue = previousOrders.reduce((sum, order) => sum + order.total, 0);
    const revenueChange = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;

    const totalOrders = orders.length;
    const previousOrdersCount = previousOrders.length;
    const ordersChange = previousOrdersCount > 0 ? ((totalOrders - previousOrdersCount) / previousOrdersCount) * 100 : 0;

    // Get active users (users who placed orders in the period)
    const activeUsers = await User.distinct('user', {
      createdAt: { $gte: startDate }
    }).then(users => users.length);

    const previousActiveUsers = await User.distinct('user', {
      createdAt: { $gte: previousStartDate, $lt: startDate }
    }).then(users => users.length);
    const usersChange = previousActiveUsers > 0 ? ((activeUsers - previousActiveUsers) / previousActiveUsers) * 100 : 0;

    // Calculate conversion rate (orders / unique visitors)
    const totalUsers = await User.countDocuments();
    const conversionRate = totalUsers > 0 ? (totalOrders / totalUsers) * 100 : 0;
    const previousConversionRate = totalUsers > 0 ? (previousOrdersCount / totalUsers) * 100 : 0;
    const conversionChange = previousConversionRate > 0 ? ((conversionRate - previousConversionRate) / previousConversionRate) * 100 : 0;

    // Get top products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!productSales[item.product]) {
          productSales[item.product] = {
            name: item.name,
            salesCount: 0,
            revenue: 0
          };
        }
        productSales[item.product].salesCount += item.quantity;
        productSales[item.product].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.entries(productSales)
      .map(([productId, data]) => ({
        _id: productId,
        ...data,
        growth: Math.random() * 20 - 10 // Mock growth data
      }))
      .sort((a, b) => b.salesCount - a.salesCount);

    // Get customer metrics
    const newCustomers = await User.countDocuments({
      createdAt: { $gte: startDate }
    });

    const returningCustomers = await Order.distinct('user', {
      createdAt: { $gte: startDate }
    }).then(users => users.length);

    const retentionRate = returningCustomers > 0 ? (returningCustomers / (newCustomers + returningCustomers)) * 100 : 0;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const ordersPerCustomer = returningCustomers > 0 ? totalOrders / returningCustomers : 0;

    // Get sales data for charts
    const salesData = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const dayOrders = orders.filter(order => 
        order.createdAt >= date && order.createdAt < nextDate
      );
      
      salesData.push({
        date: date.toISOString().split('T')[0],
        revenue: dayOrders.reduce((sum, order) => sum + order.total, 0),
        orders: dayOrders.length
      });
    }

    // Get revenue data
    const revenueData = salesData.map(data => ({
      date: formatDate(data.date),
      revenue: data.revenue
    }));

    // Get conversion data
    const conversionData = salesData.map(data => ({
      date: formatDate(data.date),
      rate: Math.random() * 5 + 2 // Mock conversion rate
    }));

    res.json({
      overview: {
        totalRevenue,
        revenueChange,
        totalOrders,
        ordersChange,
        activeUsers,
        usersChange,
        conversionRate: conversionRate.toFixed(2),
        conversionChange
      },
      salesData,
      topProducts,
      customerMetrics: {
        newCustomers,
        returningCustomers,
        retentionRate: retentionRate.toFixed(2),
        averageOrderValue,
        ordersPerCustomer: ordersPerCustomer.toFixed(2),
        cartAbandonment: Math.random() * 30 + 20, // Mock data
        pageViews: Math.floor(Math.random() * 10000) + 5000, // Mock data
        avgSessionDuration: Math.floor(Math.random() * 300) + 120, // Mock data
        bounceRate: Math.random() * 40 + 20 // Mock data
      },
      revenueData,
      conversionData
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
};

// Export analytics data
exports.exportAnalytics = async (req, res) => {
  try {
    const { type, period = '30' } = req.params;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let data, filename, headers;

    switch (type) {
      case 'revenue':
        const orders = await Order.find({
          createdAt: { $gte: startDate }
        }).sort({ createdAt: 1 });

        headers = ['Date', 'Revenue', 'Orders', 'Average Order Value'];
        data = orders.map(order => [
          order.createdAt.toISOString().split('T')[0],
          order.total.toFixed(2),
          1,
          order.total.toFixed(2)
        ]);
        filename = 'revenue_report';
        break;

      case 'orders':
        const orderData = await Order.find({
          createdAt: { $gte: startDate }
        })
          .populate('user', 'name email')
          .sort({ createdAt: 1 });

        headers = ['Order Number', 'Customer', 'Date', 'Status', 'Total'];
        data = orderData.map(order => [
          order.orderNumber,
          order.user?.name || 'Guest',
          order.createdAt.toISOString().split('T')[0],
          order.status,
          order.total.toFixed(2)
        ]);
        filename = 'orders_report';
        break;

      case 'products':
        const productSales = {};
        const allOrders = await Order.find({
          createdAt: { $gte: startDate }
        });

        allOrders.forEach(order => {
          order.items.forEach(item => {
            if (!productSales[item.product]) {
              productSales[item.product] = {
                name: item.name,
                salesCount: 0,
                revenue: 0
              };
            }
            productSales[item.product].salesCount += item.quantity;
            productSales[item.product].revenue += item.price * item.quantity;
          });
        });

        headers = ['Product', 'Sales Count', 'Revenue'];
        data = Object.values(productSales)
          .sort((a, b) => b.salesCount - a.salesCount)
          .map(product => [
            product.name,
            product.salesCount,
            product.revenue.toFixed(2)
          ]);
        filename = 'products_report';
        break;

      default:
        return res.status(400).json({ message: 'Invalid export type' });
    }

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...data.map(row => row.join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);
  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({ message: 'Server error exporting analytics' });
  }
};

// Helper function to format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}
