'use client';

import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Button } from './Button';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SecurityModal({ isOpen, onClose }: SecurityModalProps) {
  const [is2FAEnabled, setIs2FAEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate save operation
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsSaving(false);
    alert(`2FA ${is2FAEnabled ? 'enabled' : 'disabled'} successfully!`);
    onClose();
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
              <Dialog.Panel className="bg-card-dark border border-border-dark rounded-xl shadow-2xl shadow-black/20 max-w-xl w-full overflow-hidden flex flex-col" style={{ minWidth: '400px' }}>
                <div className="flex items-center justify-between p-6 border-b border-border-dark">
                  <Dialog.Title className="text-xl font-bold text-text-primary">
                    2FA Security Settings
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="p-6 space-y-4" style={{ minWidth: '0' }}>
                  <div className="p-4 rounded-lg bg-white/5 border border-border-dark">
                    <div className="flex items-center justify-between mb-3 gap-4">
                      <div className="flex-1" style={{ minWidth: '0' }}>
                        <p className="text-sm font-semibold text-text-primary">Two-Factor Authentication</p>
                        <p className="text-xs text-text-secondary mt-1">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input
                          type="checkbox"
                          checked={is2FAEnabled}
                          onChange={(e) => setIs2FAEnabled(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-border-dark peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </div>

                    <div className="space-y-2 mt-4">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-card-dark border border-border-dark">
                        <span className="material-symbols-outlined text-primary flex-shrink-0">phone_android</span>
                        <div className="flex-1" style={{ minWidth: '0' }}>
                          <p className="text-sm text-text-primary">Authenticator App</p>
                          <p className="text-xs text-text-secondary">Use Google Authenticator or similar</p>
                        </div>
                        <span className="text-xs text-primary font-medium flex-shrink-0">Active</span>
                      </div>

                      <div className="flex items-center gap-3 p-3 rounded-lg bg-card-dark border border-border-dark opacity-50">
                        <span className="material-symbols-outlined text-text-secondary flex-shrink-0">sms</span>
                        <div className="flex-1" style={{ minWidth: '0' }}>
                          <p className="text-sm text-text-secondary">SMS Verification</p>
                          <p className="text-xs text-text-secondary">Receive codes via SMS</p>
                        </div>
                        <button className="text-xs text-primary font-medium hover:underline flex-shrink-0">Enable</button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={handleSave}
                      isLoading={isSaving}
                      className="flex-1"
                    >
                      Save Settings
                    </Button>
                    <Button
                      onClick={onClose}
                      variant="secondary"
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
