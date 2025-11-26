'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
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
              <Dialog.Panel className="bg-card-dark border border-border-dark rounded-xl shadow-2xl shadow-black/20 max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col" style={{ minWidth: '400px' }}>
                <div className="flex items-center justify-between p-6 border-b border-border-dark">
                  <Dialog.Title className="text-xl font-bold text-text-primary">
                    Help & Documentation
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4" style={{ minWidth: '0' }}>
                  <div>
                    <h4 className="text-base font-semibold text-text-primary mb-2">Getting Started</h4>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      Welcome to VeriTrust! Our AI-powered onboarding system will guide you through the process step by step.
                      The system automatically detects your jurisdiction and extracts information from your documents.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-base font-semibold text-text-primary mb-2">AI Detection</h4>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      Our AI analyzes your location, browser settings, and business patterns to automatically detect your company&apos;s jurisdiction.
                      You can always manually select if the detection is incorrect.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-base font-semibold text-text-primary mb-2">Document Requirements</h4>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      Required documents vary by jurisdiction. The system will show you exactly what&apos;s needed based on your selection.
                      All documents are processed securely with 99.5%+ accuracy.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-base font-semibold text-text-primary mb-2">Need More Help?</h4>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      Contact our support team at support@veri-trust.ai or visit our knowledge base for detailed guides.
                    </p>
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
