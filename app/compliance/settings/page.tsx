'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { clsx } from 'clsx';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'account' | 'security' | 'notifications' | 'preferences' | 'api'>('account');

  const tabs = [
    { id: 'account' as const, label: 'Account', icon: 'person' },
    { id: 'security' as const, label: 'Security', icon: 'lock' },
    { id: 'notifications' as const, label: 'Notifications', icon: 'notifications' },
    { id: 'preferences' as const, label: 'Preferences', icon: 'tune' },
    { id: 'api' as const, label: 'API Keys', icon: 'key' },
  ];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">Settings</h2>
        <div className="flex items-center gap-3 ml-4 flex-1 justify-end">
          <button className="relative flex cursor-pointer items-center justify-center rounded-lg h-10 w-10 min-w-[40px] min-h-[40px] bg-card-dark text-text-secondary hover:text-text-primary transition-colors duration-200 flex-shrink-0">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-primary text-black text-[10px] font-semibold leading-none">
              3
            </span>
          </button>
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0" />
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar Tabs */}
        <div className="w-64 border-r border-border-dark bg-card-dark p-4">
          <nav className="flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 text-left',
                  activeTab === tab.id
                    ? 'bg-primary/20 text-primary'
                    : 'text-text-secondary hover:bg-primary/10 hover:text-text-primary'
                )}
              >
                <span className="material-symbols-outlined text-lg">{tab.icon}</span>
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'account' && <AccountSettings />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'preferences' && <PreferencesSettings />}
          {activeTab === 'api' && <APISettings />}
        </div>
      </div>
    </>
  );
}

function AccountSettings() {
  const [formData, setFormData] = useState({
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@veritrust.com',
    phone: '+1 (555) 123-4567',
    timezone: 'America/New_York',
    language: 'en',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In production, this would call an API to update user profile
    console.log('Updating profile:', formData);
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Account Information</h3>
        <p className="text-text-secondary text-sm">Update your personal information and account details.</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-6 min-w-0">
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 min-w-0">
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 min-w-0">
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Timezone</label>
              <select
                value={formData.timezone}
                onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="America/Chicago">Central Time (CT)</option>
                <option value="America/Denver">Mountain Time (MT)</option>
                <option value="America/Los_Angeles">Pacific Time (PT)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Language</label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="en">English</option>
                <option value="zh">中文</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-dark">
            <button
              type="button"
              className="px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Card>

      {/* Change Password Section */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Change Password</h4>
        <form className="space-y-4">
          <div className="grid grid-cols-3 gap-6 min-w-0">
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Current Password</label>
              <input
                type="password"
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">New Password</label>
              <input
                type="password"
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Confirm New Password</label>
              <input
                type="password"
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              Update Password
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function SecuritySettings() {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [isSessionTimeoutEnabled, setIsSessionTimeoutEnabled] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('30');

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Security Settings</h3>
        <p className="text-text-secondary text-sm">Manage your account security and authentication settings.</p>
      </div>

      {/* Two-Factor Authentication */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="text-text-primary text-base font-bold mb-1">Two-Factor Authentication (2FA)</h4>
            <p className="text-text-secondary text-sm">
              Add an extra layer of security to your account by requiring a second verification step.
            </p>
          </div>
          <button
            onClick={() => setIs2FAEnabled(!is2FAEnabled)}
            className={clsx(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/50',
              is2FAEnabled ? 'bg-primary' : 'bg-border-dark'
            )}
          >
            <span
              className={clsx(
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                is2FAEnabled ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
        {is2FAEnabled && (
          <div className="mt-4 pt-4 border-t border-border-dark space-y-3">
            <p className="text-text-secondary text-sm">Choose your 2FA method:</p>
            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="2fa-method" value="app" defaultChecked className="text-primary" />
                <span className="text-text-primary text-sm">Authenticator App (Recommended)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="2fa-method" value="sms" className="text-primary" />
                <span className="text-text-primary text-sm">SMS Text Message</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="2fa-method" value="email" className="text-primary" />
                <span className="text-text-primary text-sm">Email Verification</span>
              </label>
            </div>
            <button className="mt-4 px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium">
              Setup 2FA
            </button>
          </div>
        )}
      </Card>

      {/* Session Management */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="text-text-primary text-base font-bold mb-1">Session Timeout</h4>
            <p className="text-text-secondary text-sm">
              Automatically log out after a period of inactivity for enhanced security.
            </p>
          </div>
          <button
            onClick={() => setIsSessionTimeoutEnabled(!isSessionTimeoutEnabled)}
            className={clsx(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/50',
              isSessionTimeoutEnabled ? 'bg-primary' : 'bg-border-dark'
            )}
          >
            <span
              className={clsx(
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                isSessionTimeoutEnabled ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
        {isSessionTimeoutEnabled && (
          <div className="mt-4 pt-4 border-t border-border-dark">
            <label className="block text-text-secondary text-sm font-medium mb-2">Timeout Duration (minutes)</label>
            <select
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(e.target.value)}
              className="w-full max-w-xs px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="120">2 hours</option>
              <option value="240">4 hours</option>
            </select>
          </div>
        )}
      </Card>

      {/* Active Sessions */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Active Sessions</h4>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark">
            <div className="flex-1">
              <p className="text-text-primary text-sm font-medium">Current Session</p>
              <p className="text-text-secondary text-xs">Chrome on macOS • New York, USA</p>
              <p className="text-text-secondary text-xs mt-1">Last active: Just now</p>
            </div>
            <span className="px-2 py-1 rounded text-xs bg-primary/20 text-primary">Active</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark">
            <div className="flex-1">
              <p className="text-text-primary text-sm font-medium">Mobile Device</p>
              <p className="text-text-secondary text-xs">Safari on iOS • New York, USA</p>
              <p className="text-text-secondary text-xs mt-1">Last active: 2 hours ago</p>
            </div>
            <button className="text-xs text-red-500 hover:text-red-400">Revoke</button>
          </div>
        </div>
        <button className="mt-4 text-sm text-primary hover:underline">Revoke All Other Sessions</button>
      </Card>
    </div>
  );
}

function NotificationSettings() {
  const [notifications, setNotifications] = useState({
    email: {
      applicationUpdates: true,
      securityAlerts: true,
      weeklyReports: false,
      marketing: false,
    },
    inApp: {
      applicationUpdates: true,
      securityAlerts: true,
      mentions: true,
      comments: true,
    },
  });

  const toggleNotification = (category: 'email' | 'inApp', key: string) => {
    setNotifications({
      ...notifications,
      [category]: {
        ...notifications[category],
        [key]: !notifications[category][key as keyof typeof notifications.email],
      },
    });
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Notification Preferences</h3>
        <p className="text-text-secondary text-sm">Choose how and when you want to be notified.</p>
      </div>

      {/* Email Notifications */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">mail</span>
          Email Notifications
        </h4>
        <div className="space-y-4">
          {Object.entries(notifications.email).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-text-primary text-sm font-medium capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <p className="text-text-secondary text-xs">
                  {key === 'applicationUpdates' && 'Get notified when applications are updated'}
                  {key === 'securityAlerts' && 'Receive important security alerts'}
                  {key === 'weeklyReports' && 'Weekly summary of your activity'}
                  {key === 'marketing' && 'Product updates and promotional emails'}
                </p>
              </div>
              <button
                onClick={() => toggleNotification('email', key)}
                className={clsx(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/50',
                  value ? 'bg-primary' : 'bg-border-dark'
                )}
              >
                <span
                  className={clsx(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    value ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* In-App Notifications */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">notifications</span>
          In-App Notifications
        </h4>
        <div className="space-y-4">
          {Object.entries(notifications.inApp).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <p className="text-text-primary text-sm font-medium capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </p>
                <p className="text-text-secondary text-xs">
                  {key === 'applicationUpdates' && 'Show notifications for application updates'}
                  {key === 'securityAlerts' && 'Display security alerts in the app'}
                  {key === 'mentions' && 'Notify when you are mentioned'}
                  {key === 'comments' && 'Notify about new comments'}
                </p>
              </div>
              <button
                onClick={() => toggleNotification('inApp', key)}
                className={clsx(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/50',
                  value ? 'bg-primary' : 'bg-border-dark'
                )}
              >
                <span
                  className={clsx(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    value ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function PreferencesSettings() {
  const [preferences, setPreferences] = useState({
    theme: 'dark',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    itemsPerPage: '25',
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Preferences</h3>
        <p className="text-text-secondary text-sm">Customize your application experience.</p>
      </div>

      <Card className="p-6">
        <form className="space-y-6">
          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">Theme</label>
            <div className="grid grid-cols-3 gap-3">
              {['light', 'dark', 'auto'].map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setPreferences({ ...preferences, theme })}
                  className={clsx(
                    'px-4 py-3 rounded-lg border-2 transition-colors text-sm font-medium capitalize',
                    preferences.theme === theme
                      ? 'border-primary bg-primary/20 text-primary'
                      : 'border-border-dark bg-card-dark text-text-primary hover:border-primary/50'
                  )}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Date Format</label>
              <select
                value={preferences.dateFormat}
                onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Time Format</label>
              <select
                value={preferences.timeFormat}
                onChange={(e) => setPreferences({ ...preferences, timeFormat: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="12h">12-hour</option>
                <option value="24h">24-hour</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">Items Per Page</label>
            <select
              value={preferences.itemsPerPage}
              onChange={(e) => setPreferences({ ...preferences, itemsPerPage: e.target.value })}
              className="w-full max-w-xs px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-dark">
            <button
              type="button"
              className="px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
            >
              Reset to Defaults
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function APISettings() {
  const [apiKeys, setApiKeys] = useState([
    {
      id: '1',
      name: 'Production API Key',
      key: 'vt_live_••••••••••••••••••••••••',
      created: '2024-01-15',
      lastUsed: '2024-11-30',
      status: 'active' as const,
    },
    {
      id: '2',
      name: 'Development API Key',
      key: 'vt_test_••••••••••••••••••••••••',
      created: '2024-01-10',
      lastUsed: '2024-11-28',
      status: 'active' as const,
    },
  ]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  const handleCreateKey = () => {
    if (newKeyName.trim()) {
      // In production, this would call an API to create a new key
      setApiKeys([
        ...apiKeys,
        {
          id: Date.now().toString(),
          name: newKeyName,
          key: 'vt_new_••••••••••••••••••••••••',
          created: new Date().toISOString().split('T')[0],
          lastUsed: 'Never',
          status: 'active',
        },
      ]);
      setNewKeyName('');
      setShowCreateModal(false);
    }
  };

  const handleRevokeKey = (id: string) => {
    setApiKeys(apiKeys.filter((key) => key.id !== id));
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-text-primary text-lg font-bold mb-1">API Keys</h3>
          <p className="text-text-secondary text-sm">Manage your API keys for programmatic access.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Create API Key
        </button>
      </div>

      {apiKeys.length === 0 ? (
        <Card className="p-8 text-center">
          <span className="material-symbols-outlined text-text-secondary text-5xl mb-4">key</span>
          <p className="text-text-secondary mb-4">No API keys created yet.</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            Create Your First API Key
          </button>
        </Card>
      ) : (
        <div className="space-y-4">
          {apiKeys.map((apiKey) => (
            <Card key={apiKey.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="text-text-primary text-base font-bold">{apiKey.name}</h4>
                    <span
                      className={clsx(
                        'px-2 py-0.5 rounded text-xs',
                        apiKey.status === 'active'
                          ? 'bg-primary/20 text-primary'
                          : 'bg-text-secondary/20 text-text-secondary'
                      )}
                    >
                      {apiKey.status}
                    </span>
                  </div>
                  <p className="text-text-secondary text-sm font-mono mb-2">{apiKey.key}</p>
                  <div className="flex items-center gap-4 text-text-secondary text-xs">
                    <span>Created: {apiKey.created}</span>
                    <span>Last used: {apiKey.lastUsed}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="px-3 py-1.5 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-xs font-medium"
                    onClick={() => {
                      // In production, this would copy the key to clipboard
                      navigator.clipboard.writeText(apiKey.key);
                    }}
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => handleRevokeKey(apiKey.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-500 hover:bg-red-500/30 transition-colors text-xs font-medium"
                  >
                    Revoke
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create API Key Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <Card
            className="w-[200px] max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-text-primary text-lg font-bold">Create New API Key</h4>
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex items-center justify-center size-8 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-text-secondary text-sm font-medium mb-2">Key Name</label>
                <input
                  type="text"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g., Production API Key"
                  className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-dark">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewKeyName('');
                  }}
                  className="px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateKey}
                  className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium whitespace-nowrap"
                >
                  Create Key
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

