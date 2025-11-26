'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { clsx } from 'clsx';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications?: Notification[];
}

export function NotificationsModal({ isOpen, onClose, notifications = [] }: NotificationsModalProps) {
  const defaultNotifications: Notification[] = [
    {
      id: '1',
      type: 'info',
      title: 'Document Review Complete',
      message: 'Your uploaded documents have been successfully reviewed.',
      timestamp: '2 hours ago',
      read: false,
    },
    {
      id: '2',
      type: 'success',
      title: 'Onboarding Progress',
      message: 'Step 2 of 9 completed. Continue to upload your business documents.',
      timestamp: '1 day ago',
      read: false,
    },
    {
      id: '3',
      type: 'info',
      title: 'Welcome to VeriTrust',
      message: 'Get started with your business onboarding process.',
      timestamp: '3 days ago',
      read: true,
    },
  ];

  const displayNotifications = notifications.length > 0 ? notifications : defaultNotifications;

  const getNotificationStyles = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return 'bg-primary/10 border-primary/20';
      case 'success':
        return 'bg-white/5 border-border-dark';
      case 'warning':
        return 'bg-warning/10 border-warning/20';
      case 'error':
        return 'bg-alert/10 border-alert/20';
      default:
        return 'bg-white/5 border-border-dark';
    }
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return 'info';
      case 'success':
        return 'check_circle';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'notifications';
    }
  };

  const getIconColor = (type: Notification['type']) => {
    switch (type) {
      case 'info':
        return 'text-primary';
      case 'success':
        return 'text-text-secondary';
      case 'warning':
        return 'text-warning';
      case 'error':
        return 'text-alert';
      default:
        return 'text-text-secondary';
    }
  };

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="bg-card-dark border border-border-dark rounded-xl shadow-2xl shadow-black/20 max-w-xl w-full max-h-[80vh] overflow-hidden flex flex-col" style={{ minWidth: '400px' }}>
                <div className="flex items-center justify-between p-6 border-b border-border-dark">
                  <Dialog.Title className="text-xl font-bold text-text-primary">
                    Notifications
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2" style={{ minWidth: '0' }}>
                  {displayNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={clsx(
                        'p-4 rounded-lg border',
                        getNotificationStyles(notification.type)
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <span className={clsx('material-symbols-outlined text-xl flex-shrink-0', getIconColor(notification.type))}>
                          {getIcon(notification.type)}
                        </span>
                        <div className="flex-1" style={{ minWidth: '0' }}>
                          <p className="text-sm font-semibold text-text-primary mb-1">
                            {notification.title}
                          </p>
                          <p className="text-xs text-text-secondary">{notification.message}</p>
                          <p className="text-xs text-text-secondary mt-1">{notification.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
