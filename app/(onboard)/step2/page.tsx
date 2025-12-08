'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Card } from '@/components/shared/Card';
import { useDropzone } from 'react-dropzone';

type CompanyInfo = {
  companyName: string;
  crn: string;
  regDate: string;
  address: string;
};

type FetchState = 'idle' | 'processing' | 'success' | 'confirmed';

export default function Step2Page() {
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File>>({});
  const [bulkUploadedFiles, setBulkUploadedFiles] = useState<File[]>([]);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState('Hong Kong');
  const [crnInput, setCrnInput] = useState('');
  const [fetchState, setFetchState] = useState<FetchState>('idle');
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo | null>(null);
  const [confirmedCompanyInfo, setConfirmedCompanyInfo] = useState<CompanyInfo | null>(null);
  const [licenseRequired, setLicenseRequired] = useState<'yes' | 'no' | null>(null);
  const [amlRequired, setAmlRequired] = useState<'yes' | 'no' | null>(null);
  const [sourceOfFundsConsistent, setSourceOfFundsConsistent] = useState<'yes' | 'no' | null>(null);
  const [aiScanning, setAiScanning] = useState(false);
  const [scanResults, setScanResults] = useState<{
    matched: Array<{ file: File; docType: string; docName: string }>;
    unmatched: Array<{ file: File; reason: string }>;
  } | null>(null);
  const [showMissingDocsModal, setShowMissingDocsModal] = useState(false);
  const [missingDocsList, setMissingDocsList] = useState<string[]>([]);
  const [showFilePreview, setShowFilePreview] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  useEffect(() => {
    // Get jurisdiction from previous step
    const jurisdiction = localStorage.getItem('selectedJurisdiction') || 'Hong Kong';
    setSelectedJurisdiction(jurisdiction);
    
    // Check if company info was confirmed in this session
    const sessionConfirmed = sessionStorage.getItem('companyConfirmedInSession');
    if (sessionConfirmed === 'true') {
      const savedCompanyName = localStorage.getItem('companyName');
      const savedCompanyCRN = localStorage.getItem('companyCRN');
      if (savedCompanyName && savedCompanyCRN) {
        setConfirmedCompanyInfo({
          companyName: savedCompanyName,
          crn: savedCompanyCRN,
          regDate: localStorage.getItem('companyRegDate') || '-',
          address: localStorage.getItem('companyAddress') || '-'
        });
        setFetchState('confirmed');
      }
    } else {
      // Clear previous company information when coming from first page
      localStorage.removeItem('companyName');
      localStorage.removeItem('companyCRN');
      localStorage.removeItem('companyRegDate');
      localStorage.removeItem('companyAddress');
    }
  }, []);

  const proceedToNextStep = () => {
    const allFiles = [...Object.values(uploadedFiles), ...bulkUploadedFiles];
    localStorage.setItem('uploadedDocuments', JSON.stringify(allFiles.map(f => f.name)));
    
    // Save document types that were uploaded
    const uploadedDocTypes = Object.keys(uploadedFiles);
    localStorage.setItem('uploadedDocumentTypes', JSON.stringify(uploadedDocTypes));
    
    // Save compliance selections
    if (licenseRequired !== null) {
      localStorage.setItem('licenseRequired', licenseRequired);
    }
    if (amlRequired !== null) {
      localStorage.setItem('amlRequired', amlRequired);
    }
    if (sourceOfFundsConsistent !== null) {
      localStorage.setItem('sourceOfFundsConsistent', sourceOfFundsConsistent);
    }
    
    window.location.href = '/step3';
  };

  const handleContinue = () => {
    const allFiles = [...Object.values(uploadedFiles), ...bulkUploadedFiles];
    if (allFiles.length > 0) {
      // Calculate all required documents
      const allRequiredDocTypes: string[] = [];
      
      // Add required documents based on jurisdiction
      requiredDocs.forEach(doc => {
        if (doc.required) {
          allRequiredDocTypes.push(doc.type);
        }
      });
      
      // Add conditional documents
      if (licenseRequired === 'yes') {
        allRequiredDocTypes.push('license');
      }
      if (amlRequired === 'yes') {
        allRequiredDocTypes.push('aml-policy');
      }
      if (sourceOfFundsConsistent === 'yes') {
        allRequiredDocTypes.push('source-of-funds-wealth');
      } else if (sourceOfFundsConsistent === 'no') {
        allRequiredDocTypes.push('source-of-funds');
        allRequiredDocTypes.push('source-of-wealth');
      }
      
      // Check for missing required documents
      const missingRequiredDocs = allRequiredDocTypes.filter(docType => !uploadedFiles[docType]);
      
      // If there are missing required documents, show modal
      if (missingRequiredDocs.length > 0) {
        // Get document names for missing documents
        const missingDocNames: string[] = [];
        missingRequiredDocs.forEach(docType => {
          // Find in requiredDocs
          const doc = requiredDocs.find(d => d.type === docType);
          if (doc) {
            missingDocNames.push(doc.name);
          } else {
            // Handle conditional documents
            if (docType === 'license') {
              missingDocNames.push('Business License');
            } else if (docType === 'aml-policy') {
              missingDocNames.push('AML/CTF Policy');
            } else if (docType === 'source-of-funds-wealth') {
              missingDocNames.push('Source of Funds & Source of Wealth');
            } else if (docType === 'source-of-funds') {
              missingDocNames.push('Source of Funds');
            } else if (docType === 'source-of-wealth') {
              missingDocNames.push('Source of Wealth');
            }
          }
        });
        
        setMissingDocsList(missingDocNames);
        setShowMissingDocsModal(true);
        return;
      }
      
      // All required documents are uploaded, proceed normally
      proceedToNextStep();
    }
  };

  const removeFile = (docType: string) => {
    setUploadedFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[docType];
      return newFiles;
    });
  };

  const viewFile = (file: File) => {
    setPreviewFile(file);
    setShowFilePreview(true);
  };

  const removeBulkFile = (index: number) => {
    setBulkUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Jurisdiction configuration
  const jurisdictionConfig: Record<string, {
    registry: string;
    crnLabel: string;
  }> = {
    'Hong Kong': {
      registry: 'Hong Kong Companies Registry',
      crnLabel: 'Company Registration Number (CRN)'
    },
    'Singapore': {
      registry: 'Singapore Accounting and Corporate Regulatory Authority (ACRA)',
      crnLabel: 'Unique Entity Number (UEN)'
    },
    'United Kingdom': {
      registry: 'UK Companies House',
      crnLabel: 'Company Registration Number (CRN)'
    },
    'United States': {
      registry: 'State Business Registry',
      crnLabel: 'Business Registration Number'
    },
    'Australia': {
      registry: 'Australian Securities and Investments Commission (ASIC)',
      crnLabel: 'Australian Company Number (ACN)'
    },
    'Canada': {
      registry: 'Corporations Canada',
      crnLabel: 'Business Number (BN)'
    },
    'Germany': {
      registry: 'Handelsregister (Commercial Register)',
      crnLabel: 'Handelsregisternummer (HRB)'
    },
    'France': {
      registry: 'Registre du Commerce et des Sociétés (RCS)',
      crnLabel: 'Numéro SIREN'
    },
    'Japan': {
      registry: 'Legal Affairs Bureau',
      crnLabel: 'Corporate Number'
    },
    'China': {
      registry: 'State Administration for Industry and Commerce (SAIC)',
      crnLabel: 'Unified Social Credit Code'
    },
    'British Virgin Islands': {
      registry: 'BVI Financial Services Commission',
      crnLabel: 'Company Registration Number (CRN)'
    },
    'Cayman Islands': {
      registry: 'Cayman Islands General Registry',
      crnLabel: 'Company Registration Number (CRN)'
    }
  };

  const currentConfig = jurisdictionConfig[selectedJurisdiction] || jurisdictionConfig['Hong Kong'];

  // Sample data by jurisdiction
  const getSampleCompanyData = (crn: string): CompanyInfo => {
    const sampleData: Record<string, CompanyInfo> = {
      'Hong Kong': {
        companyName: 'ABC Limited',
        crn: crn,
        regDate: '2020-01-15',
        address: 'Room 1234, 12/F, Tower A, Central Plaza, 18 Harbour Road, Wan Chai, Hong Kong'
      },
      'Singapore': {
        companyName: 'ABC Pte. Ltd.',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Business Street, #12-34, Singapore 123456'
      },
      'United Kingdom': {
        companyName: 'ABC Limited',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Business Street, London, SW1A 1AA, United Kingdom'
      },
      'United States': {
        companyName: 'ABC Inc.',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Business Street, Suite 100, New York, NY 10001, USA'
      },
      'Australia': {
        companyName: 'ABC Pty Ltd',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Business Street, Sydney, NSW 2000, Australia'
      },
      'Canada': {
        companyName: 'ABC Inc.',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Business Street, Toronto, ON M5H 2N2, Canada'
      },
      'Germany': {
        companyName: 'ABC GmbH',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Geschäftsstraße, Berlin, 10115, Germany'
      },
      'France': {
        companyName: 'ABC SARL',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 Rue Commerciale, Paris, 75001, France'
      },
      'Japan': {
        companyName: 'ABC株式会社',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 ビジネス通り, 東京, 100-0001, Japan'
      },
      'China': {
        companyName: 'ABC有限公司',
        crn: crn,
        regDate: '2020-01-15',
        address: '123 商业街, 北京, 100000, China'
      },
      'British Virgin Islands': {
        companyName: 'ABC Limited',
        crn: crn,
        regDate: '2020-01-15',
        address: 'P.O. Box 123, Road Town, Tortola, British Virgin Islands'
      },
      'Cayman Islands': {
        companyName: 'ABC Limited',
        crn: crn,
        regDate: '2020-01-15',
        address: 'P.O. Box 123, Grand Cayman, KY1-1234, Cayman Islands'
      }
    };
    return sampleData[selectedJurisdiction] || sampleData['Hong Kong'];
  };

  const handleFetchRegistry = () => {
    if (!crnInput.trim()) {
      alert('Please enter your company registration number');
      return;
    }

    setFetchState('processing');

    // Simulate API call (2-3 seconds)
    setTimeout(() => {
      const data = getSampleCompanyData(crnInput.trim());
      setCompanyInfo(data);
      setFetchState('success');
    }, 2500);
  };

  const handleConfirmCompanyInfo = () => {
    if (!companyInfo) return;

    // Save confirmed data
    localStorage.setItem('companyName', companyInfo.companyName);
    localStorage.setItem('companyCRN', companyInfo.crn);
    localStorage.setItem('companyRegDate', companyInfo.regDate);
    localStorage.setItem('companyAddress', companyInfo.address);
    sessionStorage.setItem('companyConfirmedInSession', 'true');

    setConfirmedCompanyInfo(companyInfo);
    setFetchState('confirmed');
    setCompanyInfo(null);
  };

  const handleEditConfirmedInfo = () => {
    sessionStorage.removeItem('companyConfirmedInSession');
    setConfirmedCompanyInfo(null);
    setFetchState('idle');
    if (confirmedCompanyInfo) {
      setCrnInput(confirmedCompanyInfo.crn);
    }
  };

  const handleEditFetchResult = () => {
    setFetchState('idle');
    setCompanyInfo(null);
    if (companyInfo) {
      setCrnInput(companyInfo.crn);
    }
  };

  // Get privacy-protected address display (only show city/region)
  const getPrivacyAddress = (address: string): string => {
    const addressParts = address.split(',');
    const cityRegion = addressParts[addressParts.length - 1].trim();
    return `***, ***, ${cityRegion}`;
  };

  // Get privacy-protected date display (only show year)
  const getPrivacyDate = (date: string): string => {
    if (!date || date === '-') return '***';
    // Extract year from date (format: YYYY-MM-DD or similar)
    const yearMatch = date.match(/\d{4}/);
    if (yearMatch) {
      return `${yearMatch[0]}-**-**`;
    }
    return '***';
  };

  // Document requirements by jurisdiction
  const documentRequirements: Record<string, Array<{ type: string; name: string; required: boolean }>> = {
    'Hong Kong': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'business-registration', name: 'Business Registration Certificate', required: true },
      { type: 'articles', name: 'Articles of Association', required: true },
      { type: 'nnc1', name: 'Incorporation Form (NNC1)', required: true }
    ],
    'Singapore': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'business-profile', name: 'Business Profile (ACRA)', required: true },
      { type: 'constitution', name: 'Constitution', required: true },
      { type: 'bizfile', name: 'ACRA BizFile', required: true }
    ],
    'United Kingdom': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'memorandum', name: 'Memorandum of Association', required: true },
      { type: 'articles', name: 'Articles of Association', required: true },
      { type: 'companies-house', name: 'Companies House Forms', required: true }
    ],
    'United States': [
      { type: 'articles', name: 'Articles of Incorporation', required: true },
      { type: 'good-standing', name: 'Certificate of Good Standing', required: true },
      { type: 'operating-agreement', name: 'Operating Agreement / Bylaws', required: true },
      { type: 'state-filing', name: 'State Filing Documents', required: true }
    ],
    'Australia': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'asic-extract', name: 'ASIC Company Extract', required: true },
      { type: 'constitution', name: 'Constitution', required: true }
    ],
    'Canada': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'articles', name: 'Articles of Incorporation', required: true },
      { type: 'notice-articles', name: 'Notice of Articles', required: true }
    ],
    'Germany': [
      { type: 'handelsregister', name: 'Handelsregisterauszug (Commercial Register Extract)', required: true },
      { type: 'satzung', name: 'Satzung (Articles of Association)', required: true },
      { type: 'gesellschaftsvertrag', name: 'Gesellschaftsvertrag (Partnership Agreement)', required: true }
    ],
    'France': [
      { type: 'extrait-kbis', name: 'Extrait K-bis (RCS Extract)', required: true },
      { type: 'statuts', name: 'Statuts (Articles of Association)', required: true },
      { type: 'proces-verbal', name: 'Procès-verbal d\'assemblée (Meeting Minutes)', required: true }
    ],
    'Japan': [
      { type: 'registration-certificate', name: '登記簿謄本 (Certificate of Registration)', required: true },
      { type: 'articles', name: '定款 (Articles of Incorporation)', required: true },
      { type: 'seal-certificate', name: '印鑑証明書 (Seal Certificate)', required: true }
    ],
    'China': [
      { type: 'business-license', name: '营业执照 (Business License)', required: true },
      { type: 'articles', name: '公司章程 (Articles of Association)', required: true },
      { type: 'organization-code', name: '组织机构代码证 (Organization Code Certificate)', required: true }
    ],
    'British Virgin Islands': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'memorandum', name: 'Memorandum of Association', required: true },
      { type: 'articles', name: 'Articles of Association', required: true },
      { type: 'register-of-directors', name: 'Register of Directors', required: true },
      { type: 'register-of-members', name: 'Register of Members', required: true }
    ],
    'Cayman Islands': [
      { type: 'certificate', name: 'Certificate of Incorporation', required: true },
      { type: 'memorandum', name: 'Memorandum of Association', required: true },
      { type: 'articles', name: 'Articles of Association', required: true },
      { type: 'register-of-directors', name: 'Register of Directors', required: true },
      { type: 'register-of-members', name: 'Register of Members', required: true }
    ]
  };

  const requiredDocs = documentRequirements[selectedJurisdiction] || documentRequirements['Hong Kong'];

  // AI OCR扫描函数
  const performAIScan = useCallback((files: File[]) => {
    // 使用函数式更新获取最新的uploadedFiles状态
    setUploadedFiles(currentUploadedFiles => {
      const matched: Array<{ file: File; docType: string; docName: string }> = [];
      const unmatched: Array<{ file: File; reason: string }> = [];
      const newUploadedFiles = { ...currentUploadedFiles };
      
      // 获取所有需要的文档类型（包括条件文档）
      const allRequiredDocs: Array<{ type: string; name: string }> = [...requiredDocs];
      
      if (licenseRequired === 'yes') {
        allRequiredDocs.push({ type: 'license', name: 'Business License' });
      }
      if (amlRequired === 'yes') {
        allRequiredDocs.push({ type: 'aml-policy', name: 'AML/CTF Policy' });
      }
      if (sourceOfFundsConsistent === 'yes') {
        allRequiredDocs.push({ type: 'source-of-funds-wealth', name: 'Source of Funds & Source of Wealth' });
      } else if (sourceOfFundsConsistent === 'no') {
        allRequiredDocs.push({ type: 'source-of-funds', name: 'Source of Funds' });
        allRequiredDocs.push({ type: 'source-of-wealth', name: 'Source of Wealth' });
      }
      
      // 模拟AI OCR匹配逻辑
      files.forEach(file => {
        const fileName = file.name.toLowerCase();
        let matchedDoc = null;
        
        // 尝试匹配文档类型
        for (const doc of allRequiredDocs) {
          const docTypeLower = doc.type.toLowerCase();
          const docNameLower = doc.name.toLowerCase();
          
          // 匹配逻辑：检查文件名是否包含文档类型关键词或文档名称关键词
          const isMatch = 
            fileName.includes(docTypeLower) ||
            fileName.includes(docNameLower) ||
            (docTypeLower.includes('certificate') && (fileName.includes('certificate') || fileName.includes('cert') || fileName.includes('incorp'))) ||
            (docTypeLower.includes('business-registration') && (fileName.includes('business') && (fileName.includes('registration') || fileName.includes('register')))) ||
            (docTypeLower.includes('articles') && (fileName.includes('articles') || fileName.includes('article'))) ||
            (docTypeLower.includes('nnc1') && fileName.includes('nnc1')) ||
            (docTypeLower.includes('memorandum') && fileName.includes('memorandum')) ||
            (docTypeLower.includes('license') && (fileName.includes('license') || fileName.includes('licence'))) ||
            (docTypeLower.includes('aml') && (fileName.includes('aml') || fileName.includes('money') || fileName.includes('laundering'))) ||
            (docTypeLower.includes('source') && fileName.includes('source')) ||
            (docTypeLower.includes('fund') && fileName.includes('fund')) ||
            (docTypeLower.includes('wealth') && fileName.includes('wealth'));
          
          if (isMatch) {
            // 检查该文档类型是否已经上传
            if (!currentUploadedFiles[doc.type]) {
              matchedDoc = doc;
              break;
            }
          }
        }
        
        if (matchedDoc) {
          matched.push({
            file: file,
            docType: matchedDoc.type,
            docName: matchedDoc.name
          });
          
          // 自动匹配到对应的清单项
          newUploadedFiles[matchedDoc.type] = file;
          
          // 从批量上传列表中移除
          setBulkUploadedFiles(prev => prev.filter(f => f !== file));
        } else {
          // 检查是否是因为文档类型已存在
          const alreadyExists = allRequiredDocs.some(doc => {
            const docTypeLower = doc.type.toLowerCase();
            const fileNameLower = file.name.toLowerCase();
            return (
              (docTypeLower.includes('certificate') && (fileNameLower.includes('certificate') || fileNameLower.includes('cert'))) ||
              (docTypeLower.includes('business-registration') && (fileNameLower.includes('business') && fileNameLower.includes('registration'))) ||
              (docTypeLower.includes('articles') && fileNameLower.includes('articles'))
            ) && currentUploadedFiles[doc.type];
          });
          
          unmatched.push({
            file: file,
            reason: alreadyExists 
              ? 'This document type has already been uploaded, please delete the uploaded file and try again'
              : 'Unable to identify document type, please manually upload to the corresponding checklist item'
          });
        }
      });
      
      // 设置扫描结果
      setScanResults({ matched, unmatched });
      setAiScanning(false);
      
      return newUploadedFiles;
    });
  }, [requiredDocs, licenseRequired, amlRequired, sourceOfFundsConsistent]);

  // 更新onDrop以使用performAIScan
  const onDropWithScan = useCallback((acceptedFiles: File[]) => {
    setBulkUploadedFiles(prev => [...prev, ...acceptedFiles]);
    
    // 触发AI扫描
    if (acceptedFiles.length > 0) {
      setAiScanning(true);
      setScanResults(null);
      
      // 模拟AI OCR扫描（2-3秒）
      setTimeout(() => {
        performAIScan(acceptedFiles);
      }, 2500);
    }
  }, [performAIScan]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropWithScan,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    multiple: true
  });

  return (
    <main className="flex flex-col gap-8 px-4 sm:px-6 md:px-10 lg:px-20 py-8">
      <div className="w-full" style={{ maxWidth: '1024px', margin: '0 auto' }}>
        {/* Page Header */}
        <div className="flex flex-col gap-4" style={{ width: '100%' }}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-primary">Step 2 of 9: Document Collection</p>
            </div>
            <div className="h-1 w-full rounded-full bg-border-dark">
              <div className="h-1 w-[22%] rounded-full bg-primary transition-all duration-300"></div>
            </div>
          </div>
          <h1 id="page-title" className="text-4xl font-black leading-tight tracking-[-0.033em] text-text-primary" style={{ width: '100%' }}>
            {selectedJurisdiction} Business Documents
          </h1>
          <p className="text-base text-text-secondary leading-relaxed" style={{ width: '100%' }}>
            Our AI will automatically extract information from your documents. Simply upload your files and confirm the extracted data.
          </p>
        </div>

        {/* Automated Verification Card */}
        <Card className="flex flex-col gap-8 p-6 md:p-8" style={{ width: '100%', marginTop: '32px' }}>
          <section className="flex flex-col gap-4" style={{ width: '100%' }}>
            <h2 className="text-[22px] font-bold leading-tight tracking-[-0.015em] text-text-primary">Automated Verification</h2>
            
            {/* Confirmed Company Information (Fixed Display after confirmation) */}
            {fetchState === 'confirmed' && confirmedCompanyInfo && (
              <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary">verified</span>
                  </div>
                  <div className="flex-1 flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-text-primary">Company Information Confirmed</h3>
                      <span className="px-2 py-0.5 text-xs font-medium text-primary bg-primary/20 rounded-full">Verified</span>
                    </div>
                    <div className="flex flex-col gap-2 text-sm bg-card-dark p-4 rounded-lg border border-border-dark">
                      <div className="flex items-center justify-between">
                        <span className="text-text-secondary">Company Name:</span>
                        <span className="text-text-primary font-semibold">{confirmedCompanyInfo.companyName}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-text-secondary">Registration Number:</span>
                        <span className="text-text-primary font-semibold">{confirmedCompanyInfo.crn}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-text-secondary">Registration Date:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-text-primary font-medium">{getPrivacyDate(confirmedCompanyInfo.regDate)}</span>
                          <span className="text-text-secondary text-xs">(Privacy Protected)</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-text-secondary">Registered Address:</span>
                        <div className="flex items-center gap-2 flex-wrap justify-end">
                          <span className="text-text-primary font-medium text-right">
                            {getPrivacyAddress(confirmedCompanyInfo.address)}
                          </span>
                          <span className="text-text-secondary text-xs">(Privacy Protected)</span>
                        </div>
                      </div>
                      <div className="mt-2 pt-2 border-t border-border-dark">
                        <p className="text-xs text-text-secondary leading-relaxed">
                          🔒 Full registration details are stored securely. Complete information will be verified after document upload and AI extraction matching.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleEditConfirmedInfo}
                      className="self-start text-xs text-primary font-medium hover:underline transition-colors"
                    >
                      Edit Company Information
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* AI Auto-fetch Section */}
            {fetchState !== 'confirmed' && (
              <div className="flex flex-col gap-4">
                {/* AI Processing State */}
                {fetchState === 'processing' && (
                  <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary animate-pulse">auto_awesome</span>
                      </div>
                      <p className="text-sm font-medium text-text-primary">
                        AI is fetching company information from {currentConfig.registry}...
                      </p>
                    </div>
                    <div className="w-full h-1 bg-border-dark rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full animate-pulse" 
                        style={{ 
                          animation: 'loading 1.5s ease-in-out infinite',
                          width: '30%'
                        }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* AI Fetch Result */}
                {fetchState === 'success' && companyInfo && (
                  <div className="flex flex-col gap-4 p-6 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary">check_circle</span>
                      </div>
                      <div className="flex-1 flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-text-primary">Company Information Retrieved</h3>
                          <span className="px-2 py-0.5 text-xs font-medium text-primary bg-primary/20 rounded-full">98.5% confidence</span>
                        </div>
                        <div className="flex flex-col gap-3 text-sm bg-card-dark p-4 rounded-lg border border-border-dark">
                          {/* Company Name (Editable) */}
                          <div className="flex flex-col gap-1">
                            <span className="text-text-secondary text-xs">Company Name</span>
                            <input
                              type="text"
                              value={companyInfo.companyName}
                              onChange={(e) => setCompanyInfo({ ...companyInfo, companyName: e.target.value })}
                              className="w-full rounded-lg border border-border-dark bg-background-dark px-3 py-2 text-text-primary text-base font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                            />
                          </div>
                          
                          {/* Registration Number (Editable) */}
                          <div className="flex flex-col gap-1">
                            <span className="text-text-secondary text-xs">Registration Number</span>
                            <input
                              type="text"
                              value={companyInfo.crn}
                              onChange={(e) => setCompanyInfo({ ...companyInfo, crn: e.target.value })}
                              className="w-full rounded-lg border border-border-dark bg-background-dark px-3 py-2 text-text-primary text-base font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                            />
                          </div>
                          
                          {/* Registration Date (Privacy Protected) */}
                          <div className="flex flex-col gap-1">
                            <span className="text-text-secondary text-xs">Registration Date</span>
                            <div className="flex items-center gap-2">
                              <span className="text-text-primary text-base font-medium">{getPrivacyDate(companyInfo.regDate)}</span>
                              <span className="text-text-secondary text-xs">(Privacy Protected)</span>
                            </div>
                          </div>
                          
                          {/* Registered Address (Privacy Protected) */}
                          <div className="flex flex-col gap-1">
                            <span className="text-text-secondary text-xs">Registered Address</span>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-text-primary text-base font-medium">
                                {getPrivacyAddress(companyInfo.address)}
                              </span>
                              <span className="text-text-secondary text-xs">(Privacy Protected)</span>
                            </div>
                            <p className="text-xs text-text-secondary mt-1">
                              🔒 Full address is stored securely but not displayed for privacy protection
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 pt-2 border-t border-border-dark">
                          <p className="text-xs text-text-secondary leading-relaxed mb-2">
                            🔒 Full registration details are stored securely. Complete information will be verified after document upload and AI extraction matching.
                          </p>
                          <p className="text-xs text-text-secondary">
                            💡 Source: {currentConfig.registry}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleConfirmCompanyInfo}
                        className="flex-1 h-10 rounded-lg bg-primary text-background-dark font-semibold text-sm hover:bg-primary/90 transition-colors"
                      >
                        Confirm & Use
                      </button>
                      <button
                        onClick={handleEditFetchResult}
                        className="flex-1 h-10 rounded-lg border border-border-dark text-text-primary font-semibold text-sm hover:bg-white/5 transition-colors"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                )}

                {/* Manual Input (Always visible initially) */}
                {fetchState === 'idle' && (
                  <div className="flex flex-col md:flex-row md:items-end gap-4">
                    <label className="flex flex-col min-w-40 flex-1">
                      <p className="text-text-secondary text-base font-medium leading-normal pb-2">
                        {currentConfig.crnLabel}
                      </p>
                      <input
                        type="text"
                        value={crnInput}
                        onChange={(e) => setCrnInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleFetchRegistry();
                          }
                        }}
                        className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-primary focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-dark bg-card-dark hover:border-primary/50 focus:border-primary h-14 placeholder:text-text-secondary p-[15px] text-base font-normal leading-normal transition-colors"
                        placeholder="Enter your company registration number"
                      />
                    </label>
                    <button
                      onClick={handleFetchRegistry}
                      className="flex items-center justify-center rounded-lg h-14 bg-primary/20 text-primary hover:bg-primary/30 gap-2 text-base font-bold leading-normal tracking-[0.015em] px-6 transition-colors"
                    >
                      <span className="material-symbols-outlined">auto_awesome</span>
                      <span>Fetch from Registry</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </Card>

        {/* License, Compliance & Source of Funds Card - Only show when company info is confirmed */}
        {fetchState === 'confirmed' && (
          <Card className="flex flex-col gap-8 p-6 md:p-8" style={{ width: '100%', marginTop: '32px' }}>
            <section className="flex flex-col gap-4" style={{ width: '100%' }}>
              <h2 className="text-[22px] font-bold leading-tight tracking-[-0.015em] text-text-primary">License, Compliance & Source of Funds</h2>
              <p className="text-sm text-text-secondary">Please answer the following questions to determine if additional documents are required.</p>
              
              <div className="flex flex-col gap-6 p-6 rounded-lg bg-card-dark border border-border-dark">
                {/* Question 1: License Required */}
                <div className="flex flex-col gap-3">
                  <label className="text-base font-semibold text-text-primary">
                    Does your company require a license to operate?
                  </label>
                  <div className="flex gap-3">
                    <label 
                      className={`group flex items-center gap-3 cursor-pointer px-4 py-2.5 rounded-lg border transition-all duration-300 ease-in-out ${
                        licenseRequired === 'yes'
                          ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/20'
                          : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="license-required"
                          value="yes"
                          checked={licenseRequired === 'yes'}
                          onChange={() => setLicenseRequired('yes')}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out flex items-center justify-center ${
                          licenseRequired === 'yes'
                            ? 'border-primary bg-primary/20 shadow-sm shadow-primary/30'
                            : 'border-border-dark bg-transparent group-hover:border-primary/30'
                        }`}>
                          {licenseRequired === 'yes' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-radio-check" />
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        licenseRequired === 'yes' ? 'text-primary' : 'text-text-primary'
                      }`}>Yes</span>
                    </label>
                    <label 
                      className={`group flex items-center gap-3 cursor-pointer px-4 py-2.5 rounded-lg border transition-all duration-300 ease-in-out ${
                        licenseRequired === 'no'
                          ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/20'
                          : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="license-required"
                          value="no"
                          checked={licenseRequired === 'no'}
                          onChange={() => setLicenseRequired('no')}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out flex items-center justify-center ${
                          licenseRequired === 'no'
                            ? 'border-primary bg-primary/20 shadow-sm shadow-primary/30'
                            : 'border-border-dark bg-transparent group-hover:border-primary/30'
                        }`}>
                          {licenseRequired === 'no' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-radio-check" />
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        licenseRequired === 'no' ? 'text-primary' : 'text-text-primary'
                      }`}>No</span>
                    </label>
                  </div>
                </div>

                {/* Question 2: AML Obligations */}
                <div className="flex flex-col gap-3">
                  <label className="text-base font-semibold text-text-primary">
                    Does your company have Anti-Money Laundering (AML) obligations?
                  </label>
                  <div className="flex gap-3">
                    <label 
                      className={`group flex items-center gap-3 cursor-pointer px-4 py-2.5 rounded-lg border transition-all duration-300 ease-in-out ${
                        amlRequired === 'yes'
                          ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/20'
                          : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="aml-obligations"
                          value="yes"
                          checked={amlRequired === 'yes'}
                          onChange={() => setAmlRequired('yes')}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out flex items-center justify-center ${
                          amlRequired === 'yes'
                            ? 'border-primary bg-primary/20 shadow-sm shadow-primary/30'
                            : 'border-border-dark bg-transparent group-hover:border-primary/30'
                        }`}>
                          {amlRequired === 'yes' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-radio-check" />
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        amlRequired === 'yes' ? 'text-primary' : 'text-text-primary'
                      }`}>Yes</span>
                    </label>
                    <label 
                      className={`group flex items-center gap-3 cursor-pointer px-4 py-2.5 rounded-lg border transition-all duration-300 ease-in-out ${
                        amlRequired === 'no'
                          ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/20'
                          : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="aml-obligations"
                          value="no"
                          checked={amlRequired === 'no'}
                          onChange={() => setAmlRequired('no')}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out flex items-center justify-center ${
                          amlRequired === 'no'
                            ? 'border-primary bg-primary/20 shadow-sm shadow-primary/30'
                            : 'border-border-dark bg-transparent group-hover:border-primary/30'
                        }`}>
                          {amlRequired === 'no' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-radio-check" />
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        amlRequired === 'no' ? 'text-primary' : 'text-text-primary'
                      }`}>No</span>
                    </label>
                  </div>
                </div>

                {/* Question 3: Source of Funds & Wealth Consistency */}
                <div className="flex flex-col gap-3">
                  <label className="text-base font-semibold text-text-primary">
                    Are your source of funds and source of wealth consistent?
                  </label>
                  <div className="flex gap-3">
                    <label 
                      className={`group flex items-center gap-3 cursor-pointer px-4 py-2.5 rounded-lg border transition-all duration-300 ease-in-out ${
                        sourceOfFundsConsistent === 'yes'
                          ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/20'
                          : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="source-of-funds-consistent"
                          value="yes"
                          checked={sourceOfFundsConsistent === 'yes'}
                          onChange={() => setSourceOfFundsConsistent('yes')}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out flex items-center justify-center ${
                          sourceOfFundsConsistent === 'yes'
                            ? 'border-primary bg-primary/20 shadow-sm shadow-primary/30'
                            : 'border-border-dark bg-transparent group-hover:border-primary/30'
                        }`}>
                          {sourceOfFundsConsistent === 'yes' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-radio-check" />
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        sourceOfFundsConsistent === 'yes' ? 'text-primary' : 'text-text-primary'
                      }`}>Yes</span>
                    </label>
                    <label 
                      className={`group flex items-center gap-3 cursor-pointer px-4 py-2.5 rounded-lg border transition-all duration-300 ease-in-out ${
                        sourceOfFundsConsistent === 'no'
                          ? 'bg-primary/10 border-primary text-primary shadow-lg shadow-primary/20'
                          : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                      }`}
                    >
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="source-of-funds-consistent"
                          value="no"
                          checked={sourceOfFundsConsistent === 'no'}
                          onChange={() => setSourceOfFundsConsistent('no')}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 transition-all duration-300 ease-in-out flex items-center justify-center ${
                          sourceOfFundsConsistent === 'no'
                            ? 'border-primary bg-primary/20 shadow-sm shadow-primary/30'
                            : 'border-border-dark bg-transparent group-hover:border-primary/30'
                        }`}>
                          {sourceOfFundsConsistent === 'no' && (
                            <div className="w-2.5 h-2.5 rounded-full bg-primary animate-radio-check" />
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-medium transition-colors duration-300 ${
                        sourceOfFundsConsistent === 'no' ? 'text-primary' : 'text-text-primary'
                      }`}>No</span>
                    </label>
                  </div>
                  {/* Help text for source of funds/wealth documents */}
                  {(sourceOfFundsConsistent === 'yes' || sourceOfFundsConsistent === 'no') && (
                    <div className="mt-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <p className="text-xs font-semibold text-text-primary mb-2">📄 Acceptable documents include:</p>
                      <ul className="text-xs text-text-secondary space-y-1 list-disc list-inside">
                        <li>Bank statements (last 3 months)</li>
                        <li>Investment portfolio statements</li>
                        <li>Salary certificates or employment contracts</li>
                        <li>Business income statements</li>
                        <li>Property sale agreements</li>
                        <li>Inheritance documents</li>
                        <li>Gift declarations</li>
                        <li>Loan agreements</li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </Card>
        )}

        {/* Main Content Card */}
        <Card className="flex flex-col gap-8 p-6 md:p-8" style={{ width: '100%', marginTop: '32px' }}>
          {/* Document Upload Section */}
          <section className="flex flex-col gap-4" style={{ width: '100%' }}>
            <h2 className="text-[22px] font-bold leading-tight tracking-[-0.015em] text-text-primary">Upload Checklist</h2>
            <p className="text-sm text-text-secondary" style={{ width: '100%' }}>Our AI will automatically extract information from your documents. Upload all required documents to continue.</p>
            
            <div className="flex flex-col gap-4" style={{ width: '100%' }}>
              {/* Document Upload Area */}
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-primary bg-primary/10'
                    : 'border-border-dark hover:border-primary/50'
                }`}
                style={{ width: '100%' }}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-4">
                  <span className="material-symbols-outlined text-6xl text-text-secondary">
                    cloud_upload
                  </span>
                  {isDragActive ? (
                    <p className="text-text-primary font-medium">Drop files here...</p>
                  ) : (
                    <>
                      <p className="text-text-primary font-medium">
                        Drag & drop files here, or click to select
                      </p>
                      <p className="text-sm text-text-secondary">
                        Supported formats: PDF, PNG, JPG (Max 10MB per file)
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* AI Scanning Status */}
              {aiScanning && (
                <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20 mt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary animate-pulse">auto_awesome</span>
                    </div>
                    <p className="text-sm font-medium text-text-primary">
                      AI is scanning uploaded files using OCR technology...
                    </p>
                  </div>
                  <div className="w-full h-1 bg-border-dark rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full" 
                      style={{ 
                        animation: 'loading 1.5s ease-in-out infinite',
                        width: '30%'
                      }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Scan Results */}
              {scanResults && (() => {
                // 计算材料清单总共需要的文件数量
                let totalRequiredDocs = requiredDocs.length;
                if (licenseRequired === 'yes') totalRequiredDocs++;
                if (amlRequired === 'yes') totalRequiredDocs++;
                if (sourceOfFundsConsistent === 'yes') {
                  totalRequiredDocs++;
                } else if (sourceOfFundsConsistent === 'no') {
                  totalRequiredDocs += 2;
                }
                
                const matchedCount = scanResults.matched.length;
                return (
                  <div className="flex flex-col gap-3 mt-4">
                    {/* Matched Files */}
                    {scanResults.matched.length > 0 && (
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="material-symbols-outlined text-primary">auto_awesome</span>
                          <p className="text-sm font-semibold text-text-primary">
                            {matchedCount}/{totalRequiredDocs} files automatically identified and matched
                          </p>
                        </div>
                        <div className="space-y-2">
                          {scanResults.matched.map((match, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              <span className="material-symbols-outlined text-primary text-base">verified</span>
                              <span className="text-text-primary">{match.file.name}</span>
                              <span className="text-text-secondary">→</span>
                              <span className="text-primary font-medium">{match.docName}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Unmatched Files */}
                    {scanResults.unmatched.length > 0 && (
                      <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="material-symbols-outlined text-warning">warning</span>
                          <p className="text-sm font-semibold text-text-primary">
                            {scanResults.unmatched.length} file(s) could not be automatically matched
                          </p>
                        </div>
                        <div className="space-y-3">
                          {scanResults.unmatched.map((unmatch, index) => (
                            <div key={index} className="flex flex-col gap-1 p-3 rounded-lg bg-card-dark border border-border-dark">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-warning text-base">info</span>
                                <span className="text-sm text-text-primary font-medium">{unmatch.file.name}</span>
                              </div>
                              <p className="text-xs text-text-secondary ml-7">{unmatch.reason}</p>
                              <p className="text-xs text-primary ml-7 mt-1">
                                💡 Please manually upload this file to the corresponding document item in the checklist below.
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Bulk Uploaded Files List - Display below upload area */}
              {bulkUploadedFiles.length > 0 && !aiScanning && (
                <div className="flex flex-col gap-3 mt-4" style={{ width: '100%' }}>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold text-text-primary">Uploaded Files (Not Auto-Matched):</h3>
                    <p className="text-xs text-text-secondary">
                      These files were uploaded but could not be automatically matched to the document checklist below. Please manually upload them to the corresponding checklist items.
                    </p>
                  </div>
                  <div className="space-y-2" style={{ width: '100%' }}>
                    {bulkUploadedFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark"
                        style={{ width: '100%' }}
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
                          onClick={() => removeBulkFile(index)}
                          className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                        >
                          <span className="material-symbols-outlined">close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Required Documents List */}
              <div className="flex flex-col gap-4" style={{ width: '100%' }}>
                {requiredDocs.map((doc, index) => {
                  const uploadedFile = uploadedFiles[doc.type];
                  const isUploaded = !!uploadedFile;
                  const docNumber = index + 1;
                  return (
                    <div
                      key={doc.type}
                      className={`document-item flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                        isUploaded
                          ? 'bg-primary/10 border-primary/20'
                          : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                      }`}
                      data-doc-type={doc.type}
                      style={{ width: '100%' }}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1" style={{ minWidth: '0' }}>
                          <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                            <span className="material-symbols-outlined">description</span>
                          </div>
                          <div className="flex flex-col" style={{ minWidth: '0', flex: '1' }}>
                            <p className="text-text-primary text-base font-medium leading-normal" style={{ width: '100%' }}>
                              <span className="text-primary font-semibold mr-2">{docNumber}.</span>
                              {doc.name}
                            </p>
                            <p className="text-text-secondary text-xs">{doc.required ? 'Required' : 'Optional'}</p>
                          </div>
                        </div>
                        {!isUploaded && (
                          <button
                            onClick={() => {
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = '.pdf,.jpg,.jpeg,.png';
                              input.onchange = (e: Event) => {
                                const target = e.target as HTMLInputElement;
                                const file = target.files?.[0];
                                if (file) {
                                  setUploadedFiles(prev => ({ ...prev, [doc.type]: file }));
                                }
                              };
                              input.click();
                            }}
                            className="document-upload-btn flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
                            data-doc-type={doc.type}
                          >
                            <span className="material-symbols-outlined">upload_file</span>
                            <span>Upload</span>
                          </button>
                        )}
                        {isUploaded && (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="material-symbols-outlined text-primary">check_circle</span>
                            <span className="text-sm text-primary font-medium">Uploaded</span>
                          </div>
                        )}
                      </div>
                      {isUploaded && uploadedFile && (
                        <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
                          <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                            <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                              description
                            </span>
                            <span 
                              className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                              onClick={() => viewFile(uploadedFile)}
                            >
                              {uploadedFile.name}
                            </span>
                            <span className="text-xs text-text-secondary whitespace-nowrap">
                              ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </div>
                          <button
                            onClick={() => removeFile(doc.type)}
                            className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                          >
                            <span className="material-symbols-outlined">close</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* License & AML Documents (conditionally shown) */}
              {(licenseRequired === 'yes' || amlRequired === 'yes') && (() => {
                const baseNumber = requiredDocs.length;
                return (
                  <div className="flex flex-col gap-4">
                    {/* License (Conditional) */}
                    {licenseRequired === 'yes' && (() => {
                      const uploadedFile = uploadedFiles['license'];
                      const isLicenseUploaded = !!uploadedFile;
                      const docNumber = baseNumber + 1;
                      return (
                        <div 
                          className={`document-item flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                            isLicenseUploaded
                              ? 'bg-primary/10 border-primary/20'
                              : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                          }`}
                          data-doc-type="license"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                                <span className="material-symbols-outlined">description</span>
                              </div>
                              <div className="flex flex-col min-w-0 flex-1">
                                <p className="text-text-primary text-base font-medium leading-normal">
                                  <span className="text-primary font-semibold mr-2">{docNumber}.</span>
                                  Business License
                                </p>
                                <p className="text-text-secondary text-xs">Required</p>
                              </div>
                            </div>
                          {!isLicenseUploaded && (
                            <button
                              onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.accept = '.pdf,.jpg,.jpeg,.png';
                                input.onchange = (e: Event) => {
                                  const target = e.target as HTMLInputElement;
                                  const file = target.files?.[0];
                                  if (file) {
                                    setUploadedFiles(prev => ({ ...prev, 'license': file }));
                                  }
                                };
                                input.click();
                              }}
                              className="document-upload-btn flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
                              data-doc-type="license"
                            >
                              <span className="material-symbols-outlined">upload_file</span>
                              <span>Upload</span>
                            </button>
                          )}
                          {isLicenseUploaded && (
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="material-symbols-outlined text-primary">check_circle</span>
                              <span className="text-sm text-primary font-medium">Uploaded</span>
                            </div>
                          )}
                        </div>
                        {isLicenseUploaded && uploadedFile && (
                          <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
                            <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                              <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                description
                              </span>
                              <span 
                                className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                onClick={() => viewFile(uploadedFile)}
                              >
                                {uploadedFile.name}
                              </span>
                              <span className="text-xs text-text-secondary whitespace-nowrap">
                                ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            </div>
                            <button
                              onClick={() => removeFile('license')}
                              className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                            >
                              <span className="material-symbols-outlined">close</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                    {/* AML/CTF Policy (Conditional) */}
                    {amlRequired === 'yes' && (() => {
                      const uploadedFile = uploadedFiles['aml-policy'];
                      const isAmlUploaded = !!uploadedFile;
                      const docNumber = baseNumber + (licenseRequired === 'yes' ? 2 : 1);
                      return (
                        <div 
                          className={`document-item flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                            isAmlUploaded
                              ? 'bg-primary/10 border-primary/20'
                              : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                          }`}
                          data-doc-type="aml-policy"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                                <span className="material-symbols-outlined">description</span>
                              </div>
                              <div className="flex flex-col min-w-0 flex-1">
                                <p className="text-text-primary text-base font-medium leading-normal">
                                  <span className="text-primary font-semibold mr-2">{docNumber}.</span>
                                  AML/CTF Policy
                                </p>
                                <p className="text-text-secondary text-xs">Required</p>
                              </div>
                            </div>
                          {!isAmlUploaded && (
                            <button
                              onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'file';
                                input.accept = '.pdf,.jpg,.jpeg,.png';
                                input.onchange = (e: Event) => {
                                  const target = e.target as HTMLInputElement;
                                  const file = target.files?.[0];
                                  if (file) {
                                    setUploadedFiles(prev => ({ ...prev, 'aml-policy': file }));
                                  }
                                };
                                input.click();
                              }}
                              className="document-upload-btn flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
                              data-doc-type="aml-policy"
                            >
                              <span className="material-symbols-outlined">upload_file</span>
                              <span>Upload</span>
                            </button>
                          )}
                          {isAmlUploaded && (
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="material-symbols-outlined text-primary">check_circle</span>
                              <span className="text-sm text-primary font-medium">Uploaded</span>
                            </div>
                          )}
                        </div>
                        {isAmlUploaded && uploadedFile && (
                          <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
                            <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                              <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                description
                              </span>
                              <span 
                                className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                onClick={() => viewFile(uploadedFile)}
                              >
                                {uploadedFile.name}
                              </span>
                              <span className="text-xs text-text-secondary whitespace-nowrap">
                                ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                              </span>
                            </div>
                            <button
                              onClick={() => removeFile('aml-policy')}
                              className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                            >
                              <span className="material-symbols-outlined">close</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  </div>
                );
              })()}

              {/* Source of Funds & Wealth Documents (conditionally shown) */}
              {sourceOfFundsConsistent !== null && (() => {
                // Calculate starting number for source of funds documents
                let sourceDocIndex = requiredDocs.length;
                if (licenseRequired === 'yes') sourceDocIndex++;
                if (amlRequired === 'yes') sourceDocIndex++;
                
                return (
                  <div className="flex flex-col gap-4">
                    {sourceOfFundsConsistent === 'yes' ? (
                      // Single upload for both source of funds and wealth
                      (() => {
                        const uploadedFile = uploadedFiles['source-of-funds-wealth'];
                        const isSourceUploaded = !!uploadedFile;
                        const docNumber = sourceDocIndex + 1;
                        return (
                          <div 
                            className={`document-item flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                              isSourceUploaded
                                ? 'bg-primary/10 border-primary/20'
                                : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                            }`}
                            data-doc-type="source-of-funds-wealth"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex items-center gap-4 flex-1 min-w-0">
                                <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                                  <span className="material-symbols-outlined">description</span>
                                </div>
                                <div className="flex flex-col min-w-0 flex-1">
                                  <p className="text-text-primary text-base font-medium leading-normal">
                                    <span className="text-primary font-semibold mr-2">{docNumber}.</span>
                                    Source of Funds & Source of Wealth
                                  </p>
                                  <p className="text-text-secondary text-xs">Required</p>
                                </div>
                              </div>
                            {!isSourceUploaded && (
                              <button
                                onClick={() => {
                                  const input = document.createElement('input');
                                  input.type = 'file';
                                  input.accept = '.pdf,.jpg,.jpeg,.png';
                                  input.onchange = (e: any) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      setUploadedFiles(prev => ({ ...prev, 'source-of-funds-wealth': file }));
                                    }
                                  };
                                  input.click();
                                }}
                                className="document-upload-btn flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
                                data-doc-type="source-of-funds-wealth"
                              >
                                <span className="material-symbols-outlined">upload_file</span>
                                <span>Upload</span>
                              </button>
                            )}
                            {isSourceUploaded && (
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <span className="material-symbols-outlined text-primary">check_circle</span>
                                <span className="text-sm text-primary font-medium">Uploaded</span>
                              </div>
                            )}
                          </div>
                          {isSourceUploaded && uploadedFile && (
                            <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
                              <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                                <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                  description
                                </span>
                                <span 
                                  className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                  onClick={() => viewFile(uploadedFile)}
                                >
                                  {uploadedFile.name}
                                </span>
                                <span className="text-xs text-text-secondary whitespace-nowrap">
                                  ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                                </span>
                              </div>
                              <button
                                onClick={() => removeFile('source-of-funds-wealth')}
                                className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                              >
                                <span className="material-symbols-outlined">close</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()
                    ) : (
                      // Separate uploads for source of funds and source of wealth
                      <>
                        {(() => {
                          const uploadedFile = uploadedFiles['source-of-funds'];
                          const isSourceOfFundsUploaded = !!uploadedFile;
                          const docNumber = sourceDocIndex + 1;
                          return (
                            <div 
                              className={`document-item flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                                isSourceOfFundsUploaded
                                  ? 'bg-primary/10 border-primary/20'
                                  : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                              }`}
                              data-doc-type="source-of-funds"
                            >
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                  <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                                    <span className="material-symbols-outlined">description</span>
                                  </div>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <p className="text-text-primary text-base font-medium leading-normal">
                                      <span className="text-primary font-semibold mr-2">{docNumber}.</span>
                                      Source of Funds
                                    </p>
                                    <p className="text-text-secondary text-xs">Required</p>
                                  </div>
                                </div>
                              {!isSourceOfFundsUploaded && (
                                <button
                                  onClick={() => {
                                    const input = document.createElement('input');
                                    input.type = 'file';
                                    input.accept = '.pdf,.jpg,.jpeg,.png';
                                    input.onchange = (e: any) => {
                                      const file = e.target.files[0];
                                      if (file) {
                                        setUploadedFiles(prev => ({ ...prev, 'source-of-funds': file }));
                                      }
                                    };
                                    input.click();
                                  }}
                                  className="document-upload-btn flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
                                  data-doc-type="source-of-funds"
                                >
                                  <span className="material-symbols-outlined">upload_file</span>
                                  <span>Upload</span>
                                </button>
                              )}
                              {isSourceOfFundsUploaded && (
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className="material-symbols-outlined text-primary">check_circle</span>
                                  <span className="text-sm text-primary font-medium">Uploaded</span>
                                </div>
                              )}
                            </div>
                            {isSourceOfFundsUploaded && uploadedFile && (
                              <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
                                <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                                  <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                    description
                                  </span>
                                  <span 
                                    className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                    onClick={() => viewFile(uploadedFile)}
                                  >
                                    {uploadedFile.name}
                                  </span>
                                  <span className="text-xs text-text-secondary whitespace-nowrap">
                                    ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                                  </span>
                                </div>
                                <button
                                  onClick={() => removeFile('source-of-funds')}
                                  className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                                >
                                  <span className="material-symbols-outlined">close</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                        {(() => {
                          const uploadedFile = uploadedFiles['source-of-wealth'];
                          const isSourceOfWealthUploaded = !!uploadedFile;
                          const docNumber = sourceDocIndex + 2;
                          return (
                            <div 
                              className={`document-item flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                                isSourceOfWealthUploaded
                                  ? 'bg-primary/10 border-primary/20'
                                  : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                              }`}
                              data-doc-type="source-of-wealth"
                            >
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                  <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                                    <span className="material-symbols-outlined">description</span>
                                  </div>
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <p className="text-text-primary text-base font-medium leading-normal">
                                      <span className="text-primary font-semibold mr-2">{docNumber}.</span>
                                      Source of Wealth
                                    </p>
                                    <p className="text-text-secondary text-xs">Required</p>
                                  </div>
                                </div>
                              {!isSourceOfWealthUploaded && (
                                <button
                                  onClick={() => {
                                    const input = document.createElement('input');
                                    input.type = 'file';
                                    input.accept = '.pdf,.jpg,.jpeg,.png';
                                    input.onchange = (e: any) => {
                                      const file = e.target.files[0];
                                      if (file) {
                                        setUploadedFiles(prev => ({ ...prev, 'source-of-wealth': file }));
                                      }
                                    };
                                    input.click();
                                  }}
                                  className="document-upload-btn flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
                                  data-doc-type="source-of-wealth"
                                >
                                  <span className="material-symbols-outlined">upload_file</span>
                                  <span>Upload</span>
                                </button>
                              )}
                              {isSourceOfWealthUploaded && (
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <span className="material-symbols-outlined text-primary">check_circle</span>
                                  <span className="text-sm text-primary font-medium">Uploaded</span>
                                </div>
                              )}
                            </div>
                            {isSourceOfWealthUploaded && uploadedFile && (
                              <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
                                <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
                                    <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                                      description
                                    </span>
                                    <span 
                                      className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
                                      onClick={() => viewFile(uploadedFile)}
                                    >
                                      {uploadedFile.name}
                                    </span>
                                    <span className="text-xs text-text-secondary whitespace-nowrap">
                                      ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => removeFile('source-of-wealth')}
                                  className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
                                >
                                  <span className="material-symbols-outlined">close</span>
                                </button>
                              </div>
                            )}
                          </div>
                          );
                        })()}
                      </>
                    )}
                  </div>
                );
              })()}

            </div>
          </section>
        </Card>

        {/* Missing Documents Modal */}
        {showMissingDocsModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card-dark rounded-lg border border-border-dark max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-warning text-2xl flex-shrink-0">warning</span>
                <h3 className="text-xl font-bold text-text-primary">
                  Missing Required Documents ({missingDocsList.length} {missingDocsList.length === 1 ? 'file' : 'files'})
                </h3>
              </div>
              <div className="flex flex-col gap-4">
                <p className="text-base font-semibold text-text-primary">
                  The following required documents are still missing:
                </p>
                <div className="bg-warning/10 border-2 border-warning/30 rounded-lg p-4">
                  <ul className="flex flex-col gap-3">
                    {missingDocsList.map((name, index) => (
                      <li key={index} className="flex items-center gap-4 whitespace-normal">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-warning text-background-dark font-bold text-base flex-shrink-0">
                          {index + 1}
                        </div>
                        <span className="text-base font-semibold text-warning flex-1">{name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="text-base text-text-secondary leading-relaxed whitespace-normal">
                Your onboarding process will continue, but please submit the complete required documents as soon as possible to avoid delays in compliance review.
              </p>
              <div className="flex gap-3 justify-end flex-shrink-0 pt-2">
                <button
                  onClick={() => setShowMissingDocsModal(false)}
                  className="px-6 py-2.5 rounded-lg border border-border-dark text-text-primary hover:bg-white/5 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowMissingDocsModal(false);
                    proceedToNextStep();
                  }}
                  className="px-6 py-2.5 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                  Continue Anyway
                </button>
              </div>
            </div>
          </div>
        )}

        {/* File Preview Modal */}
        {showFilePreview && previewFile && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-card-dark rounded-lg border border-border-dark max-w-5xl w-full max-h-[90vh] flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border-dark">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="material-symbols-outlined text-text-secondary">description</span>
                  <h3 className="text-lg font-semibold text-text-primary truncate">{previewFile.name}</h3>
                  <span className="text-xs text-text-secondary whitespace-nowrap">
                    ({(previewFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowFilePreview(false);
                    setPreviewFile(null);
                  }}
                  className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0 ml-4"
                >
                  <span className="material-symbols-outlined text-2xl">close</span>
                </button>
              </div>
              
              {/* Preview Content */}
              <div className="flex-1 overflow-auto p-4">
                {previewFile.type.startsWith('image/') ? (
                  // Image preview
                  <div className="flex items-center justify-center min-h-[400px]">
                    <img 
                      src={URL.createObjectURL(previewFile)} 
                      alt={previewFile.name}
                      className="max-w-full max-h-[70vh] object-contain"
                    />
                  </div>
                ) : previewFile.type === 'application/pdf' ? (
                  // PDF preview
                  <div className="w-full h-full min-h-[600px]">
                    <iframe
                      src={URL.createObjectURL(previewFile)}
                      className="w-full h-full min-h-[600px] border-0 rounded-lg"
                      title={previewFile.name}
                    />
                  </div>
                ) : (
                  // Other file types - show download option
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

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row-reverse items-center justify-between gap-4" style={{ width: '100%', marginTop: '32px' }}>
          <button
            onClick={handleContinue}
            disabled={Object.keys(uploadedFiles).length === 0 && bulkUploadedFiles.length === 0}
            className="btn-nav-forward flex w-full sm:w-auto items-center justify-center rounded-lg h-14 bg-primary text-background-dark hover:bg-primary/90 gap-2 text-base font-bold leading-normal tracking-[0.015em] px-8 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Validate Documents</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
          <button
            onClick={() => window.location.href = '/step1'}
            className="btn-nav-back flex w-full sm:w-auto items-center justify-center rounded-lg h-14 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-white gap-2 text-base font-bold leading-normal tracking-[0.015em] px-8 transition-colors"
          >
            <span>Save Draft & Return</span>
          </button>
        </div>
      </div>
    </main>
  );
}
