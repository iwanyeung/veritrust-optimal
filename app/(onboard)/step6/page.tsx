'use client';

import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/shared/Card';
import { useDropzone } from 'react-dropzone';

interface UBO {
  name: string;
  ownership: number;
  type: 'individual' | 'company';
  jurisdiction?: string;
  level?: number;
  email?: string;
  documents?: {
    passport?: File;
    addressProof?: File;
    nationalId?: File;
  };
  livenessStatus?: 'pending' | 'link-sent' | 'completed';
  status?: 'pending' | 'documents-uploaded' | 'liveness-completed';
  lastLinkSentAt?: string; // ISO 8601 格式的时间字符串
  lastLinkSentTo?: string; // 上次发送到的邮箱地址
}

export default function Step6Page() {
  const [ubos, setUbos] = useState<UBO[]>([]);
  const [emailInputs, setEmailInputs] = useState<Record<number, string>>({});
  const [uploadingDoc, setUploadingDoc] = useState<{ uboIndex: number; docType: string } | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [showFilePreview, setShowFilePreview] = useState<boolean>(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [showAddressProofTooltip, setShowAddressProofTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLButtonElement>(null);
  const [showResendConfirm, setShowResendConfirm] = useState(false);
  const [resendConfirmData, setResendConfirmData] = useState<{
    uboIndex: number;
    previousEmail: string;
    previousTime: string;
    newEmail: string;
  } | null>(null);

  useEffect(() => {
    // Load UBOs from Step 3
    const savedOwnershipStructure = localStorage.getItem('ownershipStructure');
    const savedUBOs = localStorage.getItem('ubos');
    
    let loadedUBOs: UBO[] = [];
    
    if (savedOwnershipStructure) {
      try {
        const structure = JSON.parse(savedOwnershipStructure);
        // Get level 2 UBOs (individuals who need verification)
        if (structure.level2 && Array.isArray(structure.level2)) {
          loadedUBOs = structure.level2
            .filter((ubo: any) => ubo.type === 'individual')
            .map((ubo: any) => ({
              name: ubo.name || 'Unknown',
              ownership: ubo.ownership || 0,
              type: 'individual' as const,
              jurisdiction: ubo.jurisdiction,
              level: 2,
              status: 'pending' as const,
              livenessStatus: 'pending' as const,
              documents: {}
            }));
        }
      } catch (e) {
        console.error('Error parsing ownership structure:', e);
      }
    }
    
    // Fallback to old format
    if (loadedUBOs.length === 0 && savedUBOs) {
      try {
        const ubosData = JSON.parse(savedUBOs);
        loadedUBOs = ubosData
          .filter((ubo: any) => ubo.type === 'individual')
          .map((ubo: any) => ({
            name: ubo.name || 'Unknown',
            ownership: ubo.ownership || 0,
            type: 'individual' as const,
            jurisdiction: ubo.jurisdiction,
            status: 'pending' as const,
            livenessStatus: 'pending' as const,
            documents: {}
          }));
      } catch (e) {
        console.error('Error parsing UBOs:', e);
      }
    }
    
    // If still no UBOs, use default data for demo
    if (loadedUBOs.length === 0) {
      loadedUBOs = [
        { name: 'James Wilson', ownership: 60, type: 'individual', status: 'pending', livenessStatus: 'pending', documents: {} },
        { name: 'Charlotte Evans', ownership: 25, type: 'individual', status: 'documents-uploaded', livenessStatus: 'link-sent', email: 'charlotte.e@example.com', documents: { passport: { name: 'passport.pdf' } as any, addressProof: { name: 'utility_bill.pdf' } as any, nationalId: { name: 'national_id.jpg' } as any } },
        { name: 'Thomas Davies', ownership: 15, type: 'individual', status: 'liveness-completed', livenessStatus: 'completed', email: 'thomas.davies@example.com', documents: { passport: { name: 'passport_td.pdf' } as any, addressProof: { name: 'bank_statement.pdf' } as any, nationalId: { name: 'id_card.png' } as any } }
      ];
    }
    
    setUbos(loadedUBOs);
    
    // Load saved email inputs
    const savedEmails = localStorage.getItem('uboEmails');
    if (savedEmails) {
      try {
        setEmailInputs(JSON.parse(savedEmails));
      } catch (e) {
        console.error('Error parsing saved emails:', e);
      }
    }
    
    // Clear user-uploaded documents on page load/refresh for demo purposes
    // This ensures new uploads are cleared while keeping demo data intact
    localStorage.removeItem('uboDocuments');
  }, []);

  const handleFileUpload = (uboIndex: number, docType: 'passport' | 'addressProof' | 'nationalId', file: File) => {
    setUbos(prev => {
      const updated = [...prev];
      updated[uboIndex] = {
        ...updated[uboIndex],
        documents: {
          ...updated[uboIndex].documents,
          [docType]: file
        },
        status: updated[uboIndex].documents?.passport && updated[uboIndex].documents?.addressProof && updated[uboIndex].documents?.nationalId
          ? 'documents-uploaded'
          : 'pending'
      };
      return updated;
    });
    
    setUploadingDoc(null);
    
    // Note: Documents are not saved to localStorage to allow demo reset on refresh
    // Remove this comment and uncomment below if you want to persist uploads
    // const documents = ubos.map((ubo, idx) => idx === uboIndex ? {
    //   ...ubo.documents,
    //   [docType]: { name: file.name, size: file.size }
    // } : ubo.documents);
    // localStorage.setItem('uboDocuments', JSON.stringify(documents));
  };

  const handleRemoveFile = (uboIndex: number, docType: 'passport' | 'addressProof' | 'nationalId') => {
    setUbos(prev => {
      const updated = [...prev];
      updated[uboIndex] = {
        ...updated[uboIndex],
        documents: {
          ...updated[uboIndex].documents,
          [docType]: undefined
        },
        status: 'pending'
      };
      return updated;
    });
    
    // Note: Documents are not saved to localStorage to allow demo reset on refresh
    // Remove this comment and uncomment below if you want to persist deletions
    // const documents = ubos.map((ubo, idx) => idx === uboIndex ? {
    //   ...ubo.documents,
    //   [docType]: undefined
    // } : ubo.documents);
    // localStorage.setItem('uboDocuments', JSON.stringify(documents));
  };

  const handleEmailChange = (uboIndex: number, email: string) => {
    setEmailInputs(prev => ({
      ...prev,
      [uboIndex]: email
    }));
    localStorage.setItem('uboEmails', JSON.stringify({
      ...emailInputs,
      [uboIndex]: email
    }));
  };

  const formatDateTime = (isoString: string): string => {
    const date = new Date(isoString);
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    };
    return date.toLocaleString('en-US', options);
  };

  const sendLinkToEmail = async (uboIndex: number, email: string) => {
    const now = new Date().toISOString();
    
    setUbos(prev => {
      const updated = [...prev];
      updated[uboIndex] = {
        ...updated[uboIndex],
        email,
        livenessStatus: 'link-sent',
        lastLinkSentAt: now,
        lastLinkSentTo: email,
        status: updated[uboIndex].status === 'documents-uploaded' ? 'documents-uploaded' : updated[uboIndex].status
      };
      return updated;
    });
    
    // Save to localStorage
    localStorage.setItem('uboEmails', JSON.stringify(emailInputs));
    
    alert(`Liveness verification link has been sent to ${email}`);
  };

  const handleSendLink = async (uboIndex: number) => {
    const email = emailInputs[uboIndex] || ubos[uboIndex]?.email;
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address');
      return;
    }
    
    const ubo = ubos[uboIndex];
    const previousEmail = ubo.lastLinkSentTo || ubo.email;
    const previousTime = ubo.lastLinkSentAt;
    
    // 如果之前已经发送过链接，显示确认对话框
    if (ubo.livenessStatus === 'link-sent' && previousEmail && previousTime) {
      setResendConfirmData({
        uboIndex,
        previousEmail,
        previousTime,
        newEmail: email
      });
      setShowResendConfirm(true);
      return;
    }
    
    // 首次发送，直接发送
    await sendLinkToEmail(uboIndex, email);
  };

  const handleConfirmResend = async () => {
    if (!resendConfirmData) return;
    
    await sendLinkToEmail(resendConfirmData.uboIndex, resendConfirmData.newEmail);
    setShowResendConfirm(false);
    setResendConfirmData(null);
  };

  const handleCancelResend = () => {
    setShowResendConfirm(false);
    setResendConfirmData(null);
  };

  const handleSaveAndContinue = () => {
    // Save all data (excluding user-uploaded files for demo purposes)
    // Only save demo data documents (those without File objects)
    const documents = ubos.map(ubo => {
      const docs: any = {};
      // Only save documents that are not File objects (demo data)
      if (ubo.documents?.passport && !(ubo.documents.passport instanceof File)) {
        docs.passport = { name: (ubo.documents.passport as any).name || 'passport.pdf' };
      }
      if (ubo.documents?.addressProof && !(ubo.documents.addressProof instanceof File)) {
        docs.addressProof = { name: (ubo.documents.addressProof as any).name || 'address_proof.pdf' };
      }
      if (ubo.documents?.nationalId && !(ubo.documents.nationalId instanceof File)) {
        docs.nationalId = { name: (ubo.documents.nationalId as any).name || 'national_id.pdf' };
      }
      return docs;
    });
    
    localStorage.setItem('uboDocuments', JSON.stringify(documents));
    localStorage.setItem('uboEmails', JSON.stringify(emailInputs));
    localStorage.setItem('uboVerificationStatus', JSON.stringify(ubos.map(ubo => ({
      name: ubo.name,
      status: ubo.status,
      livenessStatus: ubo.livenessStatus
    }))));
    
    window.location.href = '/step7';
  };

  const handleSaveDraft = () => {
    // Save as draft (excluding user-uploaded files for demo purposes)
    // Only save demo data documents (those without File objects)
    const documents = ubos.map(ubo => {
      const docs: any = {};
      // Only save documents that are not File objects (demo data)
      if (ubo.documents?.passport && !(ubo.documents.passport instanceof File)) {
        docs.passport = { name: (ubo.documents.passport as any).name || 'passport.pdf' };
      }
      if (ubo.documents?.addressProof && !(ubo.documents.addressProof instanceof File)) {
        docs.addressProof = { name: (ubo.documents.addressProof as any).name || 'address_proof.pdf' };
      }
      if (ubo.documents?.nationalId && !(ubo.documents.nationalId instanceof File)) {
        docs.nationalId = { name: (ubo.documents.nationalId as any).name || 'national_id.pdf' };
      }
      return docs;
    });
    
    localStorage.setItem('uboDocuments', JSON.stringify(documents));
    localStorage.setItem('uboEmails', JSON.stringify(emailInputs));
    
    // Navigate back to Step 5
    window.location.href = '/step5';
  };

  const viewFile = (file: File) => {
    setPreviewFile(file);
    setShowFilePreview(true);
  };

  const splitName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) {
      return { firstName: parts[0], lastName: '' };
    }
    const lastName = parts.pop() || '';
    const firstName = parts.join(' ');
    return { firstName, lastName };
  };

  const getStatusBadge = (ubo: UBO) => {
    // Check if all three documents are uploaded
    const allDocumentsUploaded = !!(
      ubo.documents?.passport && 
      ubo.documents?.addressProof && 
      ubo.documents?.nationalId
    );

    // Case 4: All documents uploaded, link sent, and liveness completed
    if (allDocumentsUploaded && ubo.livenessStatus === 'completed') {
      return (
        <div className="flex items-center justify-center rounded-full py-1.5 px-3 text-xs font-medium bg-primary/20 text-primary whitespace-nowrap">
          Verification Completed
        </div>
      );
    }

    // Case 2 & 3: Documents uploaded but liveness not completed
    // Case 2: Documents uploaded but link not sent (livenessStatus is 'pending')
    // Case 3: Link sent but liveness not completed (livenessStatus is 'link-sent')
    if (allDocumentsUploaded && ubo.livenessStatus !== 'completed') {
      return (
        <div className="flex items-center justify-center rounded-full py-1.5 px-3 text-xs font-medium bg-warning/20 text-warning whitespace-nowrap">
          Pending Liveness Check
        </div>
      );
    }

    // Case 1: Documents not all uploaded yet
    return (
      <div className="flex items-center justify-center rounded-full py-1.5 px-3 text-xs font-medium bg-blue-500/20 text-blue-400 whitespace-nowrap">
        Uploading Documents
      </div>
    );
  };

  const FileUploadCell = ({ uboIndex, docType, label }: { uboIndex: number; docType: 'passport' | 'addressProof' | 'nationalId'; label: string }) => {
    const file = ubos[uboIndex]?.documents?.[docType];
    const inputKey = `${uboIndex}-${docType}`;
    
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      accept: {
        'application/pdf': ['.pdf'],
        'image/*': ['.png', '.jpg', '.jpeg']
      },
      onDrop: (acceptedFiles) => {
        if (acceptedFiles.length > 0) {
          handleFileUpload(uboIndex, docType, acceptedFiles[0]);
        }
      },
      multiple: false
    });

    if (file) {
      // Check if file is a File object or a plain object with name property
      const fileObj = file instanceof File ? file : null;
      const fileName = fileObj?.name || (file as any).name || 'uploaded_file';
      
      return (
        <div className="flex items-center justify-between p-2 rounded-lg bg-card-dark border border-border-dark">
          <div className="flex items-center gap-2 flex-1" style={{ minWidth: '0' }}>
            <span className="material-symbols-outlined text-text-secondary flex-shrink-0 text-base">
              description
            </span>
            <span 
              className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
              onClick={() => {
                if (fileObj) {
                  viewFile(fileObj);
                } else {
                  // If file is not a File object, create a File-like object for preview
                  // Note: This is a fallback for files loaded from localStorage
                  alert('File preview is only available for newly uploaded files. Please re-upload the file to enable preview.');
                }
              }}
            >
              {fileName}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveFile(uboIndex, docType);
            }}
            className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      );
    }

    return (
      <div {...getRootProps()} className="cursor-pointer">
        <input {...getInputProps()} />
        <span className={`text-sm font-bold tracking-[0.015em] transition-colors ${
          isDragActive ? 'text-primary' : 'text-text-secondary hover:text-primary'
        }`}>
          Upload File
        </span>
      </div>
    );
  };

  return (
    <div className="flex flex-1 items-center justify-center p-3 sm:p-4 lg:p-6">
      <div className="w-full" style={{ maxWidth: '1280px' }}>
        <div className="flex flex-col gap-6">
          {/* Progress Bar */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-primary">Step 6 of 9: UBO Verification</p>
            </div>
            <div className="h-1 w-full rounded-full bg-border-dark">
              <div className="h-1 w-[67%] rounded-full bg-primary transition-all duration-300"></div>
            </div>
          </div>

          {/* Page Heading */}
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
              Ultimate Beneficial Owner Verification
            </h1>
            <p className="text-base text-text-secondary leading-relaxed" style={{ width: '100%', maxWidth: '100%' }}>
              Upload required documents and send liveness verification links to all UBOs.
            </p>
          </div>

          {/* UBO Table */}
          <Card className="p-0 overflow-hidden" style={{ width: '100%', maxWidth: '100%' }}>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1200px] text-left">
                <thead>
                  <tr className="border-b border-border-dark">
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary w-1/4">UBO Name</th>
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary">Status</th>
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary">Passport</th>
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary">
                      <div className="flex items-center gap-1.5">
                        <span className="leading-normal">Address Proof</span>
                        <div className="relative flex items-center">
                          <button
                            ref={tooltipRef}
                            type="button"
                            onMouseEnter={(e) => {
                              if (tooltipRef.current) {
                                const rect = tooltipRef.current.getBoundingClientRect();
                                setTooltipPosition({
                                  x: rect.left + rect.width / 2,
                                  y: rect.top - 8
                                });
                              }
                              setShowAddressProofTooltip(true);
                            }}
                            onMouseLeave={() => setShowAddressProofTooltip(false)}
                            className="text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center"
                            aria-label="Address proof requirements"
                            style={{ display: 'flex', alignItems: 'center' }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '16px', lineHeight: '1', display: 'inline-flex', alignItems: 'center' }}>info</span>
                          </button>
                        </div>
                      </div>
                    </th>
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary">National ID</th>
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary w-1/4">Liveness Verification Email</th>
                    <th className="px-3 py-2 text-left text-base font-bold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ubos.map((ubo, index) => (
                    <tr key={index} className="border-t border-border-dark align-middle">
                      <td className="h-[56px] px-3 py-1.5 text-sm font-normal text-text-primary">
                        {(() => {
                          const { firstName, lastName } = splitName(ubo.name);
                          return (
                            <div className="flex flex-col justify-center">
                              <span>{firstName}</span>
                              {lastName && <span>{lastName}</span>}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="h-[56px] px-3 py-1.5 text-sm font-normal">
                        <div className="h-full flex items-center">
                          {getStatusBadge(ubo)}
                        </div>
                      </td>
                      <td className="h-[56px] px-3 py-1.5">
                        <FileUploadCell uboIndex={index} docType="passport" label="Passport" />
                      </td>
                      <td className="h-[56px] px-3 py-1.5">
                        <FileUploadCell uboIndex={index} docType="addressProof" label="Address Proof" />
                      </td>
                      <td className="h-[56px] px-3 py-1.5">
                        <FileUploadCell uboIndex={index} docType="nationalId" label="National ID" />
                      </td>
                      <td className="h-[56px] px-3 py-1.5">
                        {ubo.livenessStatus === 'completed' ? (
                          <span className="text-sm font-medium text-text-primary">{ubo.email}</span>
                        ) : (
                          <input
                            type="email"
                            value={emailInputs[index] || ubo.email || ''}
                            onChange={(e) => handleEmailChange(index, e.target.value)}
                            placeholder="Enter email address"
                            className="w-full rounded-lg border border-border-dark bg-background-dark text-text-primary px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/80 placeholder:text-text-secondary"
                            style={{ width: '100%', minWidth: '0' }}
                          />
                        )}
                      </td>
                      <td className="h-[56px] px-3 py-1.5">
                        {ubo.livenessStatus === 'completed' ? (
                          <span className="text-sm font-medium text-primary">Completed</span>
                        ) : (
                          <button
                            onClick={() => handleSendLink(index)}
                            disabled={
                              (!emailInputs[index] || !emailInputs[index].includes('@')) && 
                              (!ubo.email || !ubo.email.includes('@'))
                            }
                            className="text-sm font-bold tracking-[0.015em] text-primary hover:text-primary/80 transition-colors disabled:text-text-secondary disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {ubo.livenessStatus === 'link-sent' ? 'Resend Link' : 'Send Link'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="mt-auto flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-4 border-t border-border-dark">
            <button
              onClick={handleSaveAndContinue}
              className="btn-nav-forward flex h-14 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-8 text-base font-bold leading-normal tracking-[0.015em] text-background-dark transition-colors"
            >
              <span>Continue to Due Diligence</span>
            </button>
            <button
              onClick={handleSaveDraft}
              className="btn-nav-back flex h-14 w-full sm:w-auto items-center justify-center rounded-lg bg-transparent border border-border-dark px-8 text-base font-bold leading-normal tracking-[0.015em] text-text-primary transition-colors hover:bg-white/5 hover:text-white"
            >
              <span>Save Draft & Return</span>
            </button>
          </div>
        </div>
      </div>

      {/* File Preview Modal */}
      {showFilePreview && previewFile && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowFilePreview(false);
              setPreviewFile(null);
            }
          }}
        >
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

      {/* Address Proof Tooltip */}
      {showAddressProofTooltip && (
        <div
          className="fixed z-[100] w-64 p-3 bg-card-dark border border-border-dark rounded-lg shadow-xl pointer-events-none"
          style={{
            left: `${tooltipPosition.x}px`,
            top: `${tooltipPosition.y}px`,
            transform: 'translate(-50%, -100%)',
            marginTop: '-8px'
          }}
        >
          <div className="text-xs text-text-primary leading-relaxed">
            <p className="font-semibold mb-1.5">Acceptable documents:</p>
            <ul className="list-disc list-inside space-y-1 text-text-secondary">
              <li>Bank statements (last 3 months)</li>
              <li>Utility bills (last 3 months)</li>
              <li>Phone bills (last 3 months)</li>
              <li>Government-issued documents</li>
            </ul>
          </div>
          {/* Tooltip arrow */}
          <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-border-dark"></div>
        </div>
      )}

      {/* Resend Link Confirmation Modal */}
      {showResendConfirm && resendConfirmData && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCancelResend();
            }
          }}
        >
          <div className="bg-card-dark rounded-lg border border-border-dark max-w-4xl w-full shadow-xl" style={{ minWidth: '0' }}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border-dark">
              <h3 className="text-xl font-bold text-text-primary">Confirm Resend Link</h3>
              <button
                onClick={handleCancelResend}
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* Content - Horizontal Layout */}
            <div className="p-6" style={{ minWidth: '0' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Previous Link Sent */}
                <div 
                  className="p-4 rounded-lg bg-warning/10 border border-warning/20" 
                  style={{ 
                    minWidth: '0',
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  <p className="text-base font-semibold text-text-primary mb-3">Previous Link Sent:</p>
                  <p className="text-base text-text-secondary leading-relaxed whitespace-normal" style={{ minWidth: '0' }}>
                    <span className="font-semibold">Time:</span> {formatDateTime(resendConfirmData.previousTime)}
                  </p>
                  <p className="text-base text-text-secondary mt-2 leading-relaxed whitespace-normal" style={{ minWidth: '0' }}>
                    <span className="font-semibold">Email:</span> {resendConfirmData.previousEmail}
                  </p>
                </div>
                
                {/* New Link Will Be Sent To */}
                <div 
                  className="p-4 rounded-lg bg-primary/20 border border-primary/50" 
                  style={{ 
                    minWidth: '0',
                    boxShadow: '0 4px 12px rgba(0, 255, 133, 0.25)'
                  }}
                >
                  <p className="text-base font-semibold text-text-primary mb-3">New Link Will Be Sent To:</p>
                  <p className="text-base text-text-primary font-semibold leading-relaxed whitespace-normal" style={{ minWidth: '0' }}>{resendConfirmData.newEmail}</p>
                </div>
              </div>
              
              <p className="text-base text-text-secondary leading-relaxed whitespace-normal mb-6" style={{ minWidth: '0' }}>
                Are you sure you want to resend the liveness verification link to the new email address?
              </p>
            </div>
            
            {/* Actions */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-border-dark">
              <button
                onClick={handleCancelResend}
                className="px-4 py-2 rounded-lg bg-transparent border border-border-dark text-text-primary hover:bg-white/5 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmResend}
                className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-bold"
              >
                Confirm & Resend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

