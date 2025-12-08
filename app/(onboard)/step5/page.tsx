'use client';

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/shared/Card';
import { useDropzone } from 'react-dropzone';

interface BusinessProfile {
  websiteUrl: string;
  businessDescription: string;
  financialStatements: File[];
  businessContracts: File[];
  aiCategories: string[];
  aiSummary: string;
}

export default function Step5Page() {
  const [websiteUrl, setWebsiteUrl] = useState<string>('');
  const [businessDescription, setBusinessDescription] = useState<string>('');
  const [financialStatements, setFinancialStatements] = useState<File[]>([]);
  const [businessContracts, setBusinessContracts] = useState<File[]>([]);
  const [aiCategories, setAiCategories] = useState<string[]>([]);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [lastRegenerated, setLastRegenerated] = useState<string>('');
  const [showAiImproveDropdown, setShowAiImproveDropdown] = useState<boolean>(false);
  const aiImproveDropdownRef = useRef<HTMLDivElement>(null);
  const hasInitializedDescription = useRef<boolean>(false);
  const [showFilePreview, setShowFilePreview] = useState<boolean>(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [isEditingSummary, setIsEditingSummary] = useState<boolean>(false);
  const [editedSummary, setEditedSummary] = useState<string>('');
  const [toneStyle, setToneStyle] = useState<string>('professional');
  const [isSummaryConfirmed, setIsSummaryConfirmed] = useState<boolean>(false);
  const [showToneDropdown, setShowToneDropdown] = useState<boolean>(false);
  const toneDropdownRef = useRef<HTMLDivElement>(null);
  const [suggestionTags] = useState<string[]>([
    'Main Products or Services',
    'Target Customer Type',
    'Service Regions',
    'Business Model',
    'Competitive Advantages',
    'Market Size',
    'Number of Employees'
  ]);

  // Generate AI business description from collected data
  const generateAIBusinessDescription = () => {
    // 从 localStorage 读取公司基本信息
    const companyName = localStorage.getItem('companyName') || '';
    const companyRegDate = localStorage.getItem('companyRegDate') || '';
    const companyAddress = localStorage.getItem('companyAddress') || '';
    const selectedJurisdiction = localStorage.getItem('selectedJurisdiction') || '';
    const licenseRequired = localStorage.getItem('licenseRequired');
    const amlRequired = localStorage.getItem('amlRequired');
    
    // 尝试从 step3 获取牌照信息
    let licenseInfo = '';
    try {
      const licenseDocInfo = localStorage.getItem('confirmedDocInfo_license');
      if (licenseDocInfo) {
        const licenseData = JSON.parse(licenseDocInfo);
        const licenseNumber = licenseData.fields?.find((f: any) => f.label === 'License Number')?.value;
        const licenseScope = licenseData.fields?.find((f: any) => f.label === 'Scope of License')?.value;
        if (licenseNumber) {
          licenseInfo = `Holds license number ${licenseNumber}`;
          if (licenseScope) {
            licenseInfo += `, with business scope including ${licenseScope}`;
          }
        }
      }
    } catch (e) {
      console.error('Error parsing license info:', e);
    }
    
    // 构建 AI 生成的公司介绍
    let description = '';
    
    if (companyName) {
      description += `${companyName}`;
    }
    
    if (companyRegDate) {
      description += ` was established on ${companyRegDate}`;
    }
    
    if (selectedJurisdiction || companyAddress) {
      const location = selectedJurisdiction || (companyAddress ? companyAddress.split(',')[0] : '');
      if (location) {
        description += `, with registered address in ${location}`;
      }
    }
    
    if (licenseRequired === 'yes') {
      if (licenseInfo) {
        description += `. ${licenseInfo}.`;
      } else {
        description += '. The company requires a license to operate.';
      }
    }
    
    if (amlRequired === 'yes') {
      description += ' The company complies with Anti-Money Laundering (AML) regulatory requirements.';
    }
    
    description += '\n\n[Please add the following information to complete the company profile:]';
    
    return description;
  };

  // Load saved data (excluding websiteUrl and businessDescription - always start fresh)
  useEffect(() => {
    if (hasInitializedDescription.current) return;
    hasInitializedDescription.current = true;

    // Always keep websiteUrl and businessDescription empty on page load
    setWebsiteUrl('');
    setBusinessDescription('');

    const savedProfile = localStorage.getItem('businessProfile');
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        // Only load AI-related data, not user input fields
        setAiCategories(profile.aiCategories || []);
        setAiSummary(profile.aiSummary || '');
        setEditedSummary(profile.aiSummary || '');
        setLastRegenerated(profile.lastRegenerated || '');
        setIsSummaryConfirmed(profile.aiSummaryConfirmed || false);
        setToneStyle(profile.toneStyle || 'professional');
        setIsEditingSummary(false);
      } catch (e) {
        console.error('Error loading business profile:', e);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (aiImproveDropdownRef.current && !aiImproveDropdownRef.current.contains(event.target as Node)) {
        setShowAiImproveDropdown(false);
      }
      if (toneDropdownRef.current && !toneDropdownRef.current.contains(event.target as Node)) {
        setShowToneDropdown(false);
      }
    };

    if (showAiImproveDropdown || showToneDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAiImproveDropdown, showToneDropdown]);

  // Match right card height to left card height
  useEffect(() => {
    const matchCardHeights = () => {
      const leftCard = document.getElementById('left-card');
      const rightCard = document.getElementById('right-card');
      
      if (leftCard && rightCard) {
        const leftCardHeight = leftCard.offsetHeight;
        rightCard.style.maxHeight = `${leftCardHeight}px`;
      }
    };

    // Match heights on mount and when content changes
    matchCardHeights();
    
    // Use ResizeObserver to watch for height changes
    const leftCard = document.getElementById('left-card');
    if (leftCard) {
      const resizeObserver = new ResizeObserver(() => {
        matchCardHeights();
      });
      resizeObserver.observe(leftCard);
      
      return () => {
        resizeObserver.disconnect();
      };
    }
  }, [websiteUrl, businessDescription, financialStatements, businessContracts, aiSummary, isEditingSummary]);

  // Financial Statements Dropzone
  const {
    getRootProps: getFinancialRootProps,
    getInputProps: getFinancialInputProps,
    isDragActive: isFinancialDragActive
  } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc']
    },
    onDrop: (acceptedFiles) => {
      setFinancialStatements(prev => [...prev, ...acceptedFiles]);
    },
    multiple: true
  });

  // Business Contracts Dropzone
  const {
    getRootProps: getContractsRootProps,
    getInputProps: getContractsInputProps,
    isDragActive: isContractsDragActive
  } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc']
    },
    onDrop: (acceptedFiles) => {
      setBusinessContracts(prev => [...prev, ...acceptedFiles]);
    },
    multiple: true
  });

  const handleAnalyzeWebsite = async () => {
    if (!websiteUrl) return;

    setIsAnalyzing(true);
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock AI-generated data
    setAiCategories([
      'Industry: SaaS',
      'Employees: 50-100',
      'HQ: New York, USA',
      'Customer: B2B'
    ]);

    setAiSummary(`VeriTrust is a B2B SaaS company headquartered in New York, USA, with a team of 50-100 employees. The company specializes in developing an AI-powered platform designed to streamline Know Your Business (KYB) and Know Your Customer (KYC) onboarding flows for the FinTech industry.

Their primary service mitigates risk and ensures regulatory compliance by automating identity verification and business profile analysis. Key customer segments include financial institutions, payment processors, and other regulated digital platforms.`);

    setLastRegenerated(new Date().toLocaleTimeString());
    setIsAnalyzing(false);
  };

  const handleWebsiteUrlChange = (value: string) => {
    setWebsiteUrl(value);
    // Auto-analyze when URL is entered
    if (value && value.startsWith('http')) {
      handleAnalyzeWebsite();
    }
  };

  const removeFinancialFile = (index: number) => {
    setFinancialStatements(prev => prev.filter((_, i) => i !== index));
  };

  const removeContractFile = (index: number) => {
    setBusinessContracts(prev => prev.filter((_, i) => i !== index));
  };

  const viewFile = (file: File) => {
    setPreviewFile(file);
    setShowFilePreview(true);
  };

  const closePreview = () => {
    setShowFilePreview(false);
    setPreviewFile(null);
  };

  const handleSaveAndContinue = () => {
    // Check if AI summary exists but not confirmed
    if (aiSummary && !isSummaryConfirmed) {
      return; // Prevent navigation if summary is not confirmed
    }

    const profile: BusinessProfile = {
      websiteUrl,
      businessDescription,
      financialStatements: financialStatements.map(f => ({ name: f.name, size: f.size } as any)),
      businessContracts: businessContracts.map(f => ({ name: f.name, size: f.size } as any)),
      aiCategories,
      aiSummary
    };

    const profileWithMeta = {
      ...profile,
      aiSummaryConfirmed: isSummaryConfirmed,
      confirmedSummary: isSummaryConfirmed ? aiSummary : null,
      toneStyle,
      lastRegenerated
    };

    localStorage.setItem('businessProfile', JSON.stringify(profileWithMeta));
    window.location.href = '/step6';
  };

  // Check if can proceed to next step
  const canProceed = !aiSummary || isSummaryConfirmed;

  const handleSaveDraft = () => {
    const profile: BusinessProfile = {
      websiteUrl,
      businessDescription,
      financialStatements: financialStatements.map(f => ({ name: f.name, size: f.size } as any)),
      businessContracts: businessContracts.map(f => ({ name: f.name, size: f.size } as any)),
      aiCategories,
      aiSummary
    };

    const profileWithMeta = {
      ...profile,
      aiSummaryConfirmed: isSummaryConfirmed,
      confirmedSummary: isSummaryConfirmed ? aiSummary : null,
      toneStyle,
      lastRegenerated
    };

    localStorage.setItem('businessProfile', JSON.stringify(profileWithMeta));
    window.location.href = '/step4';
  };

  const handleRegenerateSummary = async () => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLastRegenerated(new Date().toLocaleTimeString());
    setIsAnalyzing(false);
    setShowAiImproveDropdown(false);
  };

  const handleAiImproveOption = async (option: string) => {
    setIsAnalyzing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setLastRegenerated(new Date().toLocaleTimeString());
    setIsAnalyzing(false);
    setShowAiImproveDropdown(false);
  };

  // Generate AI summary based on all left-side information
  const handleGenerateAISummary = async () => {
    setIsAnalyzing(true);
    
    // Collect all information from left side
    const companyName = localStorage.getItem('companyName') || '';
    const companyRegDate = localStorage.getItem('companyRegDate') || '';
    const selectedJurisdiction = localStorage.getItem('selectedJurisdiction') || '';
    const licenseRequired = localStorage.getItem('licenseRequired');
    const amlRequired = localStorage.getItem('amlRequired');
    
    // Collect file information
    const hasFinancialStatements = financialStatements.length > 0;
    const hasBusinessContracts = businessContracts.length > 0;
    
    // Simulate AI analysis (in production, this would call an API)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let generatedSummary = '';
    
    if (companyName) {
      generatedSummary += `${companyName}`;
      if (companyRegDate) {
        generatedSummary += ` was established on ${companyRegDate}`;
      }
      if (selectedJurisdiction) {
        generatedSummary += ` in ${selectedJurisdiction}`;
      }
      generatedSummary += '.';
    }
    
    if (businessDescription) {
      generatedSummary += `\n\n${businessDescription}`;
    }
    
    if (licenseRequired === 'yes') {
      generatedSummary += '\n\nThe company requires a license to operate.';
    }
    
    if (amlRequired === 'yes') {
      generatedSummary += '\n\nThe company complies with Anti-Money Laundering (AML) regulatory requirements.';
    }
    
    if (hasFinancialStatements) {
      generatedSummary += `\n\nThe company has provided ${financialStatements.length} financial statement(s).`;
    }
    
    if (hasBusinessContracts) {
      generatedSummary += `\n\nThe company has provided ${businessContracts.length} sample business contract(s).`;
    }
    
    setAiSummary(generatedSummary);
    setEditedSummary(generatedSummary);
    setIsAnalyzing(false);
    setIsSummaryConfirmed(false);
  };

  // Edit functions
  const handleEditSummary = () => {
    setIsEditingSummary(true);
    setEditedSummary(aiSummary);
  };

  const handleSaveEdit = () => {
    setAiSummary(editedSummary);
    setIsEditingSummary(false);
    setIsSummaryConfirmed(false);
  };

  const handleCancelEdit = () => {
    setEditedSummary(aiSummary);
    setIsEditingSummary(false);
  };

  // AI Polish function - refine the edited content
  const handleAIPolish = async () => {
    setIsAnalyzing(true);
    
    // Get the current content (either edited or saved summary)
    const contentToPolish = isEditingSummary ? editedSummary : aiSummary;
    
    if (!contentToPolish || contentToPolish.trim() === '') {
      setIsAnalyzing(false);
      return;
    }
    
    // Simulate AI polishing (in production, this would call an API with the content and tone style)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock AI polished content (in production, this would be the API response)
    // For now, we'll add a note that it's been polished
    const polishedContent = contentToPolish + '\n\n[AI Polished - Content has been refined for clarity and professionalism]';
    
    if (isEditingSummary) {
      // If in edit mode, update the edited summary
      setEditedSummary(polishedContent);
    } else {
      // If in view mode, update the summary and enter edit mode to show the polished version
      setAiSummary(polishedContent);
      setEditedSummary(polishedContent);
      setIsEditingSummary(true);
    }
    
    setLastRegenerated(new Date().toLocaleTimeString());
    setIsAnalyzing(false);
    setIsSummaryConfirmed(false);
  };

  // Tone style change function
  const handleChangeTone = async (newTone: string) => {
    setToneStyle(newTone);
    setShowToneDropdown(false);
    setIsAnalyzing(true);
    
    // Regenerate based on new tone style
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In production, this would call API with tone parameter
    // For now, we'll just update the timestamp
    setLastRegenerated(new Date().toLocaleTimeString());
    setIsAnalyzing(false);
    setIsSummaryConfirmed(false);
  };

  // Confirm summary function
  const handleConfirmSummary = () => {
    setIsSummaryConfirmed(true);
    // Save confirmed state to localStorage
    const profile = JSON.parse(localStorage.getItem('businessProfile') || '{}');
    profile.aiSummaryConfirmed = true;
    profile.confirmedSummary = aiSummary;
    localStorage.setItem('businessProfile', JSON.stringify(profile));
  };

  const handleTagClick = (tag: string) => {
    const tagPrompts: Record<string, string> = {
      'Main Products or Services': 'Please describe the company\'s main products or services, including core features, technical characteristics, etc.',
      'Target Customer Type': 'Please specify the company\'s target customer types, such as B2B, B2C, enterprise customers, individual customers, etc.',
      'Service Regions': 'Please specify the company\'s main service regions or market coverage.',
      'Business Model': 'Please describe the company\'s business model, such as SaaS subscription, one-time sales, consulting services, etc.',
      'Competitive Advantages': 'Please specify the company\'s core competitive advantages or differentiating features.',
      'Market Size': 'Please describe the size of the market the company operates in or its development prospects.',
      'Number of Employees': 'Please specify the company\'s employee size, such as 1-10, 11-50, 51-200, 200+, etc.'
    };
    
    const prompt = tagPrompts[tag] || `Please add information about "${tag}".`;
    
    // Add prompt to the end of the text
    const currentText = businessDescription;
    const newText = currentText + `\n\n${tag}: ${prompt}`;
    setBusinessDescription(newText);
    
    // Scroll to textarea
    setTimeout(() => {
      const textarea = document.querySelector('textarea');
      if (textarea) {
        textarea.focus();
        textarea.setSelectionRange(newText.length, newText.length);
        textarea.scrollTop = textarea.scrollHeight;
      }
    }, 0);
  };

  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full" style={{ maxWidth: '1280px' }}>
        <div className="flex flex-col gap-8">
          {/* Progress Bar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-primary">Step 5 of 9: Business Profile</p>
            </div>
            <div className="h-1 w-full rounded-full bg-border-dark">
              <div className="h-1 w-[56%] rounded-full bg-primary transition-all duration-300"></div>
            </div>
          </div>

          {/* Page Heading */}
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-4xl font-bold tracking-tight text-text-primary">
              Tell Us About Your Business
            </h1>
          </div>

          {/* Important Notice */}
          <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
            <span className="material-symbols-outlined text-primary flex-shrink-0 mt-0.5">lightbulb</span>
            <p className="text-sm text-text-primary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
              <span className="font-semibold">Tip:</span> The more complete the information you provide here, the more accurately our AI can describe your business — helping compliance teams review your application faster. All financial and contract data you upload is securely protected and used only for this onboarding purpose.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column: Form Inputs */}
            <div className="lg:col-span-2 flex flex-col gap-8">
              <Card className="flex flex-col gap-6 p-6" style={{ width: '100%', maxWidth: '100%' }} id="left-card">
                {/* Company Website URL */}
                <label className="flex flex-col w-full">
                  <p className="text-base font-medium text-text-primary pb-2">Company Website URL</p>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => handleWebsiteUrlChange(e.target.value)}
                    placeholder="https://www.yourcompany.com"
                    className="flex w-full min-w-0 flex-1 rounded-lg text-text-primary focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-dark bg-background-dark focus:border-primary/80 h-14 placeholder:text-text-secondary p-4 text-base font-normal"
                    style={{ width: '100%', minWidth: '0' }}
                  />
                </label>

                {/* File Uploaders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Financial Statements */}
                  <div className="flex flex-col gap-3">
                    <p className="text-base font-medium text-text-primary">Financial Statements</p>
                    <div
                      {...getFinancialRootProps()}
                      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isFinancialDragActive
                          ? 'border-primary bg-primary/10'
                          : 'border-border-dark hover:border-primary/50'
                      }`}
                    >
                      <input {...getFinancialInputProps()} />
                      <div className="flex flex-col items-center gap-4">
                        <span className="material-symbols-outlined text-6xl text-text-secondary">
                          cloud_upload
                        </span>
                        {isFinancialDragActive ? (
                          <p className="text-text-primary font-medium">Drop files here...</p>
                        ) : (
                          <>
                            <p className="text-text-primary font-medium">
                              Drag & drop files here, or click to select
                            </p>
                            <p className="text-sm text-text-secondary">
                              Supported formats: PDF, PNG, JPG, Excel, Word (Max 10MB per file)
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                    {financialStatements.length > 0 && (
                      <div className="flex flex-col gap-2">
                        {financialStatements.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark"
                          >
                            <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                              <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                description
                              </span>
                              <span 
                                className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                onClick={() => viewFile(file)}
                              >
                                {file.name}
                              </span>
                              <span className="text-xs text-text-secondary whitespace-nowrap">
                                ({(file.size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFinancialFile(index);
                              }}
                              className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                            >
                              <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sample Business Contracts */}
                  <div className="flex flex-col gap-3">
                    <p className="text-base font-medium text-text-primary">Sample Business Contracts</p>
                    <div
                      {...getContractsRootProps()}
                      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isContractsDragActive
                          ? 'border-primary bg-primary/10'
                          : 'border-border-dark hover:border-primary/50'
                      }`}
                    >
                      <input {...getContractsInputProps()} />
                      <div className="flex flex-col items-center gap-4">
                        <span className="material-symbols-outlined text-6xl text-text-secondary">
                          cloud_upload
                        </span>
                        {isContractsDragActive ? (
                          <p className="text-text-primary font-medium">Drop files here...</p>
                        ) : (
                          <>
                            <p className="text-text-primary font-medium">
                              Drag & drop files here, or click to select
                            </p>
                            <p className="text-sm text-text-secondary">
                              Supported formats: PDF, PNG, JPG, Excel, Word (Max 10MB per file)
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                    {businessContracts.length > 0 && (
                      <div className="flex flex-col gap-2">
                        {businessContracts.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark"
                          >
                            <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                              <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                description
                              </span>
                              <span 
                                className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                onClick={() => viewFile(file)}
                              >
                                {file.name}
                              </span>
                              <span className="text-xs text-text-secondary whitespace-nowrap">
                                ({(file.size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeContractFile(index);
                              }}
                              className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                            >
                              <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Business Description */}
                <label className="flex flex-col w-full">
                  <p className="text-base font-medium text-text-primary pb-2">Business Description</p>
                  <textarea
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                    placeholder="Describe your business operations, products, services, and target market..."
                    className="flex w-full min-w-0 flex-1 resize-y rounded-lg text-text-primary focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-dark bg-background-dark focus:border-primary/80 min-h-[160px] placeholder:text-text-secondary p-4 text-base font-normal leading-relaxed overflow-y-auto"
                    style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}
                  />
                </label>

                {/* Suggestion Tags */}
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-text-secondary">Click tags to add relevant information:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestionTags.map((tag, index) => (
                      <button
                        key={index}
                        onClick={() => handleTagClick(tag)}
                        className="flex items-center gap-1.5 cursor-pointer rounded-full h-8 px-3 bg-background-dark border border-border-dark text-text-primary text-sm font-medium hover:bg-primary/20 hover:border-primary/50 hover:text-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-sm">add</span>
                        <span>{tag}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Suggested Categories */}
                {aiCategories.length > 0 && (
                  <div className="flex flex-col gap-4">
                    <p className="text-base font-medium text-text-primary">AI-Suggested Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {aiCategories.map((category, index) => (
                        <button
                          key={index}
                          className="flex items-center gap-1.5 cursor-pointer rounded-full h-8 px-3 bg-[#2a2a2a] border border-border-dark text-text-light text-sm font-medium hover:bg-primary/20 hover:border-primary/50 hover:text-white transition-colors"
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* CTA Buttons */}
              <div className="mt-auto flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-6 border-t border-border-dark">
                <button
                  onClick={handleSaveAndContinue}
                  disabled={!canProceed}
                  className={`btn-nav-forward flex h-14 w-full sm:w-auto items-center justify-center gap-2 rounded-lg px-8 text-base font-bold leading-normal tracking-[0.015em] transition-colors ${
                    canProceed
                      ? 'bg-primary text-background-dark hover:bg-primary/90'
                      : 'bg-white/5 text-text-secondary cursor-not-allowed opacity-50'
                  }`}
                  title={!canProceed ? 'Please confirm the AI-generated summary before continuing' : ''}
                >
                  <span>Save & Continue</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
                <button
                  onClick={handleSaveDraft}
                  className="btn-nav-back flex h-14 w-full sm:w-auto items-center justify-center rounded-lg bg-transparent border border-border-dark px-8 text-base font-bold leading-normal tracking-[0.015em] text-text-primary transition-colors hover:bg-white/5 hover:text-white"
                >
                  <span>Save Draft & Return</span>
                </button>
              </div>
            </div>

            {/* Right Column: AI Analysis */}
            <div className="lg:col-span-1 flex items-start">
              <Card className="flex flex-col gap-6 p-6 w-full" style={{ width: '100%', maxWidth: '100%', display: 'flex', flexDirection: 'column', overflow: 'visible' }} id="right-card">
                <div className="flex-shrink-0 flex flex-col gap-4">
                  <h2 className="text-lg font-bold text-text-primary">AI-Generated Business Profile Summary</h2>
                  
                  {/* Important Notice */}
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/10 border border-primary/20">
                    <span className="material-symbols-outlined text-primary flex-shrink-0 mt-0.5">info</span>
                    <p className="text-xs text-text-primary leading-relaxed" style={{ width: '100%', minWidth: '0' }}>
                      <span className="font-medium">Important:</span> All AI-generated text is based on a summary of all the information and documents you've previously submitted. The content may contain inaccuracies. Please carefully review and confirm the accuracy and completeness of the information.
                    </p>
                  </div>
                </div>
                
                {/* Scrollable Content Area */}
                <div className="flex-1 overflow-y-auto min-h-0" style={{ width: '100%', minWidth: '0' }}>
                  {/* Generate Button - Initial State */}
                  {!aiSummary && !isAnalyzing && (
                    <button
                      onClick={handleGenerateAISummary}
                      className="flex items-center justify-center gap-2 rounded-lg h-12 px-6 bg-primary text-background-dark text-base font-bold hover:bg-primary/90 transition-colors w-full"
                    >
                      <span className="material-symbols-outlined">auto_awesome</span>
                      <span>Generate AI Summary</span>
                    </button>
                  )}
                  
                  {/* Loading State */}
                  {isAnalyzing && (
                    <div className="flex flex-col items-center gap-4 py-8">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary animate-pulse-slow">auto_awesome</span>
                      </div>
                      <p className="text-sm text-text-secondary">AI is analyzing your business...</p>
                    </div>
                  )}
                  
                  {/* Summary Content - Edit Mode */}
                  {aiSummary && isEditingSummary && (
                    <div className="flex flex-col gap-4">
                      <textarea
                        value={editedSummary}
                        onChange={(e) => setEditedSummary(e.target.value)}
                        className="w-full min-h-[200px] rounded-lg border border-border-dark bg-background-dark text-text-primary p-4 text-sm leading-relaxed resize-y focus:outline-0 focus:ring-2 focus:ring-primary/50 focus:border-primary/80 placeholder:text-text-secondary overflow-y-auto"
                        style={{ width: '100%', minWidth: '0', boxSizing: 'border-box', whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}
                        placeholder="Edit the AI-generated summary..."
                      />
                    </div>
                  )}
                  
                  {/* Summary Content - View Mode */}
                  {aiSummary && !isEditingSummary && (
                    <div className="prose prose-invert text-text-primary font-normal text-sm leading-relaxed space-y-4 overflow-y-auto rounded-lg border border-border-dark bg-background-dark p-4 ai-summary-content" style={{ width: '100%', minWidth: '0', boxSizing: 'border-box' }}>
                      {aiSummary.split('\n\n').map((paragraph, index) => (
                        <p key={index} style={{ width: '100%', minWidth: '0' }}>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Fixed Action Buttons Area */}
                <div className="flex-shrink-0 flex flex-col gap-3 border-t border-border-dark pt-6" style={{ width: '100%', minWidth: '0' }}>
                  {/* Edit Mode Buttons */}
                  {aiSummary && isEditingSummary && (
                    <div className="flex flex-col gap-3">
                      <div className="flex gap-3">
                        <button
                          onClick={handleSaveEdit}
                          className="flex-1 flex items-center justify-center gap-2 rounded-lg h-10 px-4 bg-primary text-background-dark text-sm font-medium hover:bg-primary/90 transition-colors"
                        >
                          <span className="material-symbols-outlined text-base">check</span>
                          <span>Save Changes</span>
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="flex-1 flex items-center justify-center gap-2 rounded-lg h-10 px-4 bg-transparent border border-border-dark text-text-primary text-sm font-medium hover:bg-white/5 transition-colors"
                        >
                          <span>Cancel</span>
                        </button>
                      </div>
                      <button
                        onClick={handleAIPolish}
                        disabled={isAnalyzing || !editedSummary || editedSummary.trim() === ''}
                        className={`w-full flex items-center justify-center gap-2 rounded-lg h-10 px-4 border text-sm font-medium transition-colors ${
                          isAnalyzing || !editedSummary || editedSummary.trim() === ''
                            ? 'bg-background-dark border-border-dark text-text-secondary cursor-not-allowed opacity-50'
                            : 'bg-background-dark border-primary/50 text-primary hover:bg-primary/10 hover:border-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-base">auto_awesome</span>
                        <span>Polish with AI</span>
                      </button>
                    </div>
                  )}
                  
                  {/* View Mode Buttons */}
                  {aiSummary && !isEditingSummary && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          onClick={handleEditSummary}
                          className="flex items-center justify-center gap-1.5 rounded-lg h-9 px-3 bg-background-dark border border-border-dark text-text-primary text-xs font-medium hover:bg-white/5 transition-colors min-w-0"
                          style={{ width: '100%', minWidth: '0' }}
                        >
                          <span className="material-symbols-outlined text-sm flex-shrink-0">edit</span>
                          <span className="truncate" style={{ minWidth: '0' }}>Edit</span>
                        </button>
                        
                        <button
                          onClick={handleAIPolish}
                          disabled={isAnalyzing}
                          className={`flex items-center justify-center gap-1.5 rounded-lg h-9 px-3 border text-xs font-medium transition-colors min-w-0 ${
                            isAnalyzing
                              ? 'bg-background-dark border-border-dark text-text-secondary cursor-not-allowed opacity-50'
                              : 'bg-background-dark border-primary/50 text-primary hover:bg-primary/10 hover:border-primary'
                          }`}
                          style={{ width: '100%', minWidth: '0' }}
                        >
                          <span className="material-symbols-outlined text-sm flex-shrink-0">auto_awesome</span>
                          <span className="truncate" style={{ minWidth: '0' }}>Polish</span>
                        </button>
                        
                        {/* Tone Style Dropdown */}
                        <div className="relative min-w-0" ref={toneDropdownRef} style={{ width: '100%', minWidth: '0', zIndex: 50 }}>
                          <button
                            onClick={() => setShowToneDropdown(!showToneDropdown)}
                            className="w-full flex items-center justify-center gap-1.5 rounded-lg h-9 px-3 bg-background-dark border border-border-dark text-text-primary text-xs font-medium hover:bg-white/5 transition-colors min-w-0"
                            style={{ width: '100%', minWidth: '0' }}
                          >
                            <span className="material-symbols-outlined text-sm flex-shrink-0">tune</span>
                            <span className="truncate flex-1 text-left" style={{ minWidth: '0' }}>
                              {toneStyle === 'professional' ? 'Professional' : 
                               toneStyle === 'concise' ? 'Concise' : 
                               toneStyle === 'friendly' ? 'Friendly' : 'Tone'}
                            </span>
                            <span className="material-symbols-outlined text-sm flex-shrink-0">expand_more</span>
                          </button>
                          {showToneDropdown && (
                            <div className="absolute top-full left-0 mt-2 z-[100] rounded-lg bg-card-dark border border-border-dark shadow-xl overflow-hidden" style={{ minWidth: '100%', width: 'max-content', whiteSpace: 'nowrap' }}>
                              <button
                                onClick={() => handleChangeTone('professional')}
                                className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-white/5 transition-colors text-left ${
                                  toneStyle === 'professional' ? 'text-primary' : 'text-text-primary'
                                }`}
                              >
                                <span className="material-symbols-outlined text-base">business</span>
                                <span>Professional</span>
                              </button>
                              <button
                                onClick={() => handleChangeTone('concise')}
                                className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-white/5 transition-colors text-left ${
                                  toneStyle === 'concise' ? 'text-primary' : 'text-text-primary'
                                }`}
                              >
                                <span className="material-symbols-outlined text-base">short_text</span>
                                <span>Concise</span>
                              </button>
                              <button
                                onClick={() => handleChangeTone('friendly')}
                                className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-white/5 transition-colors text-left ${
                                  toneStyle === 'friendly' ? 'text-primary' : 'text-text-primary'
                                }`}
                              >
                                <span className="material-symbols-outlined text-base">favorite</span>
                                <span>Friendly</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Confirm Button */}
                      {!isSummaryConfirmed && (
                        <button
                          onClick={handleConfirmSummary}
                          className="w-full flex items-center justify-center gap-2 rounded-lg h-12 px-6 bg-primary text-background-dark text-base font-bold hover:bg-primary/90 transition-colors"
                        >
                          <span className="material-symbols-outlined">check_circle</span>
                          <span>Confirm This Summary</span>
                        </button>
                      )}
                      
                      {/* Confirmed Status */}
                      {isSummaryConfirmed && (
                        <div className="flex items-center justify-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
                          <span className="material-symbols-outlined text-primary">verified</span>
                          <span className="text-sm font-medium text-primary">Summary Confirmed</span>
                        </div>
                      )}
                      
                      {lastRegenerated && (
                        <div className="flex items-center justify-center gap-2 text-text-secondary text-xs">
                          <span className="material-symbols-outlined text-sm">update</span>
                          <span>Last regenerated: {lastRegenerated}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* File Preview Modal */}
      {showFilePreview && previewFile && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={closePreview}
        >
          <div 
            className="bg-card-dark rounded-lg border border-border-dark max-w-5xl w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border-dark">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="material-symbols-outlined text-text-secondary flex-shrink-0">description</span>
                <h3 className="text-lg font-semibold text-text-primary truncate">{previewFile.name}</h3>
                <span className="text-xs text-text-secondary whitespace-nowrap">
                  ({(previewFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
              <button
                onClick={closePreview}
                className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0 ml-4"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>
            
            {/* Preview Content */}
            <div className="flex-1 overflow-auto p-4">
              {previewFile.type.startsWith('image/') ? (
                <div className="flex items-center justify-center min-h-[400px]">
                  <img 
                    src={URL.createObjectURL(previewFile)} 
                    alt={previewFile.name}
                    className="max-w-full max-h-[70vh] object-contain"
                  />
                </div>
              ) : previewFile.type === 'application/pdf' ? (
                <div className="w-full h-full min-h-[600px]">
                  <iframe
                    src={URL.createObjectURL(previewFile)}
                    className="w-full h-full min-h-[600px] border-0 rounded-lg"
                    title={previewFile.name}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                  <span className="material-symbols-outlined text-6xl text-text-secondary">description</span>
                  <p className="text-text-secondary">Preview not available for this file type</p>
                  <a
                    href={URL.createObjectURL(previewFile)}
                    download={previewFile.name}
                    className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
                  >
                    Download File
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

