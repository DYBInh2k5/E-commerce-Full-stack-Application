import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  ShoppingCart, 
  Package,
  DollarSign,
  Calendar,
  Download,
  Filter,
  ArrowUp,
  ArrowDown,
  Eye,
  Target,
  Activity
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminAnalytics() {
  const router = useRouter();
  
  const [analytics, setAnalytics] = useState({
    overview: {},
    salesData: [],
    topProducts: [],
    customerMetrics: {},
    revenueData: [],
    conversionData: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');
  const [selectedMetric, setSelectedMetric] = useState('revenue');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/analytics/dashboard?period=${timeRange}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getChangeColor = (value) => {
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getChangeIcon = (value) => {
    return value >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  const exportReport = async (type) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/analytics/export/${type}?period=${timeRange}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      // Create download link
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}_report_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      
      toast.success(`${type} report exported successfully`);
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('Failed to export report');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Analytics & Reports - Admin</title>
        <meta name="description" content="Analytics and reports for admin dashboard" />
      </Head>

      <Toaster position="top-right" />

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <button
                  onClick={() => router.push('/admin')}
                  className="flex items-center text-gray-600 hover:text-gray-900"
                >
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Back to Dashboard
                </button>
                <h1 className="text-xl font-semibold">Analytics & Reports</h1>
              </div>

              <div className="flex items-center space-x-4">
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="365">Last year</option>
                </select>
                
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Filter className="w-5 h-5 mr-2" />
                  Filters
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatPrice(analytics.overview?.totalRevenue || 0)}
                    </p>
                    <div className={`flex items-center text-sm ${getChangeColor(analytics.overview?.revenueChange || 0)}`}>
                      {getChangeIcon(analytics.overview?.revenueChange || 0)}
                      <span className="ml-1">
                        {Math.abs(analytics.overview?.revenueChange || 0)}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Total Orders</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(analytics.overview?.totalOrders || 0)}
                    </p>
                    <div className={`flex items-center text-sm ${getChangeColor(analytics.overview?.ordersChange || 0)}`}>
                      {getChangeIcon(analytics.overview?.ordersChange || 0)}
                      <span className="ml-1">
                        {Math.abs(analytics.overview?.ordersChange || 0)}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <ShoppingCart className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Active Users</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatNumber(analytics.overview?.activeUsers || 0)}
                    </p>
                    <div className={`flex items-center text-sm ${getChangeColor(analytics.overview?.usersChange || 0)}`}>
                      {getChangeIcon(analytics.overview?.usersChange || 0)}
                      <span className="ml-1">
                        {Math.abs(analytics.overview?.usersChange || 0)}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Conversion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analytics.overview?.conversionRate || 0}%
                    </p>
                    <div className={`flex items-center text-sm ${getChangeColor(analytics.overview?.conversionChange || 0)}`}>
                      {getChangeIcon(analytics.overview?.conversionChange || 0)}
                      <span className="ml-1">
                        {Math.abs(analytics.overview?.conversionChange || 0)}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <Target className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Revenue Chart */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Revenue Trend</h3>
                <button
                  onClick={() => exportReport('revenue')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                  <p>Revenue chart visualization</p>
                  <p className="text-sm">Total: {formatPrice(analytics.overview?.totalRevenue || 0)}</p>
                </div>
              </div>
            </div>

            {/* Orders Chart */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Orders Trend</h3>
                <button
                  onClick={() => exportReport('orders')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
              <div className="h-64 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Activity className="w-12 h-12 mx-auto mb-2" />
                  <p>Orders chart visualization</p>
                  <p className="text-sm">Total: {formatNumber(analytics.overview?.totalOrders || 0)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Top Products */}
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Top Products</h3>
              <button
                onClick={() => exportReport('products')}
                className="text-blue-600 hover:text-blue-700"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sales
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Revenue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Growth
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {analytics.topProducts?.slice(0, 10).map((product, index) => (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-gray-500 mr-3">#{index + 1}</span>
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-medium">{formatNumber(product.salesCount)}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="font-medium">{formatPrice(product.revenue)}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`flex items-center text-sm ${getChangeColor(product.growth || 0)}`}>
                          {getChangeIcon(product.growth || 0)}
                          <span className="ml-1">
                            {Math.abs(product.growth || 0)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Customer Metrics */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Customer Acquisition</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">New Customers</span>
                  <span className="font-medium">{formatNumber(analytics.customerMetrics?.newCustomers || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Returning Customers</span>
                  <span className="font-medium">{formatNumber(analytics.customerMetrics?.returningCustomers || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Customer Retention</span>
                  <span className="font-medium">{analytics.customerMetrics?.retentionRate || 0}%</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Order Metrics</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Average Order Value</span>
                  <span className="font-medium">{formatPrice(analytics.customerMetrics?.averageOrderValue || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Orders per Customer</span>
                  <span className="font-medium">{analytics.customerMetrics?.ordersPerCustomer || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Cart Abandonment</span>
                  <span className="font-medium">{analytics.customerMetrics?.cartAbandonment || 0}%</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Performance</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Page Views</span>
                  <span className="font-medium">{formatNumber(analytics.customerMetrics?.pageViews || 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Session Duration</span>
                  <span className="font-medium">{analytics.customerMetrics?.avgSessionDuration || 0}s</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Bounce Rate</span>
                  <span className="font-medium">{analytics.customerMetrics?.bounceRate || 0}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
