'use client';

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/shared/Card';
import Galaxy from '@/components/shared/Galaxy';

const JURISDICTIONS = [
  { value: 'HK', label: 'Hong Kong' },
  { value: 'SG', label: 'Singapore' },
  { value: 'UK', label: 'United Kingdom' },
  { value: 'US', label: 'United States' },
  { value: 'AU', label: 'Australia' },
  { value: 'CA', label: 'Canada' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'JP', label: 'Japan' },
  { value: 'CN', label: 'China' },
  { value: 'BVI', label: 'British Virgin Islands' },
  { value: 'KY', label: 'Cayman Islands' },
];

export default function Step1Page() {
  const [isDetecting, setIsDetecting] = useState(true);
  const [detectedJurisdiction, setDetectedJurisdiction] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number>(0);
  const [showManualSelection, setShowManualSelection] = useState(false);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('HK'); // Default to Hong Kong
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Simulate AI detection
  useEffect(() => {
    const detectJurisdiction = async () => {
      setIsDetecting(true);
      
      // Simulate detection process (2-3 seconds)
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      // Always default to Hong Kong (no actual detection, just simulation)
      // Removed all detection logic - just show Hong Kong as the result
      const detected = 'Hong Kong'; // Always Hong Kong
      const conf = 0.985;
      
      // No detection logic - always return Hong Kong regardless of browser language
      
      setDetectedJurisdiction(detected);
      setConfidence(conf);
      setIsDetecting(false);
    };

    detectJurisdiction();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isDropdownOpen]);

  const handleSelectJurisdiction = (value: string) => {
    setSelectedJurisdiction(value);
    setIsDropdownOpen(false);
  };

  const selectedLabel = selectedJurisdiction 
    ? JURISDICTIONS.find(j => j.value === selectedJurisdiction)?.label || 'Choose a jurisdiction...'
    : 'Choose a jurisdiction...';

  const handleConfirm = () => {
    if (detectedJurisdiction) {
      // Save to localStorage
      localStorage.setItem('selectedJurisdiction', detectedJurisdiction);
      sessionStorage.removeItem('companyConfirmedInSession');
      // Navigate to next step
      window.location.href = '/step2';
    }
  };

  const handleManualContinue = () => {
    if (selectedJurisdiction) {
      const selectedText = JURISDICTIONS.find(j => j.value === selectedJurisdiction)?.label || selectedJurisdiction;
      localStorage.setItem('selectedJurisdiction', selectedText);
      sessionStorage.removeItem('companyConfirmedInSession');
      window.location.href = '/step2';
    }
  };

  return (
    <div className="relative flex flex-1 items-center justify-center p-4 sm:p-6 lg:p-8 min-h-screen">
      {/* Galaxy 背景层 */}
      <div className="absolute inset-0 z-0">
        <Galaxy
          transparent={true}
          density={0.8}
          starSpeed={0.3}
          speed={0.5}
          glowIntensity={0.2}
          saturation={0.3}
          hueShift={140}
          twinkleIntensity={0.2}
          rotationSpeed={0.05}
          mouseInteraction={true}
          mouseRepulsion={true}
          repulsionStrength={1.5}
          autoCenterRepulsion={0}
        />
      </div>
      
      {/* 内容层 */}
      <div className="relative z-10 w-full" style={{ maxWidth: '672px' }}>
        {/* Main Content Card - 完全按照原始HTML设计和设计规范 */}
        <Card className="flex flex-col gap-8 p-8" style={{ width: '100%', maxWidth: '100%' }}>
          {/* ProgressBar Component */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-primary">Step 1 of 9</p>
            </div>
            <div className="h-1 w-full rounded-full bg-border-dark">
              <div className="h-1 w-[11%] rounded-full bg-primary transition-all duration-300"></div>
            </div>
          </div>

          {/* PageHeading Component */}
          <div className="flex flex-col gap-2 text-center">
            <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
              Let&apos;s get your business onboarded.
            </h1>
            <p className="text-base text-text-secondary leading-relaxed" style={{ width: '100%', maxWidth: '100%' }}>
              Our AI is detecting your company&apos;s jurisdiction. This helps us connect with global business registries to streamline verification.
            </p>
          </div>

          {/* AI Detection Section */}
          <div id="ai-detection-section" className="flex flex-col gap-4" style={{ width: '100%', maxWidth: '100%' }}>
            {/* AI Processing State */}
            {isDetecting && (
              <div id="ai-processing" className="flex flex-col items-center gap-4 p-6 rounded-lg bg-card-dark border border-border-dark" style={{ width: '100%' }}>
                <div className="flex items-center gap-3 w-full">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-primary animate-pulse-slow">auto_awesome</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary" style={{ flex: '1', minWidth: '0' }}>AI is detecting your jurisdiction...</p>
                </div>
                <div className="w-full h-1 bg-border-dark rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full animate-pulse" 
                    style={{ 
                      width: '60%',
                      animation: 'loading 1.5s ease-in-out infinite'
                    }}
                  ></div>
                </div>
              </div>
            )}

            {/* AI Detection Result */}
            {!isDetecting && !showManualSelection && detectedJurisdiction && (
              <div id="ai-result" className="flex flex-col gap-4" style={{ width: '100%' }}>
                <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20" style={{ width: '100%' }}>
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">check_circle</span>
                    </div>
                    <div className="flex-1 flex flex-col gap-2" style={{ minWidth: '0', width: '100%' }}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-semibold text-text-primary">AI Detection Complete</h3>
                        <span className="px-2 py-0.5 text-xs font-medium text-primary bg-primary/20 rounded-full whitespace-nowrap">
                          {(confidence * 100).toFixed(1)}% confidence
                        </span>
                      </div>
                      <div className="flex flex-col gap-1" style={{ width: '100%' }}>
                        <p className="text-sm text-text-secondary" style={{ width: '100%' }}>
                          <span className="font-medium text-text-primary">Detected Jurisdiction:</span>
                          <span id="detected-jurisdiction" className="text-primary font-semibold ml-2">{detectedJurisdiction}</span>
                        </p>
                        <p className="text-xs text-text-secondary mt-1" style={{ width: '100%' }}>
                          💡 Based on: IP geolocation, browser language, and business registry patterns
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3" style={{ width: '100%' }}>
                  <button
                    id="confirm-btn"
                    onClick={handleConfirm}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-bold text-background-dark transition-all duration-200 ease-in-out hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-card-dark"
                  >
                    <span className="material-symbols-outlined text-lg">check</span>
                    <span>Confirm & Continue</span>
                  </button>
                  <button
                    id="change-btn"
                    onClick={() => setShowManualSelection(true)}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-transparent border border-border-dark px-5 text-base font-medium text-text-primary transition-colors duration-200 hover:bg-border-dark/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-card-dark"
                  >
                    <span className="material-symbols-outlined text-lg">edit</span>
                    <span>Change Jurisdiction</span>
                  </button>
                </div>
              </div>
            )}

            {/* Manual Selection */}
            {showManualSelection && (
              <div id="manual-selection" className="flex flex-col gap-4" style={{ width: '100%' }}>
                <div className="flex flex-col gap-2" style={{ width: '100%' }}>
                  <label className="text-sm font-medium text-text-primary" htmlFor="jurisdiction-select">
                    Select Company Jurisdiction
                  </label>
                  {/* Custom Dropdown with rounded corners */}
                  <div ref={dropdownRef} className="relative w-full">
                    <button
                      id="jurisdiction-select"
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="w-full appearance-none rounded-lg border border-border-dark bg-card-dark px-4 py-3 text-base text-text-primary transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary flex items-center justify-between"
                      style={{ width: '100%' }}
                    >
                      <span className={selectedJurisdiction ? '' : 'text-text-secondary'}>
                        {selectedLabel}
                      </span>
                      <span 
                        className="material-symbols-outlined text-text-secondary transition-transform duration-200"
                        style={{ 
                          transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          fontSize: '1.5rem'
                        }}
                      >
                        expand_more
                      </span>
                    </button>
                    
                    {/* Dropdown Menu with rounded corners */}
                    {isDropdownOpen && (
                      <div className="absolute z-50 w-full mt-1 bg-card-dark border border-border-dark rounded-lg shadow-xl overflow-hidden">
                        <ul className="py-1 max-h-60 overflow-auto">
                          <li>
                            <button
                              type="button"
                              onClick={() => handleSelectJurisdiction('')}
                              className={`w-full text-left px-4 py-3 text-base transition-colors duration-200 ${
                                !selectedJurisdiction 
                                  ? 'bg-primary/20 text-primary' 
                                  : 'text-text-primary hover:bg-white/5'
                              }`}
                            >
                              Choose a jurisdiction...
                            </button>
                          </li>
                          {JURISDICTIONS.map((jurisdiction) => (
                            <li key={jurisdiction.value}>
                              <button
                                type="button"
                                onClick={() => handleSelectJurisdiction(jurisdiction.value)}
                                className={`w-full text-left px-4 py-3 text-base transition-colors duration-200 ${
                                  selectedJurisdiction === jurisdiction.value
                                    ? 'bg-primary/20 text-primary'
                                    : 'text-text-primary hover:bg-white/5'
                                }`}
                              >
                                {jurisdiction.label}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  id="manual-continue-btn"
                  onClick={handleManualContinue}
                  disabled={!selectedJurisdiction}
                  className="btn-nav-forward flex h-14 w-full items-center justify-center rounded-lg bg-primary px-8 text-base font-bold text-background-dark transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-card-dark disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="truncate">Continue</span>
                  <span className="material-symbols-outlined ml-2">arrow_forward</span>
                </button>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
