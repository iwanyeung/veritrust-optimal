'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { clsx } from 'clsx';

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const mainNavItems: NavItem[] = [
  { href: '/trustnet', label: 'Dashboard', icon: 'dashboard' },
  { href: '/trustnet/analytics', label: 'Trust Analytics', icon: 'analytics' },
  { href: '/trustnet/network', label: 'Network Manager', icon: 'hub' },
  { href: '/trustnet/data-packages', label: 'Data Packages', icon: 'verified_user' },
  { href: '/trustnet/compliance', label: 'Compliance Sync', icon: 'sync_lock' },
];

const bottomNavItems: NavItem[] = [
  { href: '/trustnet/settings', label: 'Settings', icon: 'settings' },
  { href: '/trustnet/help', label: 'Help', icon: 'help' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [showHelpModal, setShowHelpModal] = useState(false);

  const isActive = (href: string) => {
    if (href === '/trustnet') {
      return pathname === '/trustnet';
    }
    return pathname?.startsWith(href);
  };

  return (
    <aside className="flex h-screen flex-col bg-gradient-to-b from-[#0F1B2E] to-[#0A0F1F] border-r border-[#06B6D4]/20 p-4 sticky top-0 w-[280px] flex-shrink-0">
      <div className="flex flex-col flex-1">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <Image
            src="/logos/Logo Big Green.png"
            alt="VeriTrust Logo"
            width={40}
            height={40}
            className="h-10 w-10 object-cover"
          />
          <div className="flex flex-col">
            <Image
              src="/logos/VeriTrust.png"
              alt="VeriTrust"
              width={150}
              height={50}
              className="h-auto w-auto max-w-[150px] object-contain"
              priority
            />
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex flex-col gap-2">
          {mainNavItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200',
                  active
                    ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                    : 'text-text-secondary hover:bg-[#06B6D4]/10 hover:text-text-primary'
                )}
              >
                <span
                  className={clsx(
                    'material-symbols-outlined',
                    active ? 'text-[#06B6D4]' : 'text-text-secondary'
                  )}
                  style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {item.icon}
                </span>
                <p
                  className={clsx(
                    'text-sm font-medium leading-normal',
                    active ? 'text-[#06B6D4]' : 'text-text-secondary'
                  )}
                  style={{ width: '100%', minWidth: '0' }}
                >
                  {item.label}
                </p>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Navigation */}
      <div className="flex flex-col gap-1 mb-4">
        {bottomNavItems.map((item) => {
          const active = isActive(item.href);
          // Handle Help with modal instead of navigation
          if (item.href === '/trustnet/help') {
            return (
              <button
                key={item.href}
                onClick={() => setShowHelpModal(true)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 text-left w-full',
                  active
                    ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                    : 'text-text-secondary hover:bg-[#06B6D4]/10 hover:text-text-primary'
                )}
              >
                <span
                  className={clsx(
                    'material-symbols-outlined',
                    active ? 'text-[#06B6D4]' : 'text-text-secondary'
                  )}
                >
                  {item.icon}
                </span>
                <p
                  className={clsx(
                    'text-sm font-medium leading-normal',
                    active ? 'text-[#06B6D4]' : 'text-text-secondary'
                  )}
                  style={{ width: '100%', minWidth: '0' }}
                >
                  {item.label}
                </p>
              </button>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200',
                active
                  ? 'bg-[#06B6D4]/20 text-[#06B6D4]'
                  : 'text-text-secondary hover:bg-[#06B6D4]/10 hover:text-text-primary'
              )}
            >
              <span
                  className={clsx(
                    'material-symbols-outlined',
                    active ? 'text-[#06B6D4]' : 'text-text-secondary'
                  )}
              >
                {item.icon}
              </span>
              <p
                className={clsx(
                  'text-sm font-medium leading-normal',
                  active ? 'text-[#06B6D4]' : 'text-text-secondary'
                )}
                style={{ width: '100%', minWidth: '0' }}
              >
                {item.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* User Profile Section */}
      <UserProfileSection />

      {/* Help Modal - Rendered via Portal to document.body */}
      {showHelpModal && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowHelpModal(false)}
          style={{ isolation: 'isolate' }}
        >
          <div
            className="rounded-xl bg-card-dark border border-border-dark shadow-2xl shadow-black/20 w-[400px] max-w-full p-6 relative z-[10000]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-text-primary text-lg font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-[#06B6D4]">help</span>
                Help Center
              </h4>
              <button
                onClick={() => setShowHelpModal(false)}
                className="flex items-center justify-center size-8 rounded-lg bg-card-dark text-text-secondary hover:text-text-primary transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-center mb-4">
                <div className="bg-[#06B6D4]/20 rounded-full p-4">
                  <span className="material-symbols-outlined text-[#06B6D4] text-4xl">construction</span>
                </div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-text-primary text-base font-medium">
                  Help Center Coming Soon
                </p>
                <p className="text-text-secondary text-sm leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                  The Help Center feature will be available in the official release. 
                  We're working hard to provide you with comprehensive documentation, 
                  tutorials, and support resources.
                </p>
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-dark">
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#06B6D4] text-background-dark hover:bg-[#06B6D4]/90 transition-colors text-sm font-medium whitespace-nowrap"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </aside>
  );
}

function UserProfileSection() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  // Mock user data - in production, this would come from auth context
  const user = {
    name: 'John Smith',
    email: 'john.smith@veritrust.com',
    role: 'Network Administrator',
    permissions: ['view_network', 'manage_data_packages', 'approve_onboarding', 'view_analytics', 'manage_compliance'],
  };

  const handle2FAToggle = () => {
    setIs2FAEnabled(!is2FAEnabled);
    // In production, this would call an API to enable/disable 2FA
  };

  return (
    <div className="border-t border-border-dark pt-3">
      <div
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-[#06B6D4]/10 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-8 flex-shrink-0 bg-[#06B6D4]/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-[#06B6D4] text-base">person</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-text-primary text-xs font-medium truncate" style={{ width: '100%', minWidth: '0' }}>{user.name}</p>
          <p className="text-text-secondary text-[10px] truncate" style={{ width: '100%', minWidth: '0' }}>{user.email}</p>
        </div>
        <span
          className={clsx(
            'material-symbols-outlined text-text-secondary text-base transition-transform flex-shrink-0',
            isExpanded && 'rotate-180'
          )}
        >
          expand_more
        </span>
      </div>

      {isExpanded && (
        <div className="mt-2 px-2 space-y-2.5">
          {/* Role */}
          <div>
            <p className="text-text-secondary text-[10px] font-medium mb-0.5 uppercase tracking-wide">Role</p>
            <p className="text-text-primary text-xs truncate" style={{ width: '100%', minWidth: '0' }}>{user.role}</p>
          </div>

          {/* Permissions */}
          <div>
            <p className="text-text-secondary text-[10px] font-medium mb-1.5 uppercase tracking-wide">Permissions</p>
            <div className="flex flex-wrap gap-1">
              {user.permissions.slice(0, 4).map((permission) => (
                <span
                  key={permission}
                  className="px-1.5 py-0.5 rounded text-[10px] bg-[#06B6D4]/20 text-[#06B6D4] truncate max-w-full"
                  title={permission.replace(/_/g, ' ')}
                >
                  {permission.replace(/_/g, ' ')}
                </span>
              ))}
              {user.permissions.length > 4 && (
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#06B6D4]/20 text-[#06B6D4]">
                  +{user.permissions.length - 4}
                </span>
              )}
            </div>
          </div>

          {/* 2FA Security */}
          <div className="pt-2 border-t border-border-dark">
            <div className="flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-text-primary text-xs font-medium mb-0.5">2FA Security</p>
                <p className="text-text-secondary text-[10px] leading-tight" style={{ width: '100%', minWidth: '0' }}>
                  {is2FAEnabled ? 'Enabled' : 'Disabled'}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handle2FAToggle();
                }}
                className={clsx(
                  'relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/50 focus:ring-offset-1 focus:ring-offset-[#0F1B2E]',
                  is2FAEnabled ? 'bg-[#06B6D4]' : 'bg-border-dark'
                )}
              >
                <span
                  className={clsx(
                    'inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform',
                    is2FAEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  )}
                />
              </button>
            </div>
            {is2FAEnabled && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  // In production, this would open a modal to manage 2FA settings
                }}
                className="mt-1.5 text-[10px] text-[#06B6D4] hover:underline"
              >
                Manage Settings
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

