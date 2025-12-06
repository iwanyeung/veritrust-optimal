'use client';

import { useState } from 'react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { ToggleSwitch } from '@/components/trustnet/ToggleSwitch';
import { CustomSelect } from '@/components/trustnet/CustomSelect';
import { DatePicker } from '@/components/trustnet/DatePicker';

interface Partner {
  id: string;
  name: string;
  category: 'banking' | 'service-providers' | 'web3' | 'potential';
  logo: string;
  status: 'active' | 'pending' | 'inactive';
  accessLevel: 'minimal-trust' | 'standard-partnership' | 'full-integration' | 'custom';
}

interface PartnerSettings {
  accessLevel: 'minimal-trust' | 'standard-partnership' | 'full-integration' | 'custom';
  sharingDuration: string; // ISO date string
  autoApprove: boolean;
  notifyOnUpdates: boolean;
  noFinancialData: boolean;
  // Extended settings
  allowedDataCategories?: string[];
  requiresManualReview?: boolean;
  maxDataRefreshFrequency?: 'real-time' | 'daily' | 'weekly' | 'monthly';
  enableZKProofs?: boolean;
  sharingScope?: 'read-only' | 'read-write';
}

// Mock data
const mockPartners: Partner[] = [
  {
    id: '1',
    name: 'Nexus Digital Bank',
    category: 'banking',
    logo: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=400&fit=crop&crop=center',
    status: 'active',
    accessLevel: 'full-integration',
  },
  {
    id: '2',
    name: 'Quantum Analytics',
    category: 'service-providers',
    logo: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=400&fit=crop&crop=center',
    status: 'active',
    accessLevel: 'standard-partnership',
  },
  {
    id: '3',
    name: 'DeFi Innovators',
    category: 'web3',
    logo: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=400&fit=crop&crop=center',
    status: 'pending',
    accessLevel: 'full-integration',
  },
  {
    id: '4',
    name: 'Synergy Corp',
    category: 'potential',
    logo: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=400&fit=crop&crop=center',
    status: 'inactive',
    accessLevel: 'minimal-trust',
  },
  {
    id: '5',
    name: 'Global Finance Hub',
    category: 'banking',
    logo: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=400&fit=crop&crop=center',
    status: 'active',
    accessLevel: 'standard-partnership',
  },
  {
    id: '6',
    name: 'Tech Solutions Inc',
    category: 'service-providers',
    logo: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=400&fit=crop&crop=center',
    status: 'active',
    accessLevel: 'full-integration',
  },
  {
    id: '7',
    name: 'Blockchain Ventures',
    category: 'web3',
    logo: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=400&h=400&fit=crop&q=80&auto=format',
    status: 'pending',
    accessLevel: 'standard-partnership',
  },
  {
    id: '8',
    name: 'Future Partners Ltd',
    category: 'potential',
    logo: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=400&fit=crop&crop=center',
    status: 'inactive',
    accessLevel: 'minimal-trust',
  },
];

const categoryLabels = {
  banking: 'Banking',
  'service-providers': 'Service Providers',
  web3: 'Web3 Ecosystem',
  potential: 'Potential Partners',
};

const statusConfig = {
  active: { color: 'bg-[#2ECC71]', label: 'Active' },
  pending: { color: 'bg-[#F39C12]', label: 'Pending' },
  inactive: { color: 'bg-gray-500', label: 'Inactive' },
};

const accessLevelLabels = {
  'minimal-trust': 'Minimal Trust',
  'standard-partnership': 'Standard Partnership',
  'full-integration': 'Full Integration',
  custom: 'Custom',
};

// Template configurations
const templateConfigs: Record<'minimal-trust' | 'standard-partnership' | 'full-integration', PartnerSettings> = {
  'minimal-trust': {
    accessLevel: 'minimal-trust',
    sharingDuration: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 6 months
    autoApprove: false,
    notifyOnUpdates: false,
    noFinancialData: true,
    allowedDataCategories: ['basic-info', 'compliance-status', 'certificates'],
    requiresManualReview: true,
    maxDataRefreshFrequency: 'monthly',
    enableZKProofs: false,
    sharingScope: 'read-only',
  },
  'standard-partnership': {
    accessLevel: 'standard-partnership',
    sharingDuration: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 12 months
    autoApprove: true,
    notifyOnUpdates: true,
    noFinancialData: false,
    allowedDataCategories: ['basic-info', 'compliance-status', 'certificates', 'document-summaries', 'business-info', 'financial-summary'],
    requiresManualReview: false,
    maxDataRefreshFrequency: 'weekly',
    enableZKProofs: true,
    sharingScope: 'read-only',
  },
  'full-integration': {
    accessLevel: 'full-integration',
    sharingDuration: new Date(Date.now() + 730 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 24 months
    autoApprove: true,
    notifyOnUpdates: true,
    noFinancialData: false,
    allowedDataCategories: ['all'],
    requiresManualReview: false,
    maxDataRefreshFrequency: 'real-time',
    enableZKProofs: true,
    sharingScope: 'read-write',
  },
};

const dataCategoryOptions = [
  { value: 'basic-info', label: 'Basic Company Info' },
  { value: 'compliance-status', label: 'Compliance Status' },
  { value: 'certificates', label: 'Certificates' },
  { value: 'document-summaries', label: 'Document Summaries' },
  { value: 'business-info', label: 'Business Information' },
  { value: 'financial-summary', label: 'Financial Summary' },
  { value: 'financial-details', label: 'Financial Details' },
  { value: 'shareholder-info', label: 'Shareholder Information' },
  { value: 'transaction-records', label: 'Transaction Records' },
  { value: 'all', label: 'All Data Categories' },
];

export default function NetworkManagerPage() {
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [partnerSettings, setPartnerSettings] = useState<Record<string, PartnerSettings>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [originalSettings, setOriginalSettings] = useState<PartnerSettings | null>(null);

  const selectedPartner = selectedPartnerId
    ? mockPartners.find((p) => p.id === selectedPartnerId)
    : null;

  const currentSettings = selectedPartnerId
    ? partnerSettings[selectedPartnerId] || {
        accessLevel: selectedPartner?.accessLevel || 'minimal-trust',
        sharingDuration: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        autoApprove: selectedPartner?.accessLevel === 'full-integration',
        notifyOnUpdates: true,
        noFinancialData: false,
        allowedDataCategories: ['basic-info', 'compliance-status', 'certificates'],
        requiresManualReview: selectedPartner?.accessLevel === 'minimal-trust',
        maxDataRefreshFrequency: 'weekly' as const,
        enableZKProofs: selectedPartner?.accessLevel !== 'minimal-trust',
        sharingScope: 'read-only' as const,
      }
    : null;

  const handlePartnerSelect = (partnerId: string) => {
    if (isDirty && selectedPartnerId) {
      if (!confirm('You have unsaved changes. Do you want to discard them?')) {
        return;
      }
    }
    setSelectedPartnerId(partnerId);
    setIsDirty(false);
    const partner = mockPartners.find((p) => p.id === partnerId);
    if (partner) {
      const defaultSettings: PartnerSettings = {
        ...templateConfigs[partner.accessLevel as keyof typeof templateConfigs] || templateConfigs['minimal-trust'],
        sharingDuration: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      };
      const savedSettings = partnerSettings[partnerId] || defaultSettings;
      setOriginalSettings({ ...savedSettings });
    }
  };

  const handleSettingChange = (key: keyof PartnerSettings, value: any) => {
    if (!selectedPartnerId || !currentSettings) return;
    
    // If changing access level to a template level, apply template config
    if (key === 'accessLevel' && value !== 'custom' && value in templateConfigs) {
      const templateConfig = templateConfigs[value as keyof typeof templateConfigs];
      const newSettings: PartnerSettings = {
        ...templateConfig,
        sharingDuration: currentSettings.sharingDuration, // Preserve existing duration
      };
      setPartnerSettings({ ...partnerSettings, [selectedPartnerId]: newSettings });
    } else {
      const newSettings = { ...currentSettings, [key]: value };
      setPartnerSettings({ ...partnerSettings, [selectedPartnerId]: newSettings });
    }
    setIsDirty(true);
  };

  const handleTemplateApply = (template: 'minimal-trust' | 'standard-partnership' | 'full-integration') => {
    if (!selectedPartnerId) return;
    const templateConfig = templateConfigs[template];
    const templateSettings: PartnerSettings = {
      ...templateConfig,
      sharingDuration: currentSettings?.sharingDuration || templateConfig.sharingDuration,
    };
    setPartnerSettings({ ...partnerSettings, [selectedPartnerId]: templateSettings });
    setIsDirty(true);
  };

  const handleSave = () => {
    if (!selectedPartnerId || !currentSettings) return;
    setOriginalSettings({ ...currentSettings });
    setIsDirty(false);
    // Here you would typically save to backend
    console.log('Saving settings for partner:', selectedPartnerId, currentSettings);
  };

  const handleCancel = () => {
    if (!selectedPartnerId || !originalSettings) return;
    setPartnerSettings({ ...partnerSettings, [selectedPartnerId]: { ...originalSettings } });
    setIsDirty(false);
  };

  // Group partners by category
  const partnersByCategory = mockPartners.reduce(
    (acc, partner) => {
      if (!acc[partner.category]) {
        acc[partner.category] = [];
      }
      acc[partner.category].push(partner);
      return acc;
    },
    {} as Record<string, Partner[]>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#06B6D4]/20 px-8 py-4 bg-gradient-to-r from-[#0F1B2E]/80 to-[#0A0F1F]/80 backdrop-blur-sm">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 className="text-[#06B6D4] text-3xl font-bold leading-tight tracking-tight" style={{ width: '100%', minWidth: '0' }}>
              Partner Connection Management
            </h1>
          </div>
          <p className="text-text-secondary text-base font-normal leading-normal" style={{ width: '100%', minWidth: '0' }}>
            Manage partner connections and access permissions.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Search Box */}
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-lg">
              search
            </span>
            <input
              className="w-64 rounded-lg border border-white/10 bg-card-dark py-2 pl-10 pr-4 text-sm text-text-primary placeholder-text-secondary focus:border-[#06B6D4] focus:ring-[#06B6D4] focus:outline-none"
              placeholder="Search partners..."
              type="text"
            />
          </div>
          {/* Notifications Button */}
          <button className="relative flex max-w-[480px] cursor-pointer items-center justify-center overflow-visible rounded-lg h-10 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors gap-2 text-sm font-bold leading-normal tracking-[0.015em] min-w-0 px-2.5" title="Notifications">
            <span className="material-symbols-outlined relative z-0">notifications</span>
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 bg-[#06B6D4] text-background-dark text-[11px] font-bold rounded-full z-10 shadow-lg shadow-[#06B6D4]/30 border-2 border-background-dark">3</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="w-full" style={{ maxWidth: '1280px', margin: '0 auto', minWidth: '0' }}>

        {/* Partner Connection Grid Section */}
        <section className="mb-12">
          <h2
            className="text-text-primary text-[22px] font-bold leading-tight tracking-[-0.015em] pb-3 pt-5 mb-6"
            style={{ width: '100%', minWidth: '0' }}
          >
            Partner Connection Grid
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(partnersByCategory).map(([category, partners]) => (
              <div
                key={category}
                className="flex flex-col gap-4 bg-card-dark p-4 rounded-lg border border-border-dark"
              >
                <p className="text-text-primary font-bold" style={{ width: '100%', minWidth: '0' }}>
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </p>
                <div className="flex flex-col gap-3">
                  {partners.map((partner) => {
                    const status = statusConfig[partner.status];
                    const isSelected = selectedPartnerId === partner.id;
                    return (
                      <div
                        key={partner.id}
                        onClick={() => handlePartnerSelect(partner.id)}
                        className={`
                          flex flex-col gap-2 p-3 rounded-lg cursor-pointer transition-all
                          ${isSelected ? 'bg-[#06B6D4]/20 border border-[#06B6D4]/50' : 'bg-white/5 border border-transparent hover:bg-white/10 hover:border-white/20'}
                        `}
                      >
                        <div
                          className="w-full aspect-square rounded-lg overflow-hidden relative bg-gradient-to-br from-[#06B6D4]/20 to-background-dark"
                          role="img"
                          aria-label={`${partner.name} logo`}
                        >
                          {/* Fallback background with company initial */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-4xl font-bold text-[#06B6D4]/30">
                              {partner.name.charAt(0)}
                            </span>
                          </div>
                          {/* Actual image */}
                          <img
                            src={partner.logo}
                            alt={`${partner.name} logo`}
                            className="absolute inset-0 w-full h-full object-cover"
                            onError={(e) => {
                              // Hide image on error, show fallback
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          {/* Gradient overlay to ensure text readability and fill empty spaces */}
                          <div className="absolute inset-0 bg-gradient-to-br from-[#06B6D4]/10 via-transparent to-background-dark/30" />
                          {/* Company name overlay for better visual */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="bg-background-dark/90 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                              <p className="text-[#06B6D4] text-xs font-semibold">{partner.name}</p>
                            </div>
                          </div>
                        </div>
                        <div>
                          <p
                            className="text-text-primary text-base font-medium leading-normal mb-1"
                            style={{ width: '100%', minWidth: '0' }}
                          >
                            {partner.name}
                          </p>
                          <div className="flex items-center gap-2 mb-1">
                            <div className={`size-2 rounded-full ${status.color}`} />
                            <p className="text-text-secondary text-sm font-normal leading-normal">
                              {status.label}
                            </p>
                          </div>
                          <p className="text-text-secondary text-sm font-normal leading-normal">
                            {accessLevelLabels[partner.accessLevel]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Per-Partner Control Panel Section */}
        {selectedPartner && currentSettings && (
          <section>
            <h2
              className="text-text-primary text-[22px] font-bold leading-tight tracking-[-0.015em] pb-3 pt-5 mb-6"
              style={{ width: '100%', minWidth: '0' }}
            >
              Per-Partner Control Panel
            </h2>
            <Card className="p-6">
              {/* Partner Selector */}
              <div className="mb-8">
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="size-12 rounded-full bg-center bg-no-repeat bg-cover"
                    style={{ backgroundImage: `url(${selectedPartner.logo})` }}
                    role="img"
                    aria-label={`${selectedPartner.name} logo`}
                  />
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-text-primary text-xl font-bold mb-2"
                      style={{ width: '100%', minWidth: '0' }}
                    >
                      Controls for {selectedPartner.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Status Badge */}
                      <div className="flex items-center gap-2">
                        <div className={`size-2 rounded-full ${statusConfig[selectedPartner.status].color}`} />
                        <span className="text-sm text-text-secondary">
                          {statusConfig[selectedPartner.status].label}
                        </span>
                      </div>
                      {/* Data Access Level Badge */}
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#06B6D4] text-base flex-shrink-0">
                          {currentSettings.accessLevel === 'minimal-trust'
                            ? 'lock'
                            : currentSettings.accessLevel === 'standard-partnership'
                            ? 'verified'
                            : 'verified_user'}
                        </span>
                        <span className="text-sm font-medium text-[#06B6D4]">
                          {accessLevelLabels[currentSettings.accessLevel]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Permission Controls - Left 2 columns */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                  {/* Sharing Duration */}
                  <div>
                    <label
                      htmlFor="sharing-duration"
                      className="block text-sm font-medium text-text-secondary mb-2"
                      style={{ width: '100%', minWidth: '0' }}
                    >
                      Sharing Duration
                    </label>
                    <DatePicker
                      id="sharing-duration"
                      value={currentSettings.sharingDuration}
                      onChange={(value) => handleSettingChange('sharingDuration', value)}
                      placeholder="Select expiration date"
                    />
                  </div>

                  {/* Automated Actions */}
                  <div>
                    <h4
                      className="text-sm font-medium text-text-secondary mb-3"
                      style={{ width: '100%', minWidth: '0' }}
                    >
                      Automated Actions
                    </h4>
                    <div className="space-y-3">
                      <div className="bg-card-dark border border-border-dark p-3 rounded-md">
                        <ToggleSwitch
                          id="auto-approve"
                          label="Auto-approve onboarding"
                          checked={currentSettings.autoApprove}
                          onChange={(e) => handleSettingChange('autoApprove', e.target.checked)}
                        />
                      </div>
                      <div className="bg-card-dark border border-border-dark p-3 rounded-md">
                        <ToggleSwitch
                          id="notify-updates"
                          label="Notify on document updates"
                          checked={currentSettings.notifyOnUpdates}
                          onChange={(e) => handleSettingChange('notifyOnUpdates', e.target.checked)}
                        />
                      </div>
                      <div className="bg-card-dark border border-border-dark p-3 rounded-md">
                        <ToggleSwitch
                          id="no-financial"
                          label="No financial data sharing"
                          checked={currentSettings.noFinancialData}
                          onChange={(e) => handleSettingChange('noFinancialData', e.target.checked)}
                        />
                      </div>
                      <div className="bg-card-dark border border-border-dark p-3 rounded-md">
                        <ToggleSwitch
                          id="requires-manual-review"
                          label="Requires manual review"
                          checked={currentSettings.requiresManualReview ?? false}
                          onChange={(e) => handleSettingChange('requiresManualReview', e.target.checked)}
                        />
                      </div>
                      <div className="bg-card-dark border border-border-dark p-3 rounded-md">
                        <ToggleSwitch
                          id="enable-zkp"
                          label="Enable ZKP proofs"
                          checked={currentSettings.enableZKProofs ?? false}
                          onChange={(e) => handleSettingChange('enableZKProofs', e.target.checked)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Advanced Settings */}
                  <div>
                    <h4
                      className="text-sm font-medium text-text-secondary mb-3"
                      style={{ width: '100%', minWidth: '0' }}
                    >
                      Advanced Settings
                    </h4>
                    <div className="space-y-4">
                      {/* Data Refresh Frequency */}
                      <div>
                        <label
                          htmlFor="refresh-frequency"
                          className="block text-xs font-medium text-text-secondary mb-2"
                          style={{ width: '100%', minWidth: '0' }}
                        >
                          Max Data Refresh Frequency
                        </label>
                        <CustomSelect
                          options={[
                            { value: 'real-time', label: 'Real-time' },
                            { value: 'daily', label: 'Daily' },
                            { value: 'weekly', label: 'Weekly' },
                            { value: 'monthly', label: 'Monthly' },
                          ]}
                          value={currentSettings.maxDataRefreshFrequency || 'weekly'}
                          onChange={(value) =>
                            handleSettingChange('maxDataRefreshFrequency', value as PartnerSettings['maxDataRefreshFrequency'])
                          }
                          placeholder="Select frequency"
                        />
                      </div>

                      {/* Sharing Scope */}
                      <div>
                        <label
                          htmlFor="sharing-scope"
                          className="block text-xs font-medium text-text-secondary mb-2"
                          style={{ width: '100%', minWidth: '0' }}
                        >
                          Sharing Scope
                        </label>
                        <CustomSelect
                          options={[
                            { value: 'read-only', label: 'Read Only' },
                            { value: 'read-write', label: 'Read & Write' },
                          ]}
                          value={currentSettings.sharingScope || 'read-only'}
                          onChange={(value) =>
                            handleSettingChange('sharingScope', value as PartnerSettings['sharingScope'])
                          }
                          placeholder="Select scope"
                        />
                      </div>

                      {/* Allowed Data Categories */}
                      {currentSettings.accessLevel === 'custom' && (
                        <div>
                          <label
                            htmlFor="data-categories"
                            className="block text-xs font-medium text-text-secondary mb-2"
                            style={{ width: '100%', minWidth: '0' }}
                          >
                            Allowed Data Categories
                          </label>
                          <div className="space-y-2 max-h-48 overflow-y-auto">
                            {dataCategoryOptions.map((category) => {
                              const isSelected = currentSettings.allowedDataCategories?.includes(category.value) || false;
                              return (
                                <div
                                  key={category.value}
                                  className="flex items-center gap-2 bg-card-dark border border-border-dark p-2 rounded-md"
                                >
                                  <input
                                    type="checkbox"
                                    id={`category-${category.value}`}
                                    checked={isSelected}
                                    onChange={(e) => {
                                      const currentCategories = currentSettings.allowedDataCategories || [];
                                      const newCategories = e.target.checked
                                        ? [...currentCategories, category.value]
                                        : currentCategories.filter((c) => c !== category.value);
                                      handleSettingChange('allowedDataCategories', newCategories);
                                    }}
                                    className="h-4 w-4 rounded border-border-dark bg-card-dark text-[#06B6D4] focus:ring-[#06B6D4]/50 cursor-pointer"
                                  />
                                  <label
                                    htmlFor={`category-${category.value}`}
                                    className="text-sm text-text-primary cursor-pointer flex-1"
                                    style={{ width: '100%', minWidth: '0' }}
                                  >
                                    {category.label}
                                  </label>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Data Categories Info (for non-custom levels) */}
                      {currentSettings.accessLevel !== 'custom' && (
                        <div className="bg-[#06B6D4]/10 border border-[#06B6D4]/20 p-3 rounded-md">
                          <p className="text-xs font-medium text-[#06B6D4] mb-2">Allowed Data Categories:</p>
                          <div className="flex flex-wrap gap-2">
                            {(currentSettings.allowedDataCategories || []).map((category) => {
                              const categoryLabel = dataCategoryOptions.find((opt) => opt.value === category)?.label || category;
                              return (
                                <span
                                  key={category}
                                  className="px-2 py-1 text-xs bg-[#06B6D4]/20 text-[#06B6D4] rounded"
                                >
                                  {categoryLabel}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Setup Templates - Right 1 column */}
                <div className="flex flex-col gap-4">
                  <h4
                    className="text-sm font-medium text-text-secondary"
                    style={{ width: '100%', minWidth: '0' }}
                  >
                    Quick Setup Templates
                  </h4>
                  <button
                    onClick={() => handleTemplateApply('minimal-trust')}
                    className={`
                      w-full text-left p-3 rounded-md transition-colors flex items-center gap-3
                      ${
                        currentSettings.accessLevel === 'minimal-trust'
                          ? 'bg-[#06B6D4]/20 text-[#06B6D4] font-bold'
                          : 'bg-card-dark hover:bg-white/5 text-text-primary'
                      }
                    `}
                    style={{ width: '100%', minWidth: '0' }}
                  >
                    <span className="material-symbols-outlined text-lg flex-shrink-0">
                      lock
                    </span>
                    <span style={{ width: '100%', minWidth: '0' }}>Minimal Trust</span>
                  </button>
                  <button
                    onClick={() => handleTemplateApply('standard-partnership')}
                    className={`
                      w-full text-left p-3 rounded-md transition-colors flex items-center gap-3
                      ${
                        currentSettings.accessLevel === 'standard-partnership'
                          ? 'bg-[#06B6D4]/20 text-[#06B6D4] font-bold'
                          : 'bg-card-dark hover:bg-white/5 text-text-primary'
                      }
                    `}
                    style={{ width: '100%', minWidth: '0' }}
                  >
                    <span className="material-symbols-outlined text-lg flex-shrink-0">
                      verified
                    </span>
                    <span style={{ width: '100%', minWidth: '0' }}>Standard Partnership</span>
                  </button>
                  <button
                    onClick={() => handleTemplateApply('full-integration')}
                    className={`
                      w-full text-left p-3 rounded-md transition-colors flex items-center gap-3
                      ${
                        currentSettings.accessLevel === 'full-integration'
                          ? 'bg-[#06B6D4]/20 text-[#06B6D4] font-bold'
                          : 'bg-card-dark hover:bg-white/5 text-text-primary'
                      }
                    `}
                    style={{ width: '100%', minWidth: '0' }}
                  >
                    <span className="material-symbols-outlined text-lg flex-shrink-0">
                      verified_user
                    </span>
                    <span style={{ width: '100%', minWidth: '0' }}>Full Integration</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 mt-8 border-t border-white/10 pt-6">
                <Button
                  variant="secondary"
                  onClick={handleCancel}
                  disabled={!isDirty}
                  className="!bg-transparent !border-border-dark !text-text-primary hover:!bg-border-dark/50 disabled:!opacity-50"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSave}
                  disabled={!isDirty}
                  className="!bg-[#06B6D4] hover:!bg-[#06B6D4]/90 !text-white disabled:!opacity-50 disabled:!cursor-not-allowed"
                >
                  Save Changes
                </Button>
              </div>
            </Card>
          </section>
        )}
        </div>
      </div>
    </div>
  );
}
