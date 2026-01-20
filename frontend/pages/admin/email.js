import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import axios from 'axios';
import { 
  Mail, 
  Send, 
  Users, 
  BarChart3, 
  Settings,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Bell,
  Megaphone,
  MessageSquare,
  Star,
  ShoppingBag
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminEmail() {
  const router = useRouter();
  
  const [emailStats, setEmailStats] = useState({
    totalSent: 0,
    totalDelivered: 0,
    totalOpened: 0,
    totalClicked: 0,
    bounceRate: 0,
    averageOpenRate: 0,
    averageClickRate: 0,
    recentActivity: []
  });
  
  const [isConfigured, setIsConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Promotional email form
  const [promoForm, setPromoForm] = useState({
    subject: '',
    message: '',
    targetAudience: 'all'
  });
  
  // Test email form
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [sendingPromo, setSendingPromo] = useState(false);
  const [sendingReminders, setSendingReminders] = useState(false);

  useEffect(() => {
    fetchEmailStats();
    verifyEmailConfig();
  }, []);

  const fetchEmailStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/email/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setEmailStats(response.data);
    } catch (error) {
      console.error('Error fetching email stats:', error);
      toast.error('Failed to fetch email statistics');
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailConfig = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/email/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setIsConfigured(response.data.configured);
    } catch (error) {
      console.error('Error verifying email config:', error);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail) {
      toast.error('Please enter a test email address');
      return;
    }

    setSendingTest(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/email/test`, {
        testEmail
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Test email sent successfully!');
      setTestEmail('');
    } catch (error) {
      console.error('Error sending test email:', error);
      toast.error('Failed to send test email');
    } finally {
      setSendingTest(false);
    }
  };

  const sendPromotionalEmail = async () => {
    if (!promoForm.subject || !promoForm.message) {
      toast.error('Please fill in all fields');
      return;
    }

    setSendingPromo(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/email/promotional`, promoForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success(`Promotional email sent to ${response.data.recipients} users!`);
      setPromoForm({ subject: '', message: '', targetAudience: 'all' });
      fetchEmailStats(); // Refresh stats
    } catch (error) {
      console.error('Error sending promotional email:', error);
      toast.error('Failed to send promotional email');
    } finally {
      setSendingPromo(false);
    }
  };

  const sendReviewReminders = async () => {
    setSendingReminders(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/email/review-reminders`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success(`Review reminders sent to ${response.data.remindersSent} customers!`);
      fetchEmailStats(); // Refresh stats
    } catch (error) {
      console.error('Error sending review reminders:', error);
      toast.error('Failed to send review reminders');
    } finally {
      setSendingReminders(false);
    }
  };

  const formatPercentage = (value) => {
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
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
        <title>Email Management - Admin</title>
        <meta name="description" content="Manage email notifications and campaigns" />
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
                  <Mail className="w-5 h-5 mr-2" />
                  Back to Dashboard
                </button>
                <h1 className="text-xl font-semibold">Email Management</h1>
              </div>

              <div className="flex items-center space-x-2">
                <div className={`flex items-center px-3 py-1 rounded-full text-sm ${
                  isConfigured ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {isConfigured ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Configured
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 mr-1" />
                      Not Configured
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
                { id: 'templates', label: 'Templates', icon: MessageSquare },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-1 py-4 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'overview' && (
            <div>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Send className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-2xl font-bold text-gray-900">{formatNumber(emailStats.totalSent)}</p>
                      <p className="text-sm text-gray-500">Total Sent</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-100 rounded-full">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-2xl font-bold text-gray-900">{formatNumber(emailStats.totalDelivered)}</p>
                      <p className="text-sm text-gray-500">Delivered</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Eye className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-2xl font-bold text-gray-900">{formatPercentage(emailStats.averageOpenRate)}</p>
                      <p className="text-sm text-gray-500">Open Rate</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-orange-100 rounded-full">
                      <AlertCircle className="w-6 h-6 text-orange-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-2xl font-bold text-gray-900">{formatPercentage(emailStats.bounceRate)}</p>
                      <p className="text-sm text-gray-500">Bounce Rate</p>
                    </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Email Activity</h3>
                <div className="space-y-4">
                  {emailStats.recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center">
                        <div className={`p-2 rounded-full mr-4 ${
                          activity.type === 'welcome' ? 'bg-blue-100' :
                          activity.type === 'order_confirmation' ? 'bg-green-100' :
                          activity.type === 'promotional' ? 'bg-purple-100' :
                          'bg-orange-100'
                        }`}>
                          {activity.type === 'welcome' && <Bell className="w-4 h-4 text-blue-600" />}
                          {activity.type === 'order_confirmation' && <ShoppingBag className="w-4 h-4 text-green-600" />}
                          {activity.type === 'promotional' && <Megaphone className="w-4 h-4 text-purple-600" />}
                          {activity.type === 'review_reminder' && <Star className="w-4 h-4 text-orange-600" />}
                        </div>
                        <div>
                          <p className="font-medium capitalize">{activity.type.replace('_', ' ')}</p>
                          <p className="text-sm text-gray-500">
                            {activity.sent} sent, {activity.delivered} delivered, {activity.opened} opened
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Open Rate</p>
                        <p className="font-medium">
                          {activity.delivered > 0 ? formatPercentage((activity.opened / activity.delivered) * 100) : '0%'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'campaigns' && (
            <div className="space-y-8">
              {/* Promotional Email */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Send Promotional Email</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
                    <select
                      value={promoForm.targetAudience}
                      onChange={(e) => setPromoForm({ ...promoForm, targetAudience: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="all">All Users</option>
                      <option value="active">Active Users</option>
                      <option value="premium">Premium Users</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                    <input
                      type="text"
                      value={promoForm.subject}
                      onChange={(e) => setPromoForm({ ...promoForm, subject: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter email subject..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <textarea
                      value={promoForm.message}
                      onChange={(e) => setPromoForm({ ...promoForm, message: e.target.value })}
                      rows={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Enter your promotional message..."
                    />
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={sendPromotionalEmail}
                      disabled={sendingPromo}
                      className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center"
                    >
                      {sendingPromo ? (
                        <>
                          <div className="spinner w-4 h-4 mr-2"></div>
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Send Campaign
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Review Reminders */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Review Reminders</h3>
                <p className="text-gray-600 mb-4">
                  Send review reminder emails to customers who received their orders 7 days ago.
                </p>
                <button
                  onClick={sendReviewReminders}
                  disabled={sendingReminders}
                  className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center"
                >
                  {sendingReminders ? (
                    <>
                      <div className="spinner w-4 h-4 mr-2"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Star className="w-4 h-4 mr-2" />
                      Send Review Reminders
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Email Templates</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { name: 'Welcome Email', icon: Bell, type: 'welcome' },
                  { name: 'Order Confirmation', icon: ShoppingBag, type: 'order_confirmation' },
                  { name: 'Order Shipped', icon: Send, type: 'order_shipped' },
                  { name: 'Order Delivered', icon: CheckCircle, type: 'order_delivered' },
                  { name: 'Password Reset', icon: Settings, type: 'password_reset' },
                  { name: 'Review Reminder', icon: Star, type: 'review_reminder' }
                ].map((template) => (
                  <div key={template.type} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center mb-3">
                      <template.icon className="w-5 h-5 text-primary-600 mr-2" />
                      <h4 className="font-medium">{template.name}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      Automated email template for {template.name.toLowerCase()}
                    </p>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Edit Template
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Test Email */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Test Email Configuration</h3>
                <div className="flex space-x-4">
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter test email address..."
                  />
                  <button
                    onClick={sendTestEmail}
                    disabled={sendingTest}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                  >
                    {sendingTest ? (
                      <>
                        <div className="spinner w-4 h-4 mr-2"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Test
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Configuration Status */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Configuration Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <Mail className="w-5 h-5 text-gray-600 mr-3" />
                      <span>Email Service</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      isConfigured ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {isConfigured ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center">
                      <Settings className="w-5 h-5 text-gray-600 mr-3" />
                      <span>SMTP Settings</span>
                    </div>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      Configured
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
