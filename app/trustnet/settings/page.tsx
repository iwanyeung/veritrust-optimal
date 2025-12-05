'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { clsx } from 'clsx';
import { CustomSelect, SelectOption } from '@/components/compliance/CustomSelect';

export default function TrustNetSettingsPage() {
  const [activeTab, setActiveTab] = useState<'account' | 'security' | 'network' | 'data-packages' | 'notifications' | 'preferences' | 'api'>('account');

  const tabs = [
    { id: 'account' as const, label: 'Account', icon: 'person' },
    { id: 'security' as const, label: 'Security', icon: 'lock' },
    { id: 'network' as const, label: 'Network', icon: 'hub' },
    { id: 'data-packages' as const, label: 'Data Packages', icon: 'verified_user' },
    { id: 'notifications' as const, label: 'Notifications', icon: 'notifications' },
    { id: 'preferences' as const, label: 'Preferences', icon: 'tune' },
    { id: 'api' as const, label: 'API Keys', icon: 'key' },
  ];

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-[#06B6D4]/20 px-8 py-4 bg-gradient-to-r from-[#0F1B2E]/80 to-[#0A0F1F]/80 backdrop-blur-sm">
        <h2 className="text-[#06B6D4] text-xl font-bold leading-tight">Settings</h2>
        <div className="flex items-center gap-3 ml-4 flex-1 justify-end">
          <button className="relative rounded-lg border border-[#06B6D4]/30 p-2 text-text-secondary hover:bg-[#06B6D4]/10 hover:text-[#06B6D4] hover:border-[#06B6D4]/50 transition-colors">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 bg-[#06B6D4] text-background-dark text-[11px] font-bold rounded-full z-10 shadow-lg shadow-[#06B6D4]/30 border-2 border-background-dark">
              3
            </span>
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar Tabs */}
        <div className="w-64 border-r border-[#06B6D4]/20 bg-gradient-to-b from-[#0F1B2E] to-[#0A0F1F] p-4">
          <nav className="flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 text-left',
                  activeTab === tab.id
                    ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                    : 'text-text-secondary hover:bg-[#06B6D4]/10 hover:text-text-primary'
                )}
              >
                <span className={clsx('material-symbols-outlined text-lg', activeTab === tab.id && 'text-[#06B6D4]')}>
                  {tab.icon}
                </span>
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 app-trustnet-settings">
          {activeTab === 'account' && <AccountSettings />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'network' && <NetworkSettings />}
          {activeTab === 'data-packages' && <DataPackageSettings />}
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
    organization: 'VeriTrust Inc.',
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
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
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
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">Organization</label>
            <input
              type="text"
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 min-w-0">
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Timezone</label>
              <CustomSelect
                options={[
                  { value: 'America/New_York', label: 'Eastern Time (ET)' },
                  { value: 'America/Chicago', label: 'Central Time (CT)' },
                  { value: 'America/Denver', label: 'Mountain Time (MT)' },
                  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
                  { value: 'UTC', label: 'UTC' },
                  { value: 'Asia/Hong_Kong', label: 'Hong Kong Time (HKT)' },
                  { value: 'Asia/Singapore', label: 'Singapore Time (SGT)' },
                ]}
                value={formData.timezone}
                onChange={(value) => setFormData({ ...formData, timezone: value })}
                className="w-full"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Language</label>
              <CustomSelect
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'zh', label: '中文' },
                  { value: 'es', label: 'Español' },
                  { value: 'fr', label: 'Français' },
                ]}
                value={formData.language}
                onChange={(value) => setFormData({ ...formData, language: value })}
                className="w-full"
              />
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
              className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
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
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">New Password</label>
              <input
                type="password"
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-text-secondary text-sm font-medium mb-2">Confirm New Password</label>
              <input
                type="password"
                className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
              />
            </div>
          </div>
          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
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
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
              is2FAEnabled ? 'bg-[#06B6D4]' : 'bg-border-dark'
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
                <input type="radio" name="2fa-method" value="app" defaultChecked className="text-[#06B6D4]" />
                <span className="text-text-primary text-sm">Authenticator App (Recommended)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="2fa-method" value="sms" className="text-[#06B6D4]" />
                <span className="text-text-primary text-sm">SMS Text Message</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="2fa-method" value="email" className="text-[#06B6D4]" />
                <span className="text-text-primary text-sm">Email Verification</span>
              </label>
            </div>
            <button className="mt-4 px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium">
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
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
              isSessionTimeoutEnabled ? 'bg-[#06B6D4]' : 'bg-border-dark'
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
            <label className="block text-text-secondary text-sm font-medium mb-2">Timeout Duration</label>
            <CustomSelect
              options={[
                { value: '15', label: '15 minutes' },
                { value: '30', label: '30 minutes' },
                { value: '60', label: '1 hour' },
                { value: '120', label: '2 hours' },
                { value: '240', label: '4 hours' },
              ]}
              value={sessionTimeout}
              onChange={(value) => setSessionTimeout(value)}
              className="w-auto min-w-[160px]"
            />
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
            <span className="px-2 py-1 rounded text-xs bg-[#06B6D4]/20 text-[#06B6D4]">Active</span>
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
        <button className="mt-4 text-sm text-[#06B6D4] hover:underline">Revoke All Other Sessions</button>
      </Card>
    </div>
  );
}

function NetworkSettings() {
  const [networkSettings, setNetworkSettings] = useState({
    defaultAccessLevel: 'standard' as 'minimal' | 'standard' | 'full' | 'custom',
    autoApproveEnabled: false,
    autoApproveThreshold: 'medium' as 'low' | 'medium' | 'high',
    defaultSharingDuration: '90',
    requireManualReview: true,
    networkVisibility: 'private' as 'public' | 'private' | 'invite-only',
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Network Settings</h3>
        <p className="text-text-secondary text-sm">Configure your TrustNet network preferences and connection rules.</p>
      </div>

      {/* Default Access Level */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Default Data Access Level</h4>
        <p className="text-text-secondary text-sm mb-4">
          Set the default access level for new network connections. This can be customized per partner.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(['minimal', 'standard', 'full', 'custom'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setNetworkSettings({ ...networkSettings, defaultAccessLevel: level })}
              className={clsx(
                'px-4 py-3 rounded-lg border-2 transition-colors text-sm font-medium capitalize',
                networkSettings.defaultAccessLevel === level
                  ? 'border-[#06B6D4] bg-[#06B6D4]/20 text-[#06B6D4]'
                  : 'border-border-dark bg-card-dark text-text-primary hover:border-[#06B6D4]/50'
              )}
            >
              {level}
            </button>
          ))}
        </div>
      </Card>

      {/* Auto-Approve Settings */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="text-text-primary text-base font-bold mb-1">Auto-Approve Instant Onboarding</h4>
            <p className="text-text-secondary text-sm">
              Automatically approve instant onboarding requests that meet your criteria.
            </p>
          </div>
          <button
            onClick={() => setNetworkSettings({ ...networkSettings, autoApproveEnabled: !networkSettings.autoApproveEnabled })}
            className={clsx(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
              networkSettings.autoApproveEnabled ? 'bg-[#06B6D4]' : 'bg-border-dark'
            )}
          >
            <span
              className={clsx(
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                networkSettings.autoApproveEnabled ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
        {networkSettings.autoApproveEnabled && (
          <div className="mt-4 pt-4 border-t border-border-dark space-y-4">
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Trust Threshold</label>
              <CustomSelect
                options={[
                  { value: 'low', label: 'Low - Approve most requests' },
                  { value: 'medium', label: 'Medium - Balanced approach' },
                  { value: 'high', label: 'High - Only highly trusted partners' },
                ]}
                value={networkSettings.autoApproveThreshold}
                onChange={(value) => setNetworkSettings({ ...networkSettings, autoApproveThreshold: value as 'low' | 'medium' | 'high' })}
                className="w-auto min-w-[280px]"
              />
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="require-review"
                checked={networkSettings.requireManualReview}
                onChange={(e) => setNetworkSettings({ ...networkSettings, requireManualReview: e.target.checked })}
                className="text-[#06B6D4]"
              />
              <label htmlFor="require-review" className="text-text-primary text-sm cursor-pointer">
                Require manual review for first-time connections
              </label>
            </div>
          </div>
        )}
      </Card>

      {/* Default Sharing Duration */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Default Sharing Duration</h4>
        <p className="text-text-secondary text-sm mb-4">
          Set the default expiration time for data package sharing agreements.
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <CustomSelect
            options={[
              { value: '30', label: '30 days' },
              { value: '60', label: '60 days' },
              { value: '90', label: '90 days' },
              { value: '180', label: '180 days' },
              { value: '365', label: '1 year' },
              { value: 'never', label: 'Never expire' },
            ]}
            value={networkSettings.defaultSharingDuration}
            onChange={(value) => setNetworkSettings({ ...networkSettings, defaultSharingDuration: value })}
            className="w-auto min-w-[160px]"
          />
          <span className="text-text-secondary text-sm">Default expiration period</span>
        </div>
      </Card>

      {/* Network Visibility */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Network Visibility</h4>
        <p className="text-text-secondary text-sm mb-4">
          Control who can discover and connect to your network.
        </p>
        <div className="space-y-3">
          {(['public', 'private', 'invite-only'] as const).map((visibility) => (
            <label key={visibility} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="network-visibility"
                value={visibility}
                checked={networkSettings.networkVisibility === visibility}
                onChange={() => setNetworkSettings({ ...networkSettings, networkVisibility: visibility })}
                className="trustnet-radio"
              />
              <div>
                <p className="text-text-primary text-sm font-medium capitalize">
                  {visibility.replace('-', ' ')}
                </p>
                <p className="text-text-secondary text-xs">
                  {visibility === 'public' && 'Anyone can discover and request connection'}
                  {visibility === 'private' && 'Only approved partners can see your network'}
                  {visibility === 'invite-only' && 'Only invited partners can connect'}
                </p>
              </div>
            </label>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
        >
          Reset to Defaults
        </button>
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
        >
          Save Network Settings
        </button>
      </div>
    </div>
  );
}

function DataPackageSettings() {
  const [dataPackageSettings, setDataPackageSettings] = useState({
    defaultZKPLevel: 'partial' as 'full' | 'partial' | 'minimal',
    autoUpdateEnabled: true,
    selectiveDisclosureDefault: true,
    dataRetentionDays: '365',
    requireRevalidation: true,
    revalidationInterval: '90',
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Data Package Settings</h3>
        <p className="text-text-secondary text-sm">Configure default settings for your data packages and ZKP preferences.</p>
      </div>

      {/* Default ZKP Access Level */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Default ZKP Access Level</h4>
        <p className="text-text-secondary text-sm mb-4">
          Set the default Zero-Knowledge Proof access level for new data packages.
        </p>
        <div className="space-y-3">
          {(['full', 'partial', 'minimal'] as const).map((level) => (
            <label key={level} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="zkp-level"
                value={level}
                checked={dataPackageSettings.defaultZKPLevel === level}
                onChange={() => setDataPackageSettings({ ...dataPackageSettings, defaultZKPLevel: level })}
                className="trustnet-radio"
              />
              <div>
                <p className="text-text-primary text-sm font-medium capitalize">{level} Access</p>
                <p className="text-text-secondary text-xs">
                  {level === 'full' && 'Full data access with complete visibility'}
                  {level === 'partial' && 'Selective disclosure using ZKP proofs'}
                  {level === 'minimal' && 'Minimal data with maximum privacy protection'}
                </p>
              </div>
            </label>
          ))}
        </div>
      </Card>

      {/* Auto-Update Settings */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="text-text-primary text-base font-bold mb-1">Auto-Update Data Packages</h4>
            <p className="text-text-secondary text-sm">
              Automatically update shared data packages when source documents change.
            </p>
          </div>
          <button
            onClick={() => setDataPackageSettings({ ...dataPackageSettings, autoUpdateEnabled: !dataPackageSettings.autoUpdateEnabled })}
            className={clsx(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
              dataPackageSettings.autoUpdateEnabled ? 'bg-[#06B6D4]' : 'bg-border-dark'
            )}
          >
            <span
              className={clsx(
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                dataPackageSettings.autoUpdateEnabled ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </Card>

      {/* Selective Disclosure */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="text-text-primary text-base font-bold mb-1">Selective Disclosure (Default)</h4>
            <p className="text-text-secondary text-sm">
              Enable selective disclosure interface by default for new data packages.
            </p>
          </div>
          <button
            onClick={() => setDataPackageSettings({ ...dataPackageSettings, selectiveDisclosureDefault: !dataPackageSettings.selectiveDisclosureDefault })}
            className={clsx(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
              dataPackageSettings.selectiveDisclosureDefault ? 'bg-[#06B6D4]' : 'bg-border-dark'
            )}
          >
            <span
              className={clsx(
                'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                dataPackageSettings.selectiveDisclosureDefault ? 'translate-x-6' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </Card>

      {/* Data Retention */}
      <Card className="p-6">
        <h4 className="text-text-primary text-base font-bold mb-4">Data Retention Policy</h4>
        <div className="space-y-4">
          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">Retention Period</label>
            <CustomSelect
              options={[
                { value: '90', label: '90 days' },
                { value: '180', label: '180 days' },
                { value: '365', label: '1 year' },
                { value: '730', label: '2 years' },
                { value: '1095', label: '3 years' },
                { value: 'never', label: 'Never delete' },
              ]}
              value={dataPackageSettings.dataRetentionDays}
              onChange={(value) => setDataPackageSettings({ ...dataPackageSettings, dataRetentionDays: value })}
              className="w-auto min-w-[160px]"
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="require-revalidation"
              checked={dataPackageSettings.requireRevalidation}
              onChange={(e) => setDataPackageSettings({ ...dataPackageSettings, requireRevalidation: e.target.checked })}
              className="trustnet-checkbox"
            />
            <label htmlFor="require-revalidation" className="text-text-primary text-sm cursor-pointer">
              Require periodic revalidation
            </label>
          </div>
          {dataPackageSettings.requireRevalidation && (
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Revalidation Interval</label>
              <CustomSelect
                options={[
                  { value: '30', label: '30 days' },
                  { value: '60', label: '60 days' },
                  { value: '90', label: '90 days' },
                  { value: '180', label: '180 days' },
                  { value: '365', label: '1 year' },
                ]}
                value={dataPackageSettings.revalidationInterval}
                onChange={(value) => setDataPackageSettings({ ...dataPackageSettings, revalidationInterval: value })}
                className="w-auto min-w-[160px]"
              />
            </div>
          )}
        </div>
      </Card>

      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-card-dark text-text-primary hover:bg-border-dark transition-colors text-sm font-medium"
        >
          Reset to Defaults
        </button>
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
        >
          Save Data Package Settings
        </button>
      </div>
    </div>
  );
}

function NotificationSettings() {
  const [notifications, setNotifications] = useState({
    email: {
      networkRequests: true,
      dataPackageShares: true,
      instantOnboarding: true,
      complianceAlerts: true,
      weeklyReports: false,
    },
    inApp: {
      networkRequests: true,
      dataPackageShares: true,
      instantOnboarding: true,
      complianceAlerts: true,
      partnerUpdates: true,
    },
  });

  const toggleNotification = (category: 'email' | 'inApp', key: string) => {
    setNotifications({
      ...notifications,
      [category]: {
        ...notifications[category],
        [key]: !(notifications[category] as Record<string, boolean>)[key],
      },
    });
  };

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Notification Preferences</h3>
        <p className="text-text-secondary text-sm">Choose how and when you want to be notified about TrustNet activities.</p>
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
                  {key === 'networkRequests' && 'Get notified when partners request network connections'}
                  {key === 'dataPackageShares' && 'Receive notifications about data package sharing activities'}
                  {key === 'instantOnboarding' && 'Get notified about instant onboarding requests'}
                  {key === 'complianceAlerts' && 'Receive important compliance and risk alerts'}
                  {key === 'weeklyReports' && 'Weekly summary of your network activity'}
                </p>
              </div>
              <button
                onClick={() => toggleNotification('email', key)}
                className={clsx(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
                  value ? 'bg-[#06B6D4]' : 'bg-border-dark'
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
                  {key === 'networkRequests' && 'Show notifications for network connection requests'}
                  {key === 'dataPackageShares' && 'Display notifications about data package shares'}
                  {key === 'instantOnboarding' && 'Notify about instant onboarding activities'}
                  {key === 'complianceAlerts' && 'Display compliance alerts in the app'}
                  {key === 'partnerUpdates' && 'Notify about partner network updates'}
                </p>
              </div>
              <button
                onClick={() => toggleNotification('inApp', key)}
                className={clsx(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50',
                  value ? 'bg-[#06B6D4]' : 'bg-border-dark'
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
    networkViewMode: 'graph' as 'graph' | 'list' | 'table',
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h3 className="text-text-primary text-lg font-bold mb-1">Preferences</h3>
        <p className="text-text-secondary text-sm">Customize your TrustNet application experience.</p>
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
                      ? 'border-[#06B6D4] bg-[#06B6D4]/20 text-[#06B6D4]'
                      : 'border-border-dark bg-card-dark text-text-primary hover:border-[#06B6D4]/50'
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
              <CustomSelect
                options={[
                  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
                ]}
                value={preferences.dateFormat}
                onChange={(value) => setPreferences({ ...preferences, dateFormat: value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Time Format</label>
              <CustomSelect
                options={[
                  { value: '12h', label: '12-hour' },
                  { value: '24h', label: '24-hour' },
                ]}
                value={preferences.timeFormat}
                onChange={(value) => setPreferences({ ...preferences, timeFormat: value })}
                className="w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">Network View Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {(['graph', 'list', 'table'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPreferences({ ...preferences, networkViewMode: mode })}
                  className={clsx(
                    'px-4 py-3 rounded-lg border-2 transition-colors text-sm font-medium capitalize',
                    preferences.networkViewMode === mode
                      ? 'border-[#06B6D4] bg-[#06B6D4]/20 text-[#06B6D4]'
                      : 'border-border-dark bg-card-dark text-text-primary hover:border-[#06B6D4]/50'
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-text-secondary text-sm font-medium mb-2">Items Per Page</label>
            <CustomSelect
              options={[
                { value: '10', label: '10' },
                { value: '25', label: '25' },
                { value: '50', label: '50' },
                { value: '100', label: '100' },
              ]}
              value={preferences.itemsPerPage}
              onChange={(value) => setPreferences({ ...preferences, itemsPerPage: value })}
              className="w-auto min-w-[100px]"
            />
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
              className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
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
      key: 'tn_live_••••••••••••••••••••••••',
      created: '2024-01-15',
      lastUsed: '2024-11-30',
      status: 'active' as const,
    },
    {
      id: '2',
      name: 'Development API Key',
      key: 'tn_test_••••••••••••••••••••••••',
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
          key: 'tn_new_••••••••••••••••••••••••',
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
          <p className="text-text-secondary text-sm">Manage your API keys for programmatic access to TrustNet.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium flex items-center gap-2"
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
            className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium"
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
                          ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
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
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <Card
            className="w-[500px] max-w-full"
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
                  className="w-full px-3 py-2 rounded-lg bg-card-dark border border-border-dark text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50"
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
                  className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium whitespace-nowrap"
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

