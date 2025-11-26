'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { HelpModal } from './HelpModal';
import { NotificationsModal } from './NotificationsModal';
import { SecurityModal } from './SecurityModal';

interface User {
  name: string;
  id: string;
  email: string;
  role: string;
  avatar?: string;
}

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface NavigationProps {
  user?: User;
  notifications?: Notification[];
  unreadCount?: number;
}

export function Navigation({ 
  user = {
    name: 'John Doe',
    id: 'VT-2024-001234',
    email: 'john.doe@example.com',
    role: 'Compliance Officer',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC8mKXJzOQrh9bQHVpQucJ6JYP-8CTvvReMEwADFdHEXd1eyPk5jQdd5QVHqWq2n3QGhpPtcUgb4KrZv4cTBO1L5UqJeEYGutAJPideJl-rmm9J7BedTenEZqsVRv6BrM0xqUUxKLhfLkZL2jYxohERiyMMmnZtTKxPPomuT3PJaEizY47nNtQh1SItXkC6AXrHritb2WiLeEDPJp2DHkX-xIkCNEcegwCUt32vtoC1nrSr141OZQLC0y2Nu-DJI8lxvvr6Pz-dA_4H'
  },
  notifications = [],
  unreadCount = 3
}: NavigationProps) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleLogout = () => {
    if (confirm('Are you sure you want to sign out?')) {
      // Handle logout logic
      console.log('Signing out...');
    }
  };

  return (
    <>
      <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-white/10 px-4 sm:px-6 md:px-10 py-3 bg-background-dark">
        {/* Left: Logo and Brand Name */}
        <div className="flex items-center gap-4 text-white">
          <Image
            src="/logos/Logo Big Green.png"
            alt="VeriTrust Logo"
            width={32}
            height={32}
            className="h-8 w-auto object-contain self-center"
            style={{ display: 'block' }}
          />
          <Image
            src="/logos/VeriTrust.png"
            alt="VeriTrust"
            width={120}
            height={24}
            className="h-6 w-auto object-contain self-center"
            style={{ display: 'block' }}
          />
        </div>

        {/* Right: Action Buttons and User Profile */}
        <div className="flex flex-1 justify-end items-center gap-4 sm:gap-8 relative">
          <div className="flex gap-2">
            {/* Help Button */}
            <button
              onClick={() => setIsHelpModalOpen(true)}
              className="relative flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors gap-2 text-sm font-bold leading-normal tracking-[0.015em] min-w-0 px-2.5"
              title="Help & Documentation"
            >
              <span className="material-symbols-outlined text-lg">help</span>
            </button>

            {/* Notifications Button with Badge */}
            <button
              onClick={() => {
                setIsNotificationsModalOpen(true);
              }}
              className="relative flex max-w-[480px] cursor-pointer items-center justify-center overflow-visible rounded-lg h-10 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-colors gap-2 text-sm font-bold leading-normal tracking-[0.015em] min-w-0 px-2.5"
              title="Notifications"
            >
              <span className="material-symbols-outlined relative z-0 text-lg">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[20px] h-[20px] px-1.5 bg-primary text-background-dark text-[11px] font-bold rounded-full z-10 shadow-lg shadow-primary/30 border-2 border-background-dark">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* User Avatar with Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border border-white/10 hover:border-primary/50 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50"
              style={{
                backgroundImage: user.avatar ? `url(${user.avatar})` : undefined,
                backgroundColor: user.avatar ? undefined : 'rgba(255, 255, 255, 0.1)'
              }}
              title="User profile"
            />

            {/* User Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-card-dark border border-border-dark rounded-lg shadow-xl z-50 overflow-hidden">
                {/* User Info Section */}
                <div className="p-4 border-b border-border-dark">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-12 border border-white/10"
                      style={{
                        backgroundImage: user.avatar ? `url(${user.avatar})` : undefined,
                        backgroundColor: user.avatar ? undefined : 'rgba(255, 255, 255, 0.1)'
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-text-primary font-semibold text-sm truncate">{user.name}</p>
                      <p className="text-text-secondary text-xs truncate">ID: {user.id}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-text-secondary text-base">email</span>
                      <span className="text-text-secondary truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-text-secondary text-base">badge</span>
                      <span className="text-text-secondary">{user.role}</span>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setIsSecurityModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-text-primary hover:bg-white/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">security</span>
                    <span>2FA Security Settings</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-text-primary hover:bg-white/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modals */}
      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
      <NotificationsModal 
        isOpen={isNotificationsModalOpen} 
        onClose={() => setIsNotificationsModalOpen(false)}
        notifications={notifications}
      />
      <SecurityModal 
        isOpen={isSecurityModalOpen} 
        onClose={() => setIsSecurityModalOpen(false)}
      />
    </>
  );
}
