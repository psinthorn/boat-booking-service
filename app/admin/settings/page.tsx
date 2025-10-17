'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { 
  Save, 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Globe, 
  Shield, 
  Database, 
  Mail, 
  CreditCard,
  Smartphone,
  Key,
  AlertTriangle,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';

interface SystemSettings {
  general: {
    siteName: string;
    siteDescription: string;
    contactEmail: string;
    contactPhone: string;
    address: string;
    timezone: string;
    currency: string;
    language: string;
  };
  booking: {
    maxAdvanceBookingDays: number;
    minAdvanceBookingHours: number;
    cancellationPolicy: string;
    requireDeposit: boolean;
    depositPercentage: number;
    autoConfirmBookings: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    lineNotifications: boolean;
    adminEmailAlerts: boolean;
    bookingConfirmationEmail: boolean;
    paymentConfirmationEmail: boolean;
    reminderEmails: boolean;
  };
  payment: {
    paypalEnabled: boolean;
    stripeEnabled: boolean;
    bankTransferEnabled: boolean;
    paypalSandbox: boolean;
    paymentProcessingFee: number;
    refundProcessingDays: number;
  };
  security: {
    enforceStrongPasswords: boolean;
    sessionTimeoutMinutes: number;
    maxLoginAttempts: number;
    twoFactorAuth: boolean;
    adminIpWhitelist: string[];
  };
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<SystemSettings>({
    general: {
      siteName: 'Boat Booking Service',
      siteDescription: 'Premium boat tours and charters in beautiful destinations',
      contactEmail: 'contact@boatbooking.com',
      contactPhone: '+1 (555) 123-4567',
      address: '123 Marina Boulevard, Coastal City, CC 12345',
      timezone: 'UTC',
      currency: 'USD',
      language: 'en'
    },
    booking: {
      maxAdvanceBookingDays: 365,
      minAdvanceBookingHours: 24,
      cancellationPolicy: 'Free cancellation up to 24 hours before the tour',
      requireDeposit: true,
      depositPercentage: 25,
      autoConfirmBookings: false
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      lineNotifications: true,
      adminEmailAlerts: true,
      bookingConfirmationEmail: true,
      paymentConfirmationEmail: true,
      reminderEmails: true
    },
    payment: {
      paypalEnabled: true,
      stripeEnabled: false,
      bankTransferEnabled: true,
      paypalSandbox: true,
      paymentProcessingFee: 3.5,
      refundProcessingDays: 5
    },
    security: {
      enforceStrongPasswords: true,
      sessionTimeoutMinutes: 120,
      maxLoginAttempts: 5,
      twoFactorAuth: false,
      adminIpWhitelist: []
    }
  });

  const [showApiKeys, setShowApiKeys] = useState(false);
  const [apiKeys] = useState({
    paypal: 'PAYPAL_CLIENT_ID_*********************',
    stripe: 'sk_test_*********************',
    line: 'LINE_CHANNEL_ACCESS_TOKEN_*********************',
    google: 'GOOGLE_SERVICE_ACCOUNT_*********************'
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // Simulate loading settings from API
      await new Promise(resolve => setTimeout(resolve, 500));
      setLoading(false);
    } catch (error) {
      console.error('Error loading settings:', error);
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Simulate API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSettings = (section: keyof SystemSettings, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const tabs = [
    { id: 'general', name: 'General', icon: SettingsIcon },
    { id: 'booking', name: 'Booking', icon: User },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'payment', name: 'Payment', icon: CreditCard },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'api', name: 'API Keys', icon: Key }
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading settings...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
              System Settings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Configure application settings and preferences
            </p>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:space-x-6">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 mb-6 lg:mb-0">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      activeTab === tab.id
                        ? 'bg-blue-100 text-blue-700 border-blue-300'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Settings Content */}
          <div className="flex-1">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                {/* General Settings */}
                {activeTab === 'general' && (
                  <div className="space-y-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">General Settings</h3>
                    
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Site Name</label>
                        <input
                          type="text"
                          value={settings.general.siteName}
                          onChange={(e) => updateSettings('general', 'siteName', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Currency</label>
                        <select
                          value={settings.general.currency}
                          onChange={(e) => updateSettings('general', 'currency', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        >
                          <option value="USD">USD - US Dollar</option>
                          <option value="EUR">EUR - Euro</option>
                          <option value="GBP">GBP - British Pound</option>
                          <option value="THB">THB - Thai Baht</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Site Description</label>
                        <textarea
                          value={settings.general.siteDescription}
                          onChange={(e) => updateSettings('general', 'siteDescription', e.target.value)}
                          rows={3}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Contact Email</label>
                        <input
                          type="email"
                          value={settings.general.contactEmail}
                          onChange={(e) => updateSettings('general', 'contactEmail', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Contact Phone</label>
                        <input
                          type="tel"
                          value={settings.general.contactPhone}
                          onChange={(e) => updateSettings('general', 'contactPhone', e.target.value)}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Address</label>
                        <textarea
                          value={settings.general.address}
                          onChange={(e) => updateSettings('general', 'address', e.target.value)}
                          rows={2}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Booking Settings */}
                {activeTab === 'booking' && (
                  <div className="space-y-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Booking Settings</h3>
                    
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Max Advance Booking Days</label>
                        <input
                          type="number"
                          value={settings.booking.maxAdvanceBookingDays}
                          onChange={(e) => updateSettings('booking', 'maxAdvanceBookingDays', parseInt(e.target.value))}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Min Advance Booking Hours</label>
                        <input
                          type="number"
                          value={settings.booking.minAdvanceBookingHours}
                          onChange={(e) => updateSettings('booking', 'minAdvanceBookingHours', parseInt(e.target.value))}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Deposit Percentage (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={settings.booking.depositPercentage}
                          onChange={(e) => updateSettings('booking', 'depositPercentage', parseInt(e.target.value))}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Cancellation Policy</label>
                        <textarea
                          value={settings.booking.cancellationPolicy}
                          onChange={(e) => updateSettings('booking', 'cancellationPolicy', e.target.value)}
                          rows={3}
                          className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-4">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={settings.booking.requireDeposit}
                            onChange={(e) => updateSettings('booking', 'requireDeposit', e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                          />
                          <label className="ml-2 block text-sm text-gray-900">Require deposit for bookings</label>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={settings.booking.autoConfirmBookings}
                            onChange={(e) => updateSettings('booking', 'autoConfirmBookings', e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                          />
                          <label className="ml-2 block text-sm text-gray-900">Auto-confirm bookings after payment</label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Notification Settings */}
                {activeTab === 'notifications' && (
                  <div className="space-y-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Notification Settings</h3>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">Email Notifications</h4>
                          <p className="text-sm text-gray-500">Send notifications via email</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.emailNotifications}
                          onChange={(e) => updateSettings('notifications', 'emailNotifications', e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">SMS Notifications</h4>
                          <p className="text-sm text-gray-500">Send notifications via SMS</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.smsNotifications}
                          onChange={(e) => updateSettings('notifications', 'smsNotifications', e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">LINE Notifications</h4>
                          <p className="text-sm text-gray-500">Send notifications via LINE Bot</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.lineNotifications}
                          onChange={(e) => updateSettings('notifications', 'lineNotifications', e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">Admin Email Alerts</h4>
                          <p className="text-sm text-gray-500">Send admin alerts for important events</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.adminEmailAlerts}
                          onChange={(e) => updateSettings('notifications', 'adminEmailAlerts', e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Settings */}
                {activeTab === 'payment' && (
                  <div className="space-y-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Payment Settings</h3>
                    
                    <div className="space-y-6">
                      <div>
                        <h4 className="text-base font-medium text-gray-900 mb-4">Payment Methods</h4>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <CreditCard className="h-5 w-5 text-blue-500 mr-2" />
                              <div>
                                <h5 className="text-sm font-medium text-gray-900">PayPal</h5>
                                <p className="text-sm text-gray-500">Accept payments via PayPal</p>
                              </div>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.payment.paypalEnabled}
                              onChange={(e) => updateSettings('payment', 'paypalEnabled', e.target.checked)}
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            />
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <CreditCard className="h-5 w-5 text-purple-500 mr-2" />
                              <div>
                                <h5 className="text-sm font-medium text-gray-900">Stripe</h5>
                                <p className="text-sm text-gray-500">Accept credit card payments via Stripe</p>
                              </div>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.payment.stripeEnabled}
                              onChange={(e) => updateSettings('payment', 'stripeEnabled', e.target.checked)}
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            />
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <Database className="h-5 w-5 text-gray-500 mr-2" />
                              <div>
                                <h5 className="text-sm font-medium text-gray-900">Bank Transfer</h5>
                                <p className="text-sm text-gray-500">Accept bank transfer payments</p>
                              </div>
                            </div>
                            <input
                              type="checkbox"
                              checked={settings.payment.bankTransferEnabled}
                              onChange={(e) => updateSettings('payment', 'bankTransferEnabled', e.target.checked)}
                              className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Processing Fee (%)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={settings.payment.paymentProcessingFee}
                            onChange={(e) => updateSettings('payment', 'paymentProcessingFee', parseFloat(e.target.value))}
                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Refund Processing Days</label>
                          <input
                            type="number"
                            value={settings.payment.refundProcessingDays}
                            onChange={(e) => updateSettings('payment', 'refundProcessingDays', parseInt(e.target.value))}
                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.payment.paypalSandbox}
                          onChange={(e) => updateSettings('payment', 'paypalSandbox', e.target.checked)}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                        <label className="ml-2 block text-sm text-gray-900">Use PayPal Sandbox (Test Mode)</label>
                      </div>
                    </div>
                  </div>
                )}

                {/* Security Settings */}
                {activeTab === 'security' && (
                  <div className="space-y-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Security Settings</h3>
                    
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Session Timeout (minutes)</label>
                          <input
                            type="number"
                            value={settings.security.sessionTimeoutMinutes}
                            onChange={(e) => updateSettings('security', 'sessionTimeoutMinutes', parseInt(e.target.value))}
                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Max Login Attempts</label>
                          <input
                            type="number"
                            value={settings.security.maxLoginAttempts}
                            onChange={(e) => updateSettings('security', 'maxLoginAttempts', parseInt(e.target.value))}
                            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={settings.security.enforceStrongPasswords}
                            onChange={(e) => updateSettings('security', 'enforceStrongPasswords', e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                          />
                          <label className="ml-2 block text-sm text-gray-900">Enforce strong passwords</label>
                        </div>
                        
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={settings.security.twoFactorAuth}
                            onChange={(e) => updateSettings('security', 'twoFactorAuth', e.target.checked)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                          />
                          <label className="ml-2 block text-sm text-gray-900">Enable two-factor authentication</label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* API Keys */}
                {activeTab === 'api' && (
                  <div className="space-y-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">API Keys & Integrations</h3>
                    
                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                      <div className="flex">
                        <AlertTriangle className="h-5 w-5 text-yellow-400 mr-2" />
                        <div>
                          <h4 className="text-sm font-medium text-yellow-800">Security Warning</h4>
                          <p className="text-sm text-yellow-700 mt-1">
                            API keys are sensitive information. Only share them with authorized personnel.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-base font-medium text-gray-900">API Credentials</h4>
                        <button
                          onClick={() => setShowApiKeys(!showApiKeys)}
                          className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200"
                        >
                          {showApiKeys ? (
                            <>
                              <EyeOff className="h-4 w-4 mr-1" />
                              Hide
                            </>
                          ) : (
                            <>
                              <Eye className="h-4 w-4 mr-1" />
                              Show
                            </>
                          )}
                        </button>
                      </div>
                      
                      {Object.entries(apiKeys).map(([service, key]) => (
                        <div key={service} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 capitalize">{service}</h5>
                            <p className="text-sm text-gray-500 font-mono">
                              {showApiKeys ? key : key}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="text-sm text-green-600">Connected</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}