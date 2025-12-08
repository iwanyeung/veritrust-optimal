'use client';

import React, { useState, useEffect, useLayoutEffect, useCallback, useRef, useMemo } from 'react';
import { Card } from '@/components/shared/Card';
import { useDropzone } from 'react-dropzone';

interface UBO {
  name: string;
  ownership: number;
  type: 'individual' | 'company';
  jurisdiction?: string;
  level: number;
  requiresKYB?: boolean;
  kybCompleted?: boolean;
}

interface HoldingCompany {
  name: string;
  jurisdiction: string;
  documentsSubmitted: boolean;
  kybCompleted: boolean;
}

interface DocumentInfo {
  [key: string]: {
    title: string;
    fields: { label: string; value: string }[];
  };
}

interface Document {
  id: string;
  name: string;
}

type CompanyInfo = {
  companyName: string;
  crn: string;
  regDate: string;
  address: string;
};

type FetchState = 'idle' | 'processing' | 'success' | 'confirmed';

export default function Step3Page() {
  const [selectedDocument, setSelectedDocument] = useState<string>('certificate');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showDocumentInfo, setShowDocumentInfo] = useState<boolean>(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [editedFields, setEditedFields] = useState<Record<string, Record<number, string>>>({});
  const [isConfirmed, setIsConfirmed] = useState<Record<string, boolean>>({});
  const [ownershipStructure, setOwnershipStructure] = useState<{
    level1: UBO[];
    level2: UBO[];
    holdingCompany: HoldingCompany | null;
    analysisStage: 'initial' | 'holding-company-detected' | 'holding-company-kyb-complete' | 'final';
  }>({
    level1: [
      { name: 'Cayman Holdings Ltd.', ownership: 100, type: 'company', jurisdiction: 'Cayman Islands', level: 1, requiresKYB: true }
    ],
    level2: [],
    holdingCompany: {
      name: 'Cayman Holdings Ltd.',
      jurisdiction: 'Cayman Islands',
      documentsSubmitted: false,
      kybCompleted: false
    },
    analysisStage: 'holding-company-detected'
  });
  const [hasExpiringDocument] = useState<boolean>(true);
  
  // OCR Highlight Overlays State
  const [ocrHighlights, setOcrHighlights] = useState([
    { id: 1, top: 10, left: 22.0339, width: 16.9492, height: 5.83333, color: 'blue' },
    { id: 2, top: 33.5, left: 34.7458, width: 30.8475, height: 4.5, color: 'purple' },
    { id: 3, top: 57.1667, left: 20.7627, width: 42.7119, height: 7, color: 'green' }
  ]);
  const [draggingHighlight, setDraggingHighlight] = useState<number | null>(null);
  const [resizingHighlight, setResizingHighlight] = useState<number | null>(null);
  const [selectedHighlight, setSelectedHighlight] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [resizeStart, setResizeStart] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const documentViewerRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const isConfirmedRef = useRef<Record<string, boolean>>({});
  
  // Holding Company Modal States
  const [showHoldingCompanyModal, setShowHoldingCompanyModal] = useState<boolean>(false);
  const [holdingCompanyCrnInput, setHoldingCompanyCrnInput] = useState('');
  const [holdingCompanyFetchState, setHoldingCompanyFetchState] = useState<FetchState>('idle');
  const [holdingCompanyInfo, setHoldingCompanyInfo] = useState<CompanyInfo | null>(null);
  const [holdingCompanyUploadedFiles, setHoldingCompanyUploadedFiles] = useState<Record<string, File>>({});
  const [holdingCompanyBulkFiles, setHoldingCompanyBulkFiles] = useState<File[]>([]);
  const [holdingCompanyAiScanning, setHoldingCompanyAiScanning] = useState(false);
  const [holdingCompanyScanResults, setHoldingCompanyScanResults] = useState<{
    matched: Array<{ file: File; docType: string; docName: string }>;
    unmatched: Array<{ file: File; reason: string }>;
  } | null>(null);
  const [showDraftSavedSuccess, setShowDraftSavedSuccess] = useState(false);

  // File Preview State
  const [showFilePreview, setShowFilePreview] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  // Page Navigation State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages] = useState<number>(5); // 设置为5页用于预览测试

  // Load uploaded documents from localStorage and build document list
  useEffect(() => {
    const uploadedDocTypesStr = localStorage.getItem('uploadedDocumentTypes');
    const licenseRequired = localStorage.getItem('licenseRequired');
    const amlRequired = localStorage.getItem('amlRequired');
    const sourceOfFundsConsistent = localStorage.getItem('sourceOfFundsConsistent');
    
    const docList: Document[] = [];
    const docTypes = uploadedDocTypesStr ? JSON.parse(uploadedDocTypesStr) : [];
    
    // Base documents mapping
    const baseDocs: Record<string, string> = {
      'certificate': 'Certificate of Incorporation',
      'business-registration': 'Business Registration Certificate',
      'articles': 'Articles of Association',
      'nnc1': 'Incorporation Form (NNC1)',
      'business-profile': 'Business Profile (ACRA)',
      'constitution': 'Constitution',
      'bizfile': 'ACRA BizFile',
      'memorandum': 'Memorandum of Association',
      'companies-house': 'Companies House Forms',
      'good-standing': 'Certificate of Good Standing',
      'operating-agreement': 'Operating Agreement / Bylaws',
      'state-filing': 'State Filing Documents',
      'asic-extract': 'ASIC Company Extract',
      'notice-articles': 'Notice of Articles',
      'handelsregister': 'Handelsregisterauszug',
      'satzung': 'Satzung',
      'gesellschaftsvertrag': 'Gesellschaftsvertrag',
      'extrait-kbis': 'Extrait K-bis',
      'statuts': 'Statuts',
      'proces-verbal': 'Procès-verbal d\'assemblée',
      'registration-certificate': '登記簿謄本',
      'seal-certificate': '印鑑証明書',
      'business-license': '营业执照',
      'organization-code': '组织机构代码证',
      'register-of-directors': 'Register of Directors',
      'register-of-members': 'Register of Members',
    };
    
    // Add base documents if uploaded
    docTypes.forEach((docType: string) => {
      if (baseDocs[docType]) {
        docList.push({ id: docType, name: baseDocs[docType] });
      }
    });
    
    // Add license document if required and uploaded
    if (licenseRequired === 'yes' && docTypes.includes('license')) {
      docList.push({ id: 'license', name: 'Business License' });
    }
    
    // Add AML document if required and uploaded
    if (amlRequired === 'yes' && docTypes.includes('aml-policy')) {
      docList.push({ id: 'aml-policy', name: 'AML/CTF Policy' });
    }
    
    // Add source of funds/wealth documents if uploaded
    if (sourceOfFundsConsistent === 'yes' && docTypes.includes('source-of-funds-wealth')) {
      docList.push({ id: 'source-of-funds-wealth', name: 'Source of Funds & Source of Wealth' });
    } else if (sourceOfFundsConsistent === 'no') {
      if (docTypes.includes('source-of-funds')) {
        docList.push({ id: 'source-of-funds', name: 'Source of Funds' });
      }
      if (docTypes.includes('source-of-wealth')) {
        docList.push({ id: 'source-of-wealth', name: 'Source of Wealth' });
      }
    }
    
    // If no documents found, use default base documents
    if (docList.length === 0) {
      docList.push(
        { id: 'certificate', name: 'Certificate of Incorporation' },
        { id: 'business-registration', name: 'Business Registration Certificate' },
        { id: 'articles', name: 'Articles of Association' },
        { id: 'nnc1', name: 'Incorporation Form (NNC1)' }
      );
    }
    
    setDocuments(docList);
    
    // For MVP demo: Don't load confirmed status from localStorage
    // All documents start as unconfirmed on page refresh
    
    // 初始化 ref
    isConfirmedRef.current = {};
    
    // 自动选择第一个需要确认的文档（未确认的文档）并显示其信息
    if (docList.length > 0) {
      // 查找第一个未确认的文档
      const firstUnconfirmedDoc = docList.find(doc => !isConfirmedRef.current[doc.id]);
      // 如果没有未确认的文档，选择第一个文档
      const docToSelect = firstUnconfirmedDoc || docList[0];
      
      setSelectedDocument(docToSelect.id);
      setShowDocumentInfo(true);
      // 初始化编辑字段
      setEditedFields(prev => {
        if (!prev[docToSelect.id]) {
          return { ...prev, [docToSelect.id]: {} };
        }
        return prev;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // 同步 ref 与状态
  useEffect(() => {
    isConfirmedRef.current = isConfirmed;
  }, [isConfirmed]);

  // 切换文档时重置页码为第一页
  useLayoutEffect(() => {
    setCurrentPage(1);
  }, [selectedDocument]);

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 25, 50));
  };

  // 添加新的识别区域高亮块
  const handleAddHighlight = () => {
    // 定义所有可用颜色
    const availableColors = ['blue', 'purple', 'green', 'orange', 'pink', 'cyan', 'indigo', 'yellow', 'teal', 'amber'];
    
    // 获取已使用的颜色
    const usedColors = ocrHighlights.map(h => h.color);
    
    // 找到第一个未使用的颜色
    const newColor = availableColors.find(color => !usedColors.includes(color)) || 'orange';
    
    // 生成新的ID（使用当前最大ID + 1）
    const newId = ocrHighlights.length > 0 
      ? Math.max(...ocrHighlights.map(h => h.id)) + 1 
      : ocrHighlights.length + 1;
    
    // 添加新的高亮块（默认位置在中心偏上）
    const newHighlight = {
      id: newId,
      top: 30,
      left: 30,
      width: 20,
      height: 5,
      color: newColor
    };
    
    setOcrHighlights(prev => [...prev, newHighlight]);
  };

  // 删除选中的高亮块
  const handleDeleteHighlight = () => {
    if (selectedHighlight !== null) {
      setOcrHighlights(prev => prev.filter(h => h.id !== selectedHighlight));
      setSelectedHighlight(null);
    }
  };

  // OCR Highlight Drag Handlers
  const handleHighlightMouseDown = (e: React.MouseEvent, highlightId: number) => {
    e.preventDefault();
    e.stopPropagation();
    const highlight = ocrHighlights.find(h => h.id === highlightId);
    if (!highlight || !imageContainerRef.current) return;
    
    // 设置选中的高亮块
    setSelectedHighlight(highlightId);
    
    // 使用 ref 获取图片容器
    const imageContainer = imageContainerRef.current;
    const imageContainerRect = imageContainer.getBoundingClientRect();
    
    // 计算图片容器的实际尺寸（考虑缩放）
    const scale = zoomLevel / 100;
    const imageWidth = imageContainerRect.width / scale;
    const imageHeight = imageContainerRect.height / scale;
    
    // 计算鼠标相对于图片容器的位置（考虑缩放，转换为百分比）
    const relativeX = ((e.clientX - imageContainerRect.left) / scale / imageWidth) * 100;
    const relativeY = ((e.clientY - imageContainerRect.top) / scale / imageHeight) * 100;
    
    setDraggingHighlight(highlightId);
    setDragStart({
      x: relativeX - highlight.left,
      y: relativeY - highlight.top
    });
  };

  // Use useEffect to handle global mouse events for dragging
  useEffect(() => {
    if (draggingHighlight === null || dragStart === null) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!imageContainerRef.current) return;
      
      // 使用 ref 获取图片容器
      const imageContainer = imageContainerRef.current;
      const imageContainerRect = imageContainer.getBoundingClientRect();
      const scale = zoomLevel / 100;
      
      // 计算图片容器的实际尺寸（考虑缩放）
      const imageWidth = imageContainerRect.width / scale;
      const imageHeight = imageContainerRect.height / scale;
      
      // 计算鼠标相对于图片容器的位置（百分比）
      const relativeX = ((e.clientX - imageContainerRect.left) / scale / imageWidth) * 100;
      const relativeY = ((e.clientY - imageContainerRect.top) / scale / imageHeight) * 100;
      
      setOcrHighlights(prev => prev.map(highlight => {
        if (highlight.id === draggingHighlight) {
          const newLeft = Math.max(0, Math.min(100 - highlight.width, relativeX - dragStart.x));
          const newTop = Math.max(0, Math.min(100 - highlight.height, relativeY - dragStart.y));
          return {
            ...highlight,
            left: newLeft,
            top: newTop
          };
        }
        return highlight;
      }));
    };

    const handleMouseUp = () => {
      setDraggingHighlight(null);
      setDragStart(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingHighlight, dragStart, zoomLevel]);

  // Handle resize for OCR highlights
  const handleResizeMouseDown = (e: React.MouseEvent, highlightId: number) => {
    e.preventDefault();
    e.stopPropagation();
    const highlight = ocrHighlights.find(h => h.id === highlightId);
    if (!highlight || !imageContainerRef.current) return;
    
    // 使用 ref 获取图片容器
    const imageContainer = imageContainerRef.current;
    const imageContainerRect = imageContainer.getBoundingClientRect();
    
    // 计算图片容器的实际尺寸（考虑缩放）
    const scale = zoomLevel / 100;
    const imageWidth = imageContainerRect.width / scale;
    const imageHeight = imageContainerRect.height / scale;
    
    // 计算鼠标相对于图片容器的位置（考虑缩放，转换为百分比）
    const relativeX = ((e.clientX - imageContainerRect.left) / scale / imageWidth) * 100;
    const relativeY = ((e.clientY - imageContainerRect.top) / scale / imageHeight) * 100;
    
    setResizingHighlight(highlightId);
    setResizeStart({
      x: relativeX,
      y: relativeY,
      width: highlight.width,
      height: highlight.height
    });
  };

  // Use useEffect to handle global mouse events for resizing
  useEffect(() => {
    if (resizingHighlight === null || resizeStart === null) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!imageContainerRef.current) return;
      
      // 使用 ref 获取图片容器
      const imageContainer = imageContainerRef.current;
      const imageContainerRect = imageContainer.getBoundingClientRect();
      const scale = zoomLevel / 100;
      
      // 计算图片容器的实际尺寸（考虑缩放）
      const imageWidth = imageContainerRect.width / scale;
      const imageHeight = imageContainerRect.height / scale;
      
      // 计算鼠标相对于图片容器的位置（百分比）
      const relativeX = ((e.clientX - imageContainerRect.left) / scale / imageWidth) * 100;
      const relativeY = ((e.clientY - imageContainerRect.top) / scale / imageHeight) * 100;
      
      setOcrHighlights(prev => prev.map(highlight => {
        if (highlight.id === resizingHighlight) {
          const deltaX = relativeX - resizeStart.x;
          const deltaY = relativeY - resizeStart.y;
          
          const newWidth = Math.max(5, Math.min(100 - highlight.left, resizeStart.width + deltaX));
          const newHeight = Math.max(2, Math.min(100 - highlight.top, resizeStart.height + deltaY));
          
          return {
            ...highlight,
            width: newWidth,
            height: newHeight
          };
        }
        return highlight;
      }));
    };

    const handleMouseUp = () => {
      setResizingHighlight(null);
      setResizeStart(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingHighlight, resizeStart, zoomLevel]);

  const handleDocumentClick = (docId: string) => {
    setSelectedDocument(docId);
    setShowDocumentInfo(true);
    
    // Initialize edited fields if not exists
    if (!editedFields[docId]) {
      setEditedFields(prev => ({ ...prev, [docId]: {} }));
    }
  };

  const handleFieldChange = (docId: string, fieldIndex: number, value: string) => {
    setEditedFields(prev => ({
      ...prev,
      [docId]: {
        ...prev[docId],
        [fieldIndex]: value,
      },
    }));
  };

  const handleConfirmInformation = (docId: string) => {
    // 更新确认状态
    setIsConfirmed(prev => {
      const updated = { ...prev, [docId]: true };
      // 同步更新 ref
      isConfirmedRef.current = updated;
      return updated;
    });
    
    // Save confirmed information to localStorage
    const docInfo = documentInfo[docId];
    const confirmedData = docInfo.fields.map((field, index) => ({
      label: field.label,
      value: editedFields[docId]?.[index] ?? field.value,
    }));
    localStorage.setItem(`confirmedDocInfo_${docId}`, JSON.stringify(confirmedData));
    
    // 自动跳转到下一个未确认的文档
    // 使用 setTimeout 确保状态更新后再查找下一个文档，让用户看到确认反馈
    setTimeout(() => {
      // 使用 ref 获取最新的确认状态
      const updatedConfirmed = isConfirmedRef.current;
      
      // 找到下一个未确认的文档（按顺序）
      const currentIndex = documents.findIndex(doc => doc.id === docId);
      let nextUnconfirmedDoc = null;
      
      // 从当前文档的下一个开始查找
      for (let i = currentIndex + 1; i < documents.length; i++) {
        if (!updatedConfirmed[documents[i].id]) {
          nextUnconfirmedDoc = documents[i];
          break;
        }
      }
      
      // 如果后面没有找到，从开头查找
      if (!nextUnconfirmedDoc) {
        for (let i = 0; i < currentIndex; i++) {
          if (!updatedConfirmed[documents[i].id]) {
            nextUnconfirmedDoc = documents[i];
            break;
          }
        }
      }
      
      // 如果找到了下一个未确认的文档，自动切换
      if (nextUnconfirmedDoc) {
        handleDocumentClick(nextUnconfirmedDoc.id);
      }
    }, 300); // 延迟300ms，让用户看到确认反馈
  };

  const handleEditInformation = (docId: string) => {
    // Remove confirmed status to allow editing
    setIsConfirmed(prev => {
      const newState = { ...prev };
      delete newState[docId];
      // 同步更新 ref
      isConfirmedRef.current = newState;
      return newState;
    });
    // Remove from localStorage to update button status
    localStorage.removeItem(`confirmedDocInfo_${docId}`);
  };

  const getFieldValue = (docId: string, fieldIndex: number, originalValue: string): string => {
    return editedFields[docId]?.[fieldIndex] ?? originalValue;
  };

  const isDocumentConfirmed = (docId: string): boolean => {
    // For MVP demo: Only check state, not localStorage
    // This ensures refresh resets all confirmation status
    return isConfirmed[docId] === true;
  };

  const getAllUnconfirmedDocuments = (): Document[] => {
    return documents.filter(doc => !isDocumentConfirmed(doc.id));
  };

  const areAllDocumentsConfirmed = (): boolean => {
    if (documents.length === 0) return false;
    return documents.every(doc => isDocumentConfirmed(doc.id));
  };

  const canProceedToNextStep = (): boolean => {
    return areAllDocumentsConfirmed() && ownershipStructure.analysisStage === 'final';
  };

  // 恢复控股公司KYB草稿
  useLayoutEffect(() => {
    if (showHoldingCompanyModal) {
      // 重置成功提示状态
      setShowDraftSavedSuccess(false);
      
      // 检查是否有保存的草稿
      const savedCrn = localStorage.getItem('holdingCompanyDraft_crn');
      const savedInfo = localStorage.getItem('holdingCompanyDraft_info');
      const savedFetchState = localStorage.getItem('holdingCompanyDraft_fetchState');
      
      if (savedCrn) {
        setHoldingCompanyCrnInput(savedCrn);
      }
      
      if (savedInfo) {
        try {
          const info = JSON.parse(savedInfo);
          setHoldingCompanyInfo(info);
        } catch (error) {
          console.error('Error parsing saved company info:', error);
        }
      }
      
      if (savedFetchState && (savedFetchState === 'success' || savedFetchState === 'confirmed')) {
        setHoldingCompanyFetchState(savedFetchState as FetchState);
      }
      
      // 注意：文件对象无法从localStorage恢复，用户需要重新上传
      // 但我们可以显示提示信息
      const savedUploadedFiles = localStorage.getItem('holdingCompanyDraft_uploadedFiles');
      const savedBulkFiles = localStorage.getItem('holdingCompanyDraft_bulkFiles');
      if (savedUploadedFiles || savedBulkFiles) {
        // 可以在这里显示一个提示，告知用户之前有上传的文件，需要重新上传
        // 由于File对象无法序列化，我们只能提示用户
      }
    } else {
      // 当模态框关闭时，重置成功提示状态
      setShowDraftSavedSuccess(false);
    }
  }, [showHoldingCompanyModal]);

  const handleHoldingCompanyKYBComplete = () => {
    // 打开模态框而不是直接完成
    setShowHoldingCompanyModal(true);
  };

  // 获取控股公司的司法管辖区配置
  const getHoldingCompanyConfig = () => {
    const jurisdiction = ownershipStructure.holdingCompany?.jurisdiction || 'Cayman Islands';
    const jurisdictionConfig: Record<string, {
      registry: string;
      crnLabel: string;
    }> = {
      'Cayman Islands': {
        registry: 'Cayman Islands General Registry',
        crnLabel: 'Company Registration Number (CRN)'
      },
      'British Virgin Islands': {
        registry: 'BVI Financial Services Commission',
        crnLabel: 'Company Registration Number (CRN)'
      },
    };
    return jurisdictionConfig[jurisdiction] || jurisdictionConfig['Cayman Islands'];
  };

  // 获取控股公司的文档要求（只包含基础注册材料）
  const getHoldingCompanyRequiredDocs = () => {
    const jurisdiction = ownershipStructure.holdingCompany?.jurisdiction || 'Cayman Islands';
    const documentRequirements: Record<string, Array<{ type: string; name: string; required: boolean }>> = {
      'Cayman Islands': [
        { type: 'certificate', name: 'Certificate of Incorporation', required: true },
        { type: 'memorandum', name: 'Memorandum of Association', required: true },
        { type: 'articles', name: 'Articles of Association', required: true },
        { type: 'register-of-directors', name: 'Register of Directors', required: true },
        { type: 'register-of-members', name: 'Register of Members', required: true }
      ],
      'British Virgin Islands': [
        { type: 'certificate', name: 'Certificate of Incorporation', required: true },
        { type: 'memorandum', name: 'Memorandum of Association', required: true },
        { type: 'articles', name: 'Articles of Association', required: true },
        { type: 'register-of-directors', name: 'Register of Directors', required: true },
        { type: 'register-of-members', name: 'Register of Members', required: true }
      ],
    };
    return documentRequirements[jurisdiction] || documentRequirements['Cayman Islands'];
  };

  // 获取示例公司数据
  const getHoldingCompanySampleData = (crn: string): CompanyInfo => {
    const jurisdiction = ownershipStructure.holdingCompany?.jurisdiction || 'Cayman Islands';
    const sampleData: Record<string, CompanyInfo> = {
      'Cayman Islands': {
        companyName: 'Cayman Holdings Ltd.',
        crn: crn,
        regDate: '2020-01-15',
        address: 'P.O. Box 123, Grand Cayman, KY1-1234, Cayman Islands'
      },
      'British Virgin Islands': {
        companyName: 'BVI Holdings Corp.',
        crn: crn,
        regDate: '2020-01-15',
        address: 'P.O. Box 123, Road Town, Tortola, British Virgin Islands'
      },
    };
    return sampleData[jurisdiction] || sampleData['Cayman Islands'];
  };

  // 隐私保护函数
  const getHoldingCompanyPrivacyAddress = (address: string): string => {
    const addressParts = address.split(',');
    const cityRegion = addressParts[addressParts.length - 1].trim();
    return `***, ***, ${cityRegion}`;
  };

  const getHoldingCompanyPrivacyDate = (date: string): string => {
    if (!date || date === '-') return '***';
    const yearMatch = date.match(/\d{4}/);
    if (yearMatch) {
      return `${yearMatch[0]}-**-**`;
    }
    return '***';
  };

  // AI OCR扫描函数
  const performHoldingCompanyAIScan = useCallback((files: File[]) => {
    // Get required docs inside callback to avoid dependency issue
    const jurisdiction = ownershipStructure.holdingCompany?.jurisdiction || 'Cayman Islands';
    const documentRequirements: Record<string, Array<{ type: string; name: string; required: boolean }>> = {
      'Cayman Islands': [
        { type: 'certificate', name: 'Certificate of Incorporation', required: true },
        { type: 'memorandum', name: 'Memorandum of Association', required: true },
        { type: 'articles', name: 'Articles of Association', required: true },
        { type: 'register-of-members', name: 'Register of Members', required: true },
        { type: 'register-of-directors', name: 'Register of Directors', required: true },
      ],
    };
    const requiredDocs = documentRequirements[jurisdiction] || documentRequirements['Cayman Islands'];
    
    setHoldingCompanyUploadedFiles(currentUploadedFiles => {
      const matched: Array<{ file: File; docType: string; docName: string }> = [];
      const unmatched: Array<{ file: File; reason: string }> = [];
      const newUploadedFiles = { ...currentUploadedFiles };
      
      // 模拟AI OCR匹配逻辑
      files.forEach(file => {
        const fileName = file.name.toLowerCase();
        let matchedDoc = null;
        
        // 尝试匹配文档类型
        for (const doc of requiredDocs) {
          const docTypeLower = doc.type.toLowerCase();
          const docNameLower = doc.name.toLowerCase();
          
          // 匹配逻辑 - 优先精确匹配，避免误匹配
          let isMatch = false;
          
          // 1. 精确匹配：文件名包含完整的文档类型或名称
          if (fileName.includes(docTypeLower) || fileName.includes(docNameLower)) {
            isMatch = true;
          }
          // 2. 特殊匹配：针对特定文档类型进行更精确的匹配
          else if (docTypeLower === 'register-of-members') {
            // Register of Members: 必须同时包含 "register" 和 "member"/"members"，且不能包含 "director"/"directors"
            const hasRegister = fileName.includes('register');
            const hasMember = fileName.includes('member') || fileName.includes('members');
            const hasDirector = fileName.includes('director') || fileName.includes('directors');
            isMatch = hasRegister && hasMember && !hasDirector;
          }
          else if (docTypeLower === 'register-of-directors') {
            // Register of Directors: 必须同时包含 "register" 和 "director"/"directors"，且不能包含 "member"/"members"
            const hasRegister = fileName.includes('register');
            const hasDirector = fileName.includes('director') || fileName.includes('directors');
            const hasMember = fileName.includes('member') || fileName.includes('members');
            isMatch = hasRegister && hasDirector && !hasMember;
          }
          else if (docTypeLower.includes('certificate')) {
            isMatch = fileName.includes('certificate') || fileName.includes('cert') || fileName.includes('incorp');
          }
          else if (docTypeLower.includes('memorandum')) {
            isMatch = fileName.includes('memorandum');
          }
          else if (docTypeLower.includes('articles')) {
            isMatch = fileName.includes('articles') || fileName.includes('article');
          }
          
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
          setHoldingCompanyBulkFiles(prev => prev.filter(f => f !== file));
        } else {
          // 检查是否是因为文档类型已存在
          const alreadyExists = requiredDocs.some(doc => {
            const docTypeLower = doc.type.toLowerCase();
            const fileNameLower = file.name.toLowerCase();
            return (
              (docTypeLower.includes('certificate') && (fileNameLower.includes('certificate') || fileNameLower.includes('cert'))) ||
              (docTypeLower.includes('memorandum') && fileNameLower.includes('memorandum')) ||
              (docTypeLower.includes('articles') && fileNameLower.includes('articles'))
            ) && currentUploadedFiles[doc.type];
          });
          
          unmatched.push({
            file: file,
            reason: alreadyExists 
              ? 'This document type has already been uploaded. Please remove the existing file and try again.'
              : 'Unable to identify document type. Please manually upload this file to the corresponding document item in the checklist below.'
          });
        }
      });
      
      // 设置扫描结果
      setHoldingCompanyScanResults({ matched, unmatched });
      setHoldingCompanyAiScanning(false);
      
      return newUploadedFiles;
    });
  }, [ownershipStructure.holdingCompany?.jurisdiction]);

  // 检查是否所有必需文件都已上传
  const areAllHoldingCompanyDocsUploaded = (): boolean => {
    const requiredDocs = getHoldingCompanyRequiredDocs();
    const requiredDocTypes = requiredDocs.filter(doc => doc.required).map(doc => doc.type);
    return requiredDocTypes.every(docType => holdingCompanyUploadedFiles[docType] !== undefined);
  };

  // 处理从注册处获取信息
  const handleFetchHoldingCompanyRegistry = () => {
    if (!holdingCompanyCrnInput.trim()) {
      alert('Please enter company registration number');
      return;
    }

    setHoldingCompanyFetchState('processing');

    // 模拟API调用（2-3秒）
    setTimeout(() => {
      const data = getHoldingCompanySampleData(holdingCompanyCrnInput.trim());
      setHoldingCompanyInfo(data);
      setHoldingCompanyFetchState('success');
    }, 2500);
  };

  // 确认控股公司信息
  const handleConfirmHoldingCompanyInfo = () => {
    if (!holdingCompanyInfo) return;
    setHoldingCompanyFetchState('confirmed');
  };

  // 查看文件预览
  const viewFile = (file: File) => {
    setPreviewFile(file);
    setShowFilePreview(true);
  };

  // 完成控股公司KYB
  // 保存控股公司KYB草稿
  const handleSaveHoldingCompanyDraft = () => {
    try {
      // 保存CRN输入
      if (holdingCompanyCrnInput) {
        localStorage.setItem('holdingCompanyDraft_crn', holdingCompanyCrnInput);
      }
      
      // 保存公司信息
      if (holdingCompanyInfo) {
        localStorage.setItem('holdingCompanyDraft_info', JSON.stringify(holdingCompanyInfo));
      }
      
      // 保存获取状态
      localStorage.setItem('holdingCompanyDraft_fetchState', holdingCompanyFetchState);
      
      // 保存已上传文件的元数据（File对象不能直接序列化）
      const uploadedFilesMeta: Record<string, { name: string; size: number; type: string }> = {};
      Object.entries(holdingCompanyUploadedFiles).forEach(([key, file]) => {
        uploadedFilesMeta[key] = {
          name: file.name,
          size: file.size,
          type: file.type
        };
      });
      localStorage.setItem('holdingCompanyDraft_uploadedFiles', JSON.stringify(uploadedFilesMeta));
      
      // 保存批量上传文件的元数据
      const bulkFilesMeta = holdingCompanyBulkFiles.map(file => ({
        name: file.name,
        size: file.size,
        type: file.type
      }));
      localStorage.setItem('holdingCompanyDraft_bulkFiles', JSON.stringify(bulkFilesMeta));
      
      // 保存扫描结果（不包含File对象）
      if (holdingCompanyScanResults) {
        const scanResultsMeta = {
          matched: holdingCompanyScanResults.matched.map(m => ({
            docType: m.docType,
            docName: m.docName,
            fileName: m.file.name,
            fileSize: m.file.size,
            fileType: m.file.type
          })),
          unmatched: holdingCompanyScanResults.unmatched.map(u => ({
            fileName: u.file.name,
            fileSize: u.file.size,
            fileType: u.file.type,
            reason: u.reason
          }))
        };
        localStorage.setItem('holdingCompanyDraft_scanResults', JSON.stringify(scanResultsMeta));
      }
      
      // 显示成功提示
      setShowDraftSavedSuccess(true);
      
      // 延迟关闭模态框和隐藏提示，让用户看到成功提示
      setTimeout(() => {
        setShowHoldingCompanyModal(false);
        // 延长提示显示时间，让用户看到提示
        setTimeout(() => {
          setShowDraftSavedSuccess(false);
        }, 1000);
      }, 1500);
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft. Please try again.');
    }
  };

  const handleCompleteHoldingCompanyKYB = () => {
    const allFiles = [...Object.values(holdingCompanyUploadedFiles), ...holdingCompanyBulkFiles];
    if (allFiles.length > 0) {
      // 清除草稿数据
      localStorage.removeItem('holdingCompanyDraft_crn');
      localStorage.removeItem('holdingCompanyDraft_info');
      localStorage.removeItem('holdingCompanyDraft_fetchState');
      localStorage.removeItem('holdingCompanyDraft_uploadedFiles');
      localStorage.removeItem('holdingCompanyDraft_bulkFiles');
      localStorage.removeItem('holdingCompanyDraft_scanResults');
      
      // 更新股权架构状态
      setOwnershipStructure(prev => ({
        ...prev,
        level2: [
          { name: 'James Wilson', ownership: 70, type: 'individual', level: 2 },
          { name: 'Charlotte Evans', ownership: 25, type: 'individual', level: 2 },
          { name: 'BVI Holdings Corp.', ownership: 5, type: 'company', jurisdiction: 'British Virgin Islands', level: 2 }
        ],
        analysisStage: 'final',
        holdingCompany: prev.holdingCompany ? { ...prev.holdingCompany, kybCompleted: true, documentsSubmitted: true } : null
      }));
      
      // 关闭模态框
      setShowHoldingCompanyModal(false);
    } else {
      alert('Please upload at least one document');
    }
  };

  // Dropzone配置
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      setHoldingCompanyBulkFiles(prev => [...prev, ...acceptedFiles]);
      
      // 触发AI扫描
      if (acceptedFiles.length > 0) {
        setHoldingCompanyAiScanning(true);
        setHoldingCompanyScanResults(null);
        
        // 模拟AI OCR扫描（2-3秒）
        setTimeout(() => {
          performHoldingCompanyAIScan(acceptedFiles);
        }, 2500);
      }
    },
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    multiple: true
  });

  const handleAcknowledge = () => {
    // Save ownership structure data
    localStorage.setItem('ownershipStructure', JSON.stringify(ownershipStructure));
    // Navigate to next step
    window.location.href = '/step4';
  };

  const handleSaveDraft = () => {
    // Save draft and return to previous step
    window.location.href = '/step2';
  };

  // AI提取的文档信息 - 从 localStorage 获取实际公司信息
  const documentInfo: DocumentInfo = useMemo(() => {
    // 从 step2 保存的数据中获取公司信息
    const savedCompanyName = typeof window !== 'undefined' ? localStorage.getItem('companyName') || 'VeriTrust Technology Limited' : 'VeriTrust Technology Limited';
    const savedCompanyCRN = typeof window !== 'undefined' ? localStorage.getItem('companyCRN') || '12345678-000-03-23-A' : '12345678-000-03-23-A';
    const savedCompanyAddress = typeof window !== 'undefined' ? localStorage.getItem('companyAddress') || '88 Finance Street, Central, Hong Kong' : '88 Finance Street, Central, Hong Kong';
    const savedCompanyRegDate = typeof window !== 'undefined' ? localStorage.getItem('companyRegDate') || 'March 15, 2023' : 'March 15, 2023';
    
    return {
      'certificate': {
        title: 'Certificate of Incorporation',
        fields: [
          { label: 'Company Name', value: savedCompanyName },
          { label: 'Date of Incorporation', value: savedCompanyRegDate },
          { label: 'Company Number', value: savedCompanyCRN },
          { label: 'Registered Address', value: savedCompanyAddress },
        ],
      },
      'business-registration': {
        title: 'Business Registration Certificate',
        fields: [
          { label: 'Business Registration Number', value: 'BR-2023-001234' },
          { label: 'Valid Until', value: 'March 14, 2025' },
          { label: 'Registered Address', value: savedCompanyAddress },
          { label: 'Nature of Business', value: 'Technology Services, Software Development' },
        ],
      },
      'articles': {
        title: 'Articles of Association',
        fields: [
          { label: 'Company Type', value: 'Private Limited Company' },
          { label: 'Registered Capital', value: 'HKD 1,000,000' },
          { label: 'Number of Directors', value: '3' },
          { label: 'Share Class', value: 'Ordinary Shares' },
        ],
      },
      'nnc1': {
        title: 'Incorporation Form (NNC1)',
        fields: [
          { label: 'Company Name', value: savedCompanyName },
          { label: 'Registered Office Address', value: savedCompanyAddress },
          { label: 'First Director', value: 'James Wilson' },
          { label: 'Company Secretary', value: 'Charlotte Evans' },
        ],
      },
      'license': {
      title: 'Business License',
      fields: [
        { label: 'License Number', value: 'LIC-2023-001234' },
        { label: 'Issue Date', value: 'January 10, 2023' },
        { label: 'Valid Until', value: 'January 9, 2026' },
        { label: 'Scope of License', value: 'Technology Services, Software Development, Consulting Services' },
      ],
    },
    'aml-policy': {
      title: 'AML/CTF Policy',
      fields: [
        { label: 'Policy Version', value: 'v2.1' },
        { label: 'Effective Date', value: 'June 1, 2023' },
        { label: 'Last Updated', value: 'March 15, 2024' },
        { label: 'Compliance Status', value: 'Approved' },
      ],
    },
    'source-of-funds-wealth': {
      title: 'Source of Funds & Source of Wealth',
      fields: [
        { label: 'Source of Funds', value: 'Business Income, Investment Returns' },
        { label: 'Source of Wealth', value: 'Business Income, Investment Returns' },
        { label: 'Consistency', value: 'Consistent' },
        { label: 'Verification Status', value: 'Verified' },
      ],
    },
    'source-of-funds': {
      title: 'Source of Funds',
      fields: [
        { label: 'Source of Funds', value: 'Business Income, Investment Returns' },
        { label: 'Primary Source', value: 'Business Income' },
        { label: 'Verification Status', value: 'Verified' },
      ],
    },
      'source-of-wealth': {
        title: 'Source of Wealth',
        fields: [
          { label: 'Source of Wealth', value: 'Business Income, Investment Returns' },
          { label: 'Primary Source', value: 'Business Income' },
          { label: 'Verification Status', value: 'Verified' },
        ],
      },
    };
  }, []);

  return (
    <div className="flex flex-1 flex-col p-4 sm:p-6 md:px-10 lg:px-20 py-8">
      {/* Holding Company KYB Modal */}
      {showHoldingCompanyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="flex flex-col gap-6 p-6 md:p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto" style={{ maxWidth: '1024px' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-text-primary">
                Holding Company KYB - {ownershipStructure.holdingCompany?.name}
              </h2>
              <button
                onClick={() => setShowHoldingCompanyModal(false)}
                className="p-2 text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-white/10"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Automated Verification Section */}
            <section className="flex flex-col gap-4">
              <h3 className="text-lg font-bold text-text-primary">Automated Verification</h3>
              
              {/* AI Auto-fetch Section */}
              {holdingCompanyFetchState !== 'confirmed' && (
                <div className="flex flex-col gap-4">
                  {/* AI Processing State */}
                  {holdingCompanyFetchState === 'processing' && (
                    <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary animate-pulse">auto_awesome</span>
                        </div>
                        <p className="text-sm font-medium text-text-primary">
                          AI is fetching company information from {getHoldingCompanyConfig().registry}...
                        </p>
                      </div>
                      <div className="w-full h-1 bg-border-dark rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full" 
                          style={{ 
                            animation: 'progress-slide 1.5s ease-in-out infinite'
                          }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* AI Fetch Result */}
                  {holdingCompanyFetchState === 'success' && holdingCompanyInfo && (
                    <div className="flex flex-col gap-4 p-6 rounded-lg bg-primary/10 border border-primary/20">
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary">check_circle</span>
                        </div>
                        <div className="flex-1 flex flex-col gap-3">
                          <div className="flex items-center gap-2">
                            <h4 className="text-base font-semibold text-text-primary">Company Information Retrieved</h4>
                            <span className="px-2 py-0.5 text-xs font-medium text-primary bg-primary/20 rounded-full">98.5% confidence</span>
                          </div>
                          <div className="flex flex-col gap-3 text-sm bg-card-dark p-4 rounded-lg border border-border-dark">
                            {/* Company Name (Editable) */}
                            <div className="flex flex-col gap-1">
                              <span className="text-text-secondary text-xs">Company Name</span>
                              <input
                                type="text"
                                value={holdingCompanyInfo.companyName}
                                onChange={(e) => setHoldingCompanyInfo({ ...holdingCompanyInfo, companyName: e.target.value })}
                                className="w-full rounded-lg border border-border-dark bg-background-dark px-3 py-2 text-text-primary text-base font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                              />
                            </div>
                            
                            {/* Registration Number (Editable) */}
                            <div className="flex flex-col gap-1">
                              <span className="text-text-secondary text-xs">Registration Number</span>
                              <input
                                type="text"
                                value={holdingCompanyInfo.crn}
                                onChange={(e) => setHoldingCompanyInfo({ ...holdingCompanyInfo, crn: e.target.value })}
                                className="w-full rounded-lg border border-border-dark bg-background-dark px-3 py-2 text-text-primary text-base font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                              />
                            </div>
                            
                            {/* Registration Date (Privacy Protected) */}
                            <div className="flex flex-col gap-1">
                              <span className="text-text-secondary text-xs">Registration Date</span>
                              <div className="flex items-center gap-2">
                                <span className="text-text-primary text-base font-medium">{getHoldingCompanyPrivacyDate(holdingCompanyInfo.regDate)}</span>
                                <span className="text-text-secondary text-xs">(Privacy Protected)</span>
                              </div>
                            </div>
                            
                            {/* Registered Address (Privacy Protected) */}
                            <div className="flex flex-col gap-1">
                              <span className="text-text-secondary text-xs">Registered Address</span>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-text-primary text-base font-medium">
                                  {getHoldingCompanyPrivacyAddress(holdingCompanyInfo.address)}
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
                              💡 Source: {getHoldingCompanyConfig().registry}
                            </p>
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={handleConfirmHoldingCompanyInfo}
                              className="flex-1 h-10 rounded-lg bg-primary text-background-dark font-semibold text-sm hover:bg-primary/90 transition-colors"
                            >
                              Confirm & Use
                            </button>
                            <button
                              onClick={() => setHoldingCompanyFetchState('idle')}
                              className="flex-1 h-10 rounded-lg border border-border-dark text-text-primary font-semibold text-sm hover:bg-white/5 transition-colors"
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Manual Input */}
                  {holdingCompanyFetchState === 'idle' && (
                    <div className="flex flex-col md:flex-row md:items-end gap-4">
                      <label className="flex flex-col min-w-40 flex-1">
                        <p className="text-text-secondary text-base font-medium leading-normal pb-2">
                          {getHoldingCompanyConfig().crnLabel}
                        </p>
                        <input
                          type="text"
                          value={holdingCompanyCrnInput}
                          onChange={(e) => setHoldingCompanyCrnInput(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleFetchHoldingCompanyRegistry();
                            }
                          }}
                          className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-text-primary focus:outline-0 focus:ring-2 focus:ring-primary/50 border border-border-dark bg-card-dark hover:border-primary/50 focus:border-primary h-14 placeholder:text-text-secondary p-[15px] text-base font-normal leading-normal transition-colors"
                          placeholder="Enter company registration number"
                        />
                      </label>
                      <button
                        onClick={handleFetchHoldingCompanyRegistry}
                        className="flex items-center justify-center rounded-lg h-14 bg-primary/20 text-primary hover:bg-primary/30 gap-2 text-base font-bold leading-normal tracking-[0.015em] px-6 transition-colors"
                      >
                        <span className="material-symbols-outlined">auto_awesome</span>
                        <span>Fetch from Registry</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Confirmed Company Information */}
              {holdingCompanyFetchState === 'confirmed' && holdingCompanyInfo && (
                <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">verified</span>
                    </div>
                    <div className="flex-1 flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-semibold text-text-primary">Company Information Confirmed</h4>
                        <span className="px-2 py-0.5 text-xs font-medium text-primary bg-primary/20 rounded-full">Verified</span>
                      </div>
                      <div className="flex flex-col gap-2 text-sm bg-card-dark p-4 rounded-lg border border-border-dark">
                        <div className="flex items-center justify-between">
                          <span className="text-text-secondary">Company Name:</span>
                          <span className="text-text-primary font-semibold">{holdingCompanyInfo.companyName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-text-secondary">Registration Number:</span>
                          <span className="text-text-primary font-semibold">{holdingCompanyInfo.crn}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-text-secondary">Registration Date:</span>
                          <div className="flex items-center gap-2">
                            <span className="text-text-primary font-medium">{getHoldingCompanyPrivacyDate(holdingCompanyInfo.regDate)}</span>
                            <span className="text-text-secondary text-xs">(Privacy Protected)</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-text-secondary">Registered Address:</span>
                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            <span className="text-text-primary font-medium text-right">
                              {getHoldingCompanyPrivacyAddress(holdingCompanyInfo.address)}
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
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Document Upload Section */}
            {holdingCompanyFetchState === 'confirmed' && (
              <section className="flex flex-col gap-4">
                <h3 className="text-lg font-bold text-text-primary">Upload Checklist</h3>
                <p className="text-sm text-text-secondary">
                  Please upload the basic company registration documents. No license, AML Policy, or source of funds documents are required.
                </p>

                {/* File Upload Area */}
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-primary bg-primary/10'
                      : 'border-border-dark hover:border-primary/50'
                  }`}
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
                {holdingCompanyAiScanning && (
                  <div className="flex flex-col gap-3 p-6 rounded-lg bg-primary/10 border border-primary/20">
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
                {holdingCompanyScanResults && (() => {
                  // 计算材料清单总共需要的文件数量
                  const requiredDocs = getHoldingCompanyRequiredDocs();
                  const totalRequiredDocs = requiredDocs.length;
                  const matchedCount = holdingCompanyScanResults.matched.length;
                  
                  return (
                    <div className="flex flex-col gap-3">
                      {/* Matched Files */}
                      {holdingCompanyScanResults.matched.length > 0 && (
                        <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-primary">auto_awesome</span>
                            <p className="text-sm font-semibold text-text-primary">
                              {matchedCount}/{totalRequiredDocs} files automatically identified and matched
                            </p>
                          </div>
                          <div className="space-y-2">
                            {holdingCompanyScanResults.matched.map((match, index) => (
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
                      {holdingCompanyScanResults.unmatched.length > 0 && (
                        <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-warning">warning</span>
                            <p className="text-sm font-semibold text-text-primary">
                              {holdingCompanyScanResults.unmatched.length} file(s) could not be automatically matched
                            </p>
                          </div>
                          <div className="space-y-3">
                            {holdingCompanyScanResults.unmatched.map((unmatch, index) => (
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

                {/* Bulk Uploaded Files - Only show when not scanning */}
                {holdingCompanyBulkFiles.length > 0 && !holdingCompanyAiScanning && (
                  <div className="flex flex-col gap-3" style={{ width: '100%' }}>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-sm font-semibold text-text-primary">Uploaded Files (Not Auto-Matched):</h3>
                      <p className="text-xs text-text-secondary">
                        These files were uploaded but could not be automatically matched to the document checklist below. Please manually upload them to the corresponding checklist items.
                      </p>
                    </div>
                    <div className="space-y-2" style={{ width: '100%' }}>
                      {holdingCompanyBulkFiles.map((file, index) => (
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
                            onClick={() => setHoldingCompanyBulkFiles(prev => prev.filter((_, i) => i !== index))}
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
                <div className="flex flex-col gap-4">
                  {getHoldingCompanyRequiredDocs().map((doc, index) => {
                    const uploadedFile = holdingCompanyUploadedFiles[doc.type];
                    const isUploaded = !!uploadedFile;
                    return (
                      <div
                        key={doc.type}
                        className={`flex flex-col gap-3 rounded-lg p-4 border transition-colors ${
                          isUploaded
                            ? 'bg-primary/10 border-primary/20'
                            : 'bg-transparent border-dashed border-border-dark hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1" style={{ minWidth: '0' }}>
                            <div className="flex size-10 items-center justify-center rounded-full bg-white/10 text-text-secondary flex-shrink-0">
                              <span className="material-symbols-outlined">description</span>
                            </div>
                            <div className="flex flex-col" style={{ minWidth: '0', flex: '1' }}>
                              <p className="text-text-primary text-base font-medium leading-normal">
                                <span className="text-primary font-semibold mr-2">{index + 1}.</span>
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
                                    setHoldingCompanyUploadedFiles(prev => ({ ...prev, [doc.type]: file }));
                                  }
                                };
                                input.click();
                              }}
                              className="flex items-center justify-center rounded-lg h-10 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-primary gap-2 text-sm font-bold leading-normal tracking-[0.015em] px-4 transition-colors flex-shrink-0"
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
                              onClick={(e) => {
                                e.stopPropagation();
                                setHoldingCompanyUploadedFiles(prev => {
                                  const newFiles = { ...prev };
                                  delete newFiles[doc.type];
                                  return newFiles;
                                });
                              }}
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
              </section>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-6 border-t border-border-dark">
              <button
                onClick={handleCompleteHoldingCompanyKYB}
                disabled={holdingCompanyFetchState !== 'confirmed' || !areAllHoldingCompanyDocsUploaded()}
                className="btn-nav-forward flex w-full sm:w-auto items-center justify-center rounded-lg h-14 bg-primary text-background-dark hover:bg-primary/90 gap-2 text-base font-bold leading-normal tracking-[0.015em] px-8 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title={
                  holdingCompanyFetchState !== 'confirmed' 
                    ? 'Please confirm company information first'
                    : !areAllHoldingCompanyDocsUploaded()
                    ? 'Please upload all required documents'
                    : ''
                }
              >
                <span>Complete KYB</span>
                <span className="material-symbols-outlined">check_circle</span>
              </button>
              
              {/* Save Draft Button with Success Toast */}
              <div className="relative flex w-full sm:w-auto">
                <button
                  onClick={handleSaveHoldingCompanyDraft}
                  className="btn-nav-back flex w-full sm:w-auto items-center justify-center rounded-lg h-14 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-white gap-2 text-base font-bold leading-normal tracking-[0.015em] px-8 transition-colors"
                >
                  <span className="material-symbols-outlined">save</span>
                  <span>Save Draft & Return</span>
                </button>
                
                {/* Success Toast - 显示在按钮旁边 */}
                {showDraftSavedSuccess && (
                  <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary/10 border border-primary/20 shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-left-2 duration-300 whitespace-nowrap">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
                    </div>
                    <span className="text-sm font-medium text-text-primary">Draft saved</span>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="w-full" style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Page Header */}
        <div className="flex flex-col gap-3 mb-8" style={{ width: '100%' }}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-text-primary">Step 3 of 9: Document Review & UBO Identification</p>
          </div>
          <div className="h-1 w-full rounded-full bg-border-dark">
            <div className="h-1 w-[33%] rounded-full bg-primary transition-all duration-300"></div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex flex-col gap-8" style={{ width: '100%' }}>
          {/* Top Section: Two Column Layout - Document Viewer and AI Info Card */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" style={{ width: '100%' }}>
            {/* Left Pane: Document Viewer */}
            <Card className="flex flex-col gap-4 p-4" style={{ width: '100%' }}>
              <div className="flex items-center pb-2 border-b border-border-dark">
                <div className="flex flex-wrap gap-2">
                  {documents.map((doc) => {
                    const isConfirmed = isDocumentConfirmed(doc.id);
                    return (
                      <button
                        key={doc.id}
                        onClick={() => handleDocumentClick(doc.id)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-300 ease-in-out flex items-center gap-2 ${
                          selectedDocument === doc.id
                            ? 'bg-primary text-background-dark border-primary shadow-lg shadow-primary/20'
                            : isConfirmed
                            ? 'bg-transparent border-primary/30 text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                            : 'bg-transparent border-border-dark text-text-primary hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98]'
                        }`}
                      >
                        <span>{doc.name}</span>
                        {isConfirmed && (
                          <span 
                            className={`material-symbols-outlined ${selectedDocument === doc.id ? 'text-background-dark' : 'text-primary'}`} 
                            style={{ fontSize: '16px' }} 
                            title="Information confirmed"
                          >
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Document Viewer */}
              <div 
                ref={documentViewerRef}
                className="relative w-full h-full min-h-[600px] flex-grow rounded-lg overflow-hidden bg-black/20"
                onClick={(e) => {
                  // 如果点击的不是高亮块或调整大小手柄，取消选中
                  const target = e.target as HTMLElement;
                  if (!target.closest('.absolute.border-2') && !target.classList.contains('resize-handle')) {
                    setSelectedHighlight(null);
                  }
                }}
                onMouseLeave={() => {
                  if (draggingHighlight !== null) {
                    setDraggingHighlight(null);
                    setDragStart(null);
                  }
                  if (resizingHighlight !== null) {
                    setResizingHighlight(null);
                    setResizeStart(null);
                  }
                }}
              >
                {/* Zoom Controls - Top Right */}
                <div className="absolute top-2 right-2 z-10 flex gap-2">
                  {/* Add/Delete Highlight Button */}
                  <button
                    onClick={selectedHighlight !== null ? handleDeleteHighlight : handleAddHighlight}
                    className="w-10 h-10 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-white/10 bg-black/50 backdrop-blur-sm"
                    title={selectedHighlight !== null ? "Delete Selected Area" : "Add Recognition Area"}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>
                      {selectedHighlight !== null ? 'remove' : 'add_box'}
                    </span>
                  </button>
                  <button
                    onClick={handleZoomIn}
                    className="w-10 h-10 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-white/10 bg-black/50 backdrop-blur-sm"
                    title="Zoom In"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>zoom_in</span>
                  </button>
                  <button
                    onClick={handleZoomOut}
                    className="w-10 h-10 flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-white/10 bg-black/50 backdrop-blur-sm"
                    title="Zoom Out"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>zoom_out</span>
                  </button>
                </div>
                <div
                  ref={imageContainerRef}
                  className="w-full h-full bg-center bg-no-repeat bg-contain"
                  style={{
                    backgroundImage: `url("/Certificate of incorporation.png")`,
                    transform: `scale(${zoomLevel / 100})`,
                    transformOrigin: 'top left',
                    width: `${100 / (zoomLevel / 100)}%`,
                    height: `${100 / (zoomLevel / 100)}%`,
                  }}
                >
                  {/* OCR Highlight Overlays - Draggable */}
                  {ocrHighlights.map((highlight) => {
                    const colorClasses = {
                      blue: 'border-blue-400/50 bg-blue-400/20',
                      purple: 'border-purple-400/50 bg-purple-400/20',
                      green: 'border-green-400/50 bg-green-400/20',
                      orange: 'border-orange-400/50 bg-orange-400/20',
                      pink: 'border-pink-400/50 bg-pink-400/20',
                      cyan: 'border-cyan-400/50 bg-cyan-400/20',
                      indigo: 'border-indigo-400/50 bg-indigo-400/20',
                      yellow: 'border-yellow-400/50 bg-yellow-400/20',
                      teal: 'border-teal-400/50 bg-teal-400/20',
                      amber: 'border-amber-400/50 bg-amber-400/20'
                    };
                    
                    return (
                      <div
                        key={highlight.id}
                        className={`absolute border-2 ${colorClasses[highlight.color as keyof typeof colorClasses]} transition-opacity hover:opacity-80 ${
                          draggingHighlight === highlight.id || resizingHighlight === highlight.id 
                            ? 'opacity-100 z-50' 
                            : selectedHighlight === highlight.id
                            ? 'opacity-100 z-45 border-opacity-100'
                            : 'z-40'
                        }`}
                        style={{
                          top: `${highlight.top}%`,
                          left: `${highlight.left}%`,
                          width: `${highlight.width}%`,
                          height: `${highlight.height}%`,
                        }}
                        onMouseDown={(e) => {
                          // Only start dragging if not clicking on resize handle
                          if ((e.target as HTMLElement).classList.contains('resize-handle')) return;
                          handleHighlightMouseDown(e, highlight.id);
                        }}
                        title="Drag to reposition"
                      >
                        {/* Resize Handle - Bottom Right Corner */}
                        <div
                          className="resize-handle absolute bottom-0 right-0 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nwse-resize opacity-80 hover:opacity-100 transition-opacity"
                          style={{
                            transform: 'translate(50%, 50%)',
                            zIndex: 60
                          }}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            handleResizeMouseDown(e, highlight.id);
                          }}
                          title="Drag to resize"
                        />
                      </div>
                    );
                  })}
                </div>
                
                {/* Page Navigation Controls - Bottom */}
                {/* Previous Page Button - Bottom Left */}
                <button
                  onClick={() => {
                    if (currentPage > 1) {
                      setCurrentPage(prev => prev - 1);
                    }
                  }}
                  disabled={currentPage === 1}
                  className={`absolute bottom-4 left-4 z-10 w-12 h-12 flex items-center justify-center text-text-secondary transition-all rounded-lg backdrop-blur-sm ${
                    currentPage === 1
                      ? 'opacity-40 cursor-not-allowed bg-black/30'
                      : 'hover:text-text-primary hover:bg-white/10 bg-black/50 cursor-pointer'
                  }`}
                  title="Previous Page"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>
                    chevron_left
                  </span>
                </button>
                
                {/* Next Page Button - Bottom Right */}
                <button
                  onClick={() => {
                    if (currentPage < totalPages) {
                      setCurrentPage(prev => prev + 1);
                    }
                  }}
                  disabled={currentPage === totalPages}
                  className={`absolute bottom-4 right-4 z-10 w-12 h-12 flex items-center justify-center text-text-secondary transition-all rounded-lg backdrop-blur-sm ${
                    currentPage === totalPages
                      ? 'opacity-40 cursor-not-allowed bg-black/30'
                      : 'hover:text-text-primary hover:bg-white/10 bg-black/50 cursor-pointer'
                  }`}
                  title="Next Page"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>
                    chevron_right
                  </span>
                </button>
                
                {/* Page Indicator - Bottom Center */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-3 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm text-text-secondary text-sm font-medium">
                  {currentPage} / {totalPages}
                </div>
              </div>
            </Card>

            {/* Right Pane: AI提取的文档信息卡片 */}
            {showDocumentInfo && documentInfo[selectedDocument] ? (
              <Card className="flex flex-col gap-4 p-6 bg-primary/5 border border-primary/20" style={{ width: '100%' }}>
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-text-primary flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">auto_awesome</span>
                    AI Extracted Information
                  </h4>
                  <button
                    onClick={() => setShowDocumentInfo(false)}
                    className="p-1 text-text-secondary hover:text-text-primary transition-colors rounded-lg hover:bg-white/10"
                    title="Close"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
                  </button>
                </div>
                
                {/* Warning Notice */}
                <div className="flex items-start gap-3 p-3 rounded-lg bg-warning/10 border border-warning/20">
                  <span className="material-symbols-outlined text-warning mt-0.5 flex-shrink-0" style={{ fontSize: '20px' }}>info</span>
                  <p className="text-xs text-warning leading-relaxed">
                    <strong>Please verify the accuracy:</strong> The information displayed has been extracted using OCR technology and may contain inaccuracies due to document quality, clarity, or other factors. Please carefully review each field and manually correct any errors you find.
                  </p>
                </div>
                
                <div className="flex flex-col gap-3">
                  {documentInfo[selectedDocument].fields.map((field, index) => {
                    const fieldValue = getFieldValue(selectedDocument, index, field.value);
                    const isConfirmedDoc = isConfirmed[selectedDocument];
                    
                    return (
                      <div
                        key={index}
                        className="flex flex-col gap-1 p-3 rounded-lg bg-white/5 border border-border-dark"
                      >
                        <span className="text-xs text-text-secondary font-medium">{field.label}</span>
                        {isConfirmedDoc ? (
                          <span className="text-sm text-text-primary font-semibold flex items-center gap-2">
                            {fieldValue}
                            <span className="material-symbols-outlined text-primary text-base" title="Confirmed">check_circle</span>
                          </span>
                        ) : (
                          <input
                            type="text"
                            value={fieldValue}
                            onChange={(e) => handleFieldChange(selectedDocument, index, e.target.value)}
                            className="text-sm text-text-primary font-semibold bg-background-dark border border-border-dark rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-colors"
                            placeholder={field.value}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                
                {!isConfirmed[selectedDocument] && (
                  <button
                    onClick={() => handleConfirmInformation(selectedDocument)}
                    className="w-full px-4 py-2.5 rounded-lg bg-primary text-background-dark font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check_circle</span>
                    Confirm Information Accuracy
                  </button>
                )}
                
                {isConfirmed[selectedDocument] && (
                  <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">verified</span>
                      <span className="text-sm text-primary font-medium">Information confirmed and saved</span>
                    </div>
                    <button
                      onClick={() => handleEditInformation(selectedDocument)}
                      className="px-3 py-1.5 rounded-lg bg-transparent border border-primary/30 text-primary text-xs font-medium hover:bg-primary/20 hover:border-primary/50 transition-colors flex items-center gap-1.5"
                      title="Edit information"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>edit</span>
                      Edit
                    </button>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="flex items-center justify-center p-6 bg-white/5 border border-border-dark" style={{ width: '100%', minHeight: '600px' }}>
                <p className="text-text-secondary text-center">Click on a document button to view AI extracted key information</p>
              </Card>
            )}
          </div>

          {/* Bottom Section: AI Analysis & Next Steps */}
          <Card className="flex flex-col gap-6 p-6" style={{ width: '100%' }}>
            <h3 className="text-xl font-bold leading-tight tracking-[-0.015em] text-text-primary">
              AI Analysis & Next Steps
            </h3>

            <div className="flex flex-col gap-4 flex-grow">
              {/* Analysis Complete Message */}
              <div className="flex items-start gap-4 p-4 rounded-lg bg-primary/10 border border-primary/20">
                <span className="material-symbols-outlined text-primary flex-shrink-0" style={{ fontSize: '24px', display: 'inline-block', verticalAlign: 'top', marginTop: '2px' }}>task_alt</span>
                <p className="text-text-primary flex-1" style={{ lineHeight: '1.5' }}>
                  {ownershipStructure.analysisStage === 'final' 
                    ? `Analysis complete. Identified ${ownershipStructure.level2.filter(u => u.type === 'individual' || u.ownership >= 10).length} Ultimate Beneficial Owner(s) requiring verification.`
                    : ownershipStructure.analysisStage === 'holding-company-detected'
                    ? 'Holding company detected. Please submit basic company registration documents for the holding company.'
                    : 'Analysis in progress...'
                  }
                </p>
              </div>

              {/* Level 1: 控股公司 */}
              {ownershipStructure.level1.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h4 className="text-text-secondary font-semibold">Level 1: Direct Shareholders</h4>
                  <div className="flex flex-col gap-3 p-4 rounded-lg bg-white/5">
                    {ownershipStructure.level1.map((ubo, index) => (
                      <div
                        key={index}
                        className={`flex justify-between items-center py-2 ${
                          index < ownershipStructure.level1.length - 1 ? 'border-b border-border-dark' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-text-primary">{ubo.name}</p>
                          {/* 类型标签 */}
                          {ubo.type === 'individual' ? (
                            <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded">
                              Natural Person
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-xs bg-warning/20 text-warning rounded">
                              Corporate
                            </span>
                          )}
                          {ubo.type === 'company' && (
                            <span className="px-2 py-0.5 text-xs bg-primary/20 text-primary rounded">
                              {ubo.jurisdiction}
                            </span>
                          )}
                        </div>
                        <p className="text-text-primary font-medium">{ubo.ownership}% Ownership</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 控股公司KYB提示 */}
              {ownershipStructure.analysisStage === 'holding-company-detected' && (
                <div className="flex items-start gap-4 p-4 rounded-lg bg-primary/10 border border-primary/20">
                  <span className="material-symbols-outlined text-primary flex-shrink-0" style={{ fontSize: '24px', display: 'inline-block', verticalAlign: 'top', marginTop: '2px' }}>info</span>
                  <div className="flex flex-col gap-2 flex-1">
                    <p className="text-text-primary font-semibold" style={{ lineHeight: '1.5' }}>
                      Holding Company Detected
                    </p>
                    <p className="text-text-primary text-sm" style={{ lineHeight: '1.5' }}>
                      We detected a holding company ({ownershipStructure.holdingCompany?.name}) with 100% ownership. 
                      Please submit the basic company registration documents for this holding company. 
                      No license, AML Policy, or source of funds documents are required.
                    </p>
                    <button
                      onClick={handleHoldingCompanyKYBComplete}
                      className="self-start mt-2 px-4 py-2 rounded-lg bg-primary text-background-dark font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>upload_file</span>
                      Submit Holding Company Documents
                    </button>
                  </div>
                </div>
              )}

              {/* Level 2: 最终受益人 */}
              {ownershipStructure.level2.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h4 className="text-text-secondary font-semibold">Level 2: Ultimate Beneficial Owners (UBOs)</h4>
                  <div className="flex flex-col gap-3 p-4 rounded-lg bg-white/5">
                    {ownershipStructure.level2.map((ubo, index) => (
                      <div
                        key={index}
                        className={`flex justify-between items-center py-2 ${
                          index < ownershipStructure.level2.length - 1 ? 'border-b border-border-dark' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-text-primary">{ubo.name}</p>
                          {/* 类型标签 */}
                          {ubo.type === 'individual' ? (
                            <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded">
                              Natural Person
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-xs bg-warning/20 text-warning rounded">
                              Corporate
                            </span>
                          )}
                          {ubo.type === 'company' && ubo.ownership >= 10 && (
                            <span className="px-2 py-0.5 text-xs bg-warning/20 text-warning rounded">
                              Requires KYB
                            </span>
                          )}
                          {ubo.type === 'company' && ubo.ownership < 10 && (
                            <span className="px-2 py-0.5 text-xs bg-text-secondary/20 text-text-secondary rounded">
                              &lt;10% (No KYB required)
                            </span>
                          )}
                        </div>
                        <p className="text-text-primary font-medium">{ubo.ownership}% Ownership</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 完成提示 */}
              {ownershipStructure.analysisStage === 'final' && (
                <div className="flex items-start gap-4 p-4 rounded-lg bg-primary/10 border border-primary/20">
                  <span className="material-symbols-outlined text-primary flex-shrink-0" style={{ fontSize: '24px', display: 'inline-block', verticalAlign: 'top', marginTop: '2px' }}>check_circle</span>
                  <div className="flex flex-col gap-1 flex-1">
                    <p className="text-text-primary font-semibold" style={{ lineHeight: '1.5' }}>
                      Ownership Structure Analysis Complete
                    </p>
                    <p className="text-text-primary text-sm" style={{ lineHeight: '1.5' }}>
                      All UBOs with ownership &gt;10% have been identified. The BVI company with 5% ownership does not require further KYB verification per compliance rules.
                    </p>
                  </div>
                </div>
              )}

              {/* Warning Alert */}
              {hasExpiringDocument && (
                <div className="flex items-start gap-4 p-4 rounded-lg bg-warning/10 border border-warning/20">
                  <span className="material-symbols-outlined text-warning flex-shrink-0" style={{ fontSize: '24px', display: 'inline-block', verticalAlign: 'top', marginTop: '2px' }}>warning</span>
                  <p className="text-warning flex-1" style={{ lineHeight: '1.5' }}>
                    Alert: The &apos;Business Registration Certificate&apos; on file is expiring in 14 days.
                  </p>
                </div>
              )}

              {/* Unconfirmed Documents Alert */}
              {!areAllDocumentsConfirmed() && (
                <div className="flex items-start gap-4 p-4 rounded-lg bg-warning/10 border border-warning/20">
                  <span className="material-symbols-outlined text-warning flex-shrink-0" style={{ fontSize: '24px', display: 'inline-block', verticalAlign: 'top', marginTop: '2px' }}>info</span>
                  <div className="flex flex-col gap-2 flex-1">
                    <p className="text-warning font-semibold" style={{ lineHeight: '1.5' }}>
                      Please confirm all document information before proceeding
                    </p>
                    <p className="text-warning text-sm" style={{ lineHeight: '1.5' }}>
                      Unconfirmed documents: {getAllUnconfirmedDocuments().map(doc => doc.name).join(', ')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-auto flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-6 border-t border-border-dark">
              <button
                id="acknowledge-proceed-btn"
                onClick={handleAcknowledge}
                disabled={!canProceedToNextStep()}
                className={`btn-nav-forward flex w-full sm:w-auto items-center justify-center rounded-lg h-14 px-8 text-base font-bold leading-normal tracking-[0.015em] transition-colors gap-2 ${
                  canProceedToNextStep()
                    ? 'text-background-dark bg-primary hover:bg-primary/90'
                    : 'text-text-secondary bg-white/5 cursor-not-allowed opacity-50'
                }`}
                title={
                  !areAllDocumentsConfirmed() 
                    ? 'Please confirm all document information before proceeding'
                    : ownershipStructure.analysisStage !== 'final'
                    ? 'Please complete the holding company KYB process'
                    : ''
                }
              >
                <span>Acknowledge & Proceed to Ownership Structure</span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button
                id="save-draft-return-btn"
                onClick={handleSaveDraft}
                className="btn-nav-back flex w-full sm:w-auto items-center justify-center rounded-lg h-14 border border-border-dark bg-transparent hover:bg-white/5 text-text-primary hover:text-white gap-2 text-base font-bold leading-normal tracking-[0.015em] px-8 transition-colors"
              >
                <span>Save Draft & Return</span>
              </button>
            </div>
          </Card>
        </main>
      </div>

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
    </div>
  );
}


