'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from '@/components/shared/Card';

interface Shareholder {
  name: string;
  ownership: number;
  role: string;
  type?: 'individual' | 'company';
  jurisdiction?: string;
  avatar?: string;
}

interface UBO {
  name: string;
  ownership: number;
  type: 'individual' | 'company';
  jurisdiction?: string;
  level?: number;
  requiresKYB?: boolean;
  kybCompleted?: boolean;
  avatar?: string;
}

interface OwnershipStructure {
  level1: UBO[];
  level2: UBO[];
  holdingCompany: {
    name: string;
    jurisdiction: string;
    documentsSubmitted: boolean;
    kybCompleted: boolean;
  } | null;
  analysisStage: string;
}

export default function Step4Page() {
  // Initialize from localStorage if available, otherwise use empty string
  const [companyName, setCompanyName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('companyName') || '';
    }
    return '';
  });
  const [companyCRN, setCompanyCRN] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('companyCRN') || '';
    }
    return '';
  });
  const [companyAddress, setCompanyAddress] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('companyAddress') || '';
    }
    return '';
  });
  const [shareholders, setShareholders] = useState<Shareholder[]>([]);
  const [level1Shareholders, setLevel1Shareholders] = useState<Shareholder[]>([]);
  const [level2Shareholders, setLevel2Shareholders] = useState<Shareholder[]>([]);
  const [ownershipStructure, setOwnershipStructure] = useState<OwnershipStructure | null>(null);
  const [level1CompanyRegInfo, setLevel1CompanyRegInfo] = useState<Record<string, { crn?: string; address?: string }>>({});
  const [currentScale, setCurrentScale] = useState<number>(1);
  const [isDetecting, setIsDetecting] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [editingData, setEditingData] = useState<{
    level2: Record<number, { name: string; ownership: number }>;
    level1: Record<number, { name: string; ownership: number }>;
    company: { name: string };
  }>({
    level2: {},
    level1: {},
    company: { name: '' }
  });
  const [validationErrors, setValidationErrors] = useState<{
    level2?: string;
    level1?: string;
  }>({});

  const minScale = 0.5;
  const maxScale = 1.5; // 降低最大缩放值，避免超出容器
  const scaleStep = 0.1;

  useEffect(() => {
    // Get company name from localStorage (saved in step2)
    let foundCompanyName = '';
    const savedCompanyName = localStorage.getItem('companyName');
    if (savedCompanyName) {
      foundCompanyName = savedCompanyName;
      console.log('Step4: Loaded company name from localStorage:', foundCompanyName);
      setCompanyName(savedCompanyName);
    } else {
      console.log('Step4: No companyName in localStorage, trying document info...');
      // Fallback: try to get from document info
      const confirmedDocInfo = localStorage.getItem('confirmedDocInfo_certificate');
      if (confirmedDocInfo) {
        try {
          const docInfo = JSON.parse(confirmedDocInfo);
          const companyNameField = docInfo.fields?.find((f: { label: string; value: string }) => f.label === 'Company Name');
          if (companyNameField?.value) {
            foundCompanyName = companyNameField.value;
            console.log('Step4: Loaded company name from document info:', foundCompanyName);
            setCompanyName(companyNameField.value);
          }
        } catch (e) {
          console.error('Error parsing document info:', e);
        }
      }
    }
    
    if (!foundCompanyName) {
      console.warn('Step4: No company name found, using default');
    }

    // Get company registration info from localStorage
    const savedCRN = localStorage.getItem('companyCRN');
    const savedAddress = localStorage.getItem('companyAddress');
    if (savedCRN) {
      setCompanyCRN(savedCRN);
    }
    if (savedAddress) {
      setCompanyAddress(savedAddress);
    }

    // Get ownership structure from step3
    const savedOwnershipStructure = localStorage.getItem('ownershipStructure');
    let parsedStructure: OwnershipStructure | null = null;
    const foundLevel1: Shareholder[] = [];
    let foundLevel2: Shareholder[] = [];
    
    if (savedOwnershipStructure) {
      try {
        parsedStructure = JSON.parse(savedOwnershipStructure);
        console.log('Step4: Loaded ownership structure from localStorage:', parsedStructure);
        setOwnershipStructure(parsedStructure);
        
        // Separate level1 and level2 shareholders for hierarchical display
        // Level 1: Holding companies (中间层)
        if (parsedStructure && parsedStructure.level1 && Array.isArray(parsedStructure.level1) && parsedStructure.level1.length > 0) {
          console.log('Step4: Processing level1 shareholders:', parsedStructure.level1);
          parsedStructure.level1.forEach((ubo: UBO) => {
            foundLevel1.push({
              name: ubo.name || 'Unknown',
              ownership: ubo.ownership || 0,
              role: ubo.type === 'company' ? 'Corporate' : 'Owner',
              type: ubo.type as 'individual' | 'company' | undefined,
              jurisdiction: ubo.jurisdiction,
            });
          });
        }
        
        // Level 2: UBOs (最上方)
        if (parsedStructure && parsedStructure.level2 && Array.isArray(parsedStructure.level2) && parsedStructure.level2.length > 0) {
          console.log('Step4: Processing level2 shareholders:', parsedStructure.level2);
          parsedStructure.level2.forEach((ubo: UBO) => {
            foundLevel2.push({
              name: ubo.name || 'Unknown',
              ownership: ubo.ownership || 0,
              role: ubo.type === 'individual' ? 'Natural Person' : 'Corporate',
              type: ubo.type as 'individual' | 'company' | undefined,
              jurisdiction: ubo.jurisdiction,
            });
          });
        }
        
        console.log('Step4: Built level1 shareholders:', foundLevel1);
        console.log('Step4: Built level2 shareholders:', foundLevel2);
      } catch (e) {
        console.error('Error parsing ownership structure:', e);
      }
    } else {
      console.log('Step4: No ownershipStructure found in localStorage, trying fallback...');
      // Fallback: try to get UBOs from old format
      const savedUBOs = localStorage.getItem('ubos');
      if (savedUBOs) {
        try {
          const ubos = JSON.parse(savedUBOs);
          foundLevel2 = ubos.map((ubo: UBO) => ({
            name: ubo.name || 'Unknown',
            ownership: ubo.ownership || 0,
            role: ubo.type === 'individual' ? 'Natural Person' : 'Owner',
            type: ubo.type,
            jurisdiction: ubo.jurisdiction,
            avatar: ubo.avatar
          }));
          console.log('Step4: Loaded UBOs from fallback:', foundLevel2);
        } catch (e) {
          console.error('Error parsing UBOs:', e);
        }
      }
    }

    // Set shareholders separately for hierarchical display
    if (foundLevel1.length > 0) {
      setLevel1Shareholders(foundLevel1);
    }
    if (foundLevel2.length > 0) {
      setLevel2Shareholders(foundLevel2);
    }
    
    // For backward compatibility, also set combined shareholders
    const allShareholders = [...foundLevel1, ...foundLevel2];
    if (allShareholders.length > 0) {
      console.log('Step4: Setting shareholders from localStorage data:', allShareholders);
      setShareholders(allShareholders);
      // If we have data, skip the detection animation
      console.log('Step4: Data found, skipping detection animation');
      setIsDetecting(false);
    } else {
      // Only show detection animation if no data found
      console.log('Step4: No shareholders found, will show detection animation');
      
      // Simulate AI detection (only if no data found)
      const detectOwnership = async () => {
        setIsDetecting(true);
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Only use default data if no data was found from localStorage
        if (allShareholders.length === 0 && !parsedStructure) {
          console.log('Step4: No data found, using default shareholders');
          const defaultShareholders: Shareholder[] = [
            { name: 'James Wilson', ownership: 60, role: 'Owner', type: 'individual' },
            { name: 'Charlotte Evans', ownership: 25, role: 'Owner', type: 'individual' },
            { name: 'Thomas Davies', ownership: 15, role: 'Owner', type: 'individual' }
          ];
          setShareholders(defaultShareholders);
          setLevel2Shareholders(defaultShareholders);
        }
        
        setIsDetecting(false);
      };

      detectOwnership();
    }
  }, []);

  // Update shareholders when ownershipStructure changes (backup mechanism)
  // This ensures data is updated if ownershipStructure changes after initial load
  useEffect(() => {
    if (ownershipStructure) {
      const level1: Shareholder[] = [];
      const level2: Shareholder[] = [];
      const regInfoMap: Record<string, { crn?: string; address?: string }> = {};
      
      // Pre-fetch company registration info for Level 1 companies
      const holdingCompanyInfo = localStorage.getItem('holdingCompanyDraft_info');
      const holdingCompanyCrn = localStorage.getItem('holdingCompanyDraft_crn');
      
      if (holdingCompanyInfo) {
        try {
          const info = JSON.parse(holdingCompanyInfo);
          const infoName = (info.companyName || '').trim();
          regInfoMap[infoName.toLowerCase()] = { crn: info.crn, address: info.address };
          console.log('Step4: Pre-loaded registration info for:', infoName, 'CRN:', info.crn);
        } catch (e) {
          console.error('Error parsing holding company info:', e);
        }
      }
      
      // Add level1 shareholders (holding companies)
      if (ownershipStructure.level1 && Array.isArray(ownershipStructure.level1) && ownershipStructure.level1.length > 0) {
        ownershipStructure.level1.forEach((ubo: UBO) => {
          const uboName = (ubo.name || '').trim();
          level1.push({
            name: uboName,
            ownership: ubo.ownership || 0,
            role: ubo.type === 'company' ? 'Corporate' : 'Owner',
            type: ubo.type,
            jurisdiction: ubo.jurisdiction,
          });
          
          // Try to match registration info
          if (ubo.type === 'company') {
            const matchedInfo = regInfoMap[uboName.toLowerCase()];
            if (matchedInfo) {
              regInfoMap[uboName] = matchedInfo;
            } else if (holdingCompanyCrn && ownershipStructure?.holdingCompany?.name) {
              const holdingCompanyName = (ownershipStructure.holdingCompany.name || '').trim();
              if (holdingCompanyName.toLowerCase() === uboName.toLowerCase()) {
                regInfoMap[uboName] = { crn: holdingCompanyCrn };
                console.log('Step4: Matched CRN from draft_crn for:', uboName);
              }
            }
            
            // If still no CRN, use sample based on jurisdiction
            if (!regInfoMap[uboName]?.crn && ubo.jurisdiction) {
              const sampleCRNs: Record<string, string> = {
                'Cayman Islands': 'CI-2023-001234',
                'British Virgin Islands': 'BVI-2023-001234',
                'Hong Kong': 'HK-12345678',
              };
              const sampleCRN = sampleCRNs[ubo.jurisdiction];
              if (sampleCRN) {
                regInfoMap[uboName] = { crn: sampleCRN };
                console.log('Step4: Using sample CRN for Level 1:', uboName, sampleCRN);
              }
            }
          }
        });
      }
      
      // Add level2 shareholders (UBOs)
      if (ownershipStructure.level2 && Array.isArray(ownershipStructure.level2) && ownershipStructure.level2.length > 0) {
        ownershipStructure.level2.forEach((ubo: UBO) => {
          const uboName = (ubo.name || '').trim();
          level2.push({
            name: uboName,
            ownership: ubo.ownership || 0,
            role: ubo.type === 'individual' ? 'Natural Person' : 'Corporate',
            type: ubo.type,
            jurisdiction: ubo.jurisdiction,
          });
          
          // For Level 2 companies, generate sample CRN if needed
          if (ubo.type === 'company' && !regInfoMap[uboName]?.crn && ubo.jurisdiction) {
            const sampleCRNs: Record<string, string> = {
              'British Virgin Islands': 'BVI-2023-001234',
              'Cayman Islands': 'CI-2023-001234',
              'Hong Kong': 'HK-12345678',
            };
            const sampleCRN = sampleCRNs[ubo.jurisdiction];
            if (sampleCRN) {
              regInfoMap[uboName] = { crn: sampleCRN };
              console.log('Step4: Using sample CRN for Level 2:', uboName, sampleCRN);
            }
          }
        });
      }
      
      // Update separate level lists
      if (level1.length > 0) {
        setLevel1Shareholders(level1);
      }
      if (level2.length > 0) {
        setLevel2Shareholders(level2);
      }
      
      // Store registration info map
      if (Object.keys(regInfoMap).length > 0) {
        setLevel1CompanyRegInfo(regInfoMap);
        console.log('Step4: Stored registration info map:', regInfoMap);
      }
      
      // Update combined list for backward compatibility
      const allShareholders = [...level1, ...level2];
      if (allShareholders.length > 0) {
        console.log('Step4: Updating shareholders from ownershipStructure change:', allShareholders);
        setShareholders(allShareholders);
      }
    }
  }, [ownershipStructure]);

  const updateScale = (newScale: number) => {
    const clampedScale = Math.max(minScale, Math.min(maxScale, newScale));
    setCurrentScale(clampedScale);
  };

  const handleZoomIn = () => {
    const newScale = Math.min(currentScale + scaleStep, maxScale);
    if (newScale > currentScale) {
      updateScale(newScale);
    }
  };

  const handleZoomOut = () => {
    const newScale = Math.max(currentScale - scaleStep, minScale);
    if (newScale < currentScale) {
      updateScale(newScale);
    }
  };

  const handleConfirm = () => {
    // Save ownership structure to localStorage
    localStorage.setItem('ownershipStructure', JSON.stringify({
      companyName,
      shareholders,
      ownershipStructure,
      confirmed: true
    }));
    
    // Navigate to next step
    window.location.href = '/step5';
  };

  const handleSaveDraft = () => {
    // Save as draft
    localStorage.setItem('ownershipStructure', JSON.stringify({
      companyName,
      shareholders,
      ownershipStructure,
      confirmed: false
    }));
    
    // Navigate back to step3
    window.location.href = '/step3';
  };

  const handleExport = () => {
    setShowExportMenu(!showExportMenu);
  };

  const exportAsPDF = () => {
    setShowExportMenu(false);
    alert('Export as PDF feature will be implemented in a future version');
  };

  const exportAsImage = () => {
    setShowExportMenu(false);
    alert('Export as Image feature will be implemented in a future version');
  };

  // Fullscreen handlers
  const handleFullscreen = async () => {
    if (!chartContainerRef.current) return;

    try {
      if (!document.fullscreenElement) {
        // 进入全屏
        await chartContainerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        // 退出全屏
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
      // 如果浏览器不支持全屏API，可以显示一个提示
      alert('Fullscreen mode is not supported in this browser');
    }
  };

  // 监听全屏状态变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  // Edit mode handlers
  const handleEdit = () => {
    setIsEditMode(true);
    // 初始化编辑数据
    const initialData: {
      level2: Record<number, { name: string; ownership: number }>;
      level1: Record<number, { name: string; ownership: number }>;
      company: { name: string };
    } = {
      level2: {},
      level1: {},
      company: { name: companyName }
    };
    
    level2Shareholders.forEach((shareholder, index) => {
      initialData.level2[index] = { name: shareholder.name, ownership: shareholder.ownership };
    });
    
    level1Shareholders.forEach((shareholder, index) => {
      initialData.level1[index] = { name: shareholder.name, ownership: shareholder.ownership };
    });
    
    setEditingData(initialData);
  };

  const handleSaveEdit = () => {
    // 验证持股比例
    if (!validateOwnershipPercentages()) {
      alert('Please correct the ownership percentages. The total ownership percentage for each level must equal 100%');
      return;
    }
    
    // 更新 Level 2 数据
    const updatedLevel2 = level2Shareholders.map((shareholder, index) => {
      if (editingData.level2[index]) {
        return {
          ...shareholder,
          name: editingData.level2[index].name,
          ownership: editingData.level2[index].ownership
        };
      }
      return shareholder;
    });
    
    // 更新 Level 1 数据
    const updatedLevel1 = level1Shareholders.map((shareholder, index) => {
      if (editingData.level1[index]) {
        return {
          ...shareholder,
          name: editingData.level1[index].name,
          ownership: editingData.level1[index].ownership
        };
      }
      return shareholder;
    });
    
    // 更新状态
    setLevel2Shareholders(updatedLevel2);
    setLevel1Shareholders(updatedLevel1);
    setCompanyName(editingData.company.name);
    
    // 更新 ownershipStructure
    if (ownershipStructure) {
      const updatedStructure = {
        ...ownershipStructure,
        level2: updatedLevel2.map(s => ({
          name: s.name,
          ownership: s.ownership,
          type: (s.type || 'individual') as 'individual' | 'company',
          jurisdiction: s.jurisdiction,
          level: 2
        })),
        level1: updatedLevel1.map(s => ({
          name: s.name,
          ownership: s.ownership,
          type: (s.type || 'company') as 'individual' | 'company',
          jurisdiction: s.jurisdiction,
          level: 1
        }))
      };
      setOwnershipStructure(updatedStructure);
      
      // 保存到 localStorage
      localStorage.setItem('ownershipStructure', JSON.stringify(updatedStructure));
      localStorage.setItem('companyName', editingData.company.name);
    }
    
    setIsEditMode(false);
    setEditingData({ level2: {}, level1: {}, company: { name: '' } });
  };

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setEditingData({ level2: {}, level1: {}, company: { name: '' } });
    setValidationErrors({});
  };

  // 验证持股比例总和
  const validateOwnershipPercentages = useCallback(() => {
    const errors: { level2?: string; level1?: string } = {};
    
    // 验证 Level 2
    if (level2Shareholders.length > 0) {
      const level2Total = level2Shareholders.reduce((sum, shareholder, index) => {
        const ownership = editingData.level2[index]?.ownership ?? shareholder.ownership;
        return sum + ownership;
      }, 0);
      
      if (Math.abs(level2Total - 100) > 0.001) { // 允许0.001的误差（两位小数精度）
        errors.level2 = `Level 2 ownership percentage totals ${level2Total.toFixed(2)}%, must equal 100%`;
      }
    }
    
    // 验证 Level 1
    if (level1Shareholders.length > 0) {
      const level1Total = level1Shareholders.reduce((sum, shareholder, index) => {
        const ownership = editingData.level1[index]?.ownership ?? shareholder.ownership;
        return sum + ownership;
      }, 0);
      
      if (Math.abs(level1Total - 100) > 0.001) { // 允许0.001的误差（两位小数精度）
        errors.level1 = `Level 1 ownership percentage totals ${level1Total.toFixed(2)}%, must equal 100%`;
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [editingData, level2Shareholders, level1Shareholders]);

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditMode) return; // 编辑模式下禁用拖拽
    if (e.button === 0) { // Left mouse button
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && dragStart) {
      const newX = e.clientX - dragStart.x;
      const newY = e.clientY - dragStart.y;
      setPosition({ x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStart(null);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setDragStart(null);
  };

  // 实时验证持股比例（编辑模式下）
  useEffect(() => {
    if (isEditMode) {
      validateOwnershipPercentages();
    }
  }, [isEditMode, validateOwnershipPercentages]);

  // 点击外部关闭导出菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!showExportMenu) return;
      
      const target = event.target as HTMLElement;
      // 检查点击是否在导出菜单容器内
      const exportMenuContainer = document.querySelector('[data-export-menu-container]');
      
      if (exportMenuContainer && !exportMenuContainer.contains(target)) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      // 使用 setTimeout 确保在点击事件处理完成后再添加监听器
      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 0);
      
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showExportMenu]);

  // Render shareholder card with proper labels matching step3 style
  const renderShareholderCard = (shareholder: Shareholder, index: number) => {
    const showKYBLabel = shareholder.type === 'company' && shareholder.ownership < 10;
    const showJurisdiction = shareholder.type === 'company' && shareholder.jurisdiction;
    
    // Get company registration info for corporate shareholders
    // First try from pre-loaded map
    let companyRegInfo: { crn?: string; address?: string } = level1CompanyRegInfo[shareholder.name] || level1CompanyRegInfo[shareholder.name.toLowerCase()] || {};
    
    if (shareholder.type === 'company' && !companyRegInfo.crn) {
      // Try to get from holding company draft info (for Level 1 companies)
      const holdingCompanyInfo = localStorage.getItem('holdingCompanyDraft_info');
      if (holdingCompanyInfo) {
        try {
          const info = JSON.parse(holdingCompanyInfo);
          const infoName = (info.companyName || '').trim();
          const shareholderName = (shareholder.name || '').trim();
          if (infoName.toLowerCase() === shareholderName.toLowerCase()) {
            companyRegInfo = { crn: info.crn, address: info.address };
            console.log(`Step4: Found CRN for ${shareholder.name}:`, companyRegInfo.crn);
          }
        } catch (e) {
          console.error('Error parsing holding company info:', e);
        }
      }
      
      // If no CRN found, try to get from holdingCompanyDraft_crn (for Level 1)
      if (!companyRegInfo.crn) {
        const holdingCompanyCrn = localStorage.getItem('holdingCompanyDraft_crn');
        if (holdingCompanyCrn) {
          const holdingCompanyName = (ownershipStructure?.holdingCompany?.name || '').trim();
          const shareholderName = (shareholder.name || '').trim();
          if (holdingCompanyName.toLowerCase() === shareholderName.toLowerCase()) {
            companyRegInfo.crn = holdingCompanyCrn;
            console.log(`Step4: Found CRN from draft_crn for ${shareholder.name}:`, companyRegInfo.crn);
          }
        }
      }
      
      // For Level 2 companies, generate sample CRN based on jurisdiction if not found
      // This is a fallback since Level 2 companies typically don't have KYB info saved
      if (!companyRegInfo.crn && shareholder.jurisdiction) {
        // Generate sample CRN based on jurisdiction for demo purposes
        const sampleCRNs: Record<string, string> = {
          'British Virgin Islands': 'BVI-2023-001234',
          'Cayman Islands': 'CI-2023-001234',
          'Hong Kong': 'HK-12345678',
        };
        const sampleCRN = sampleCRNs[shareholder.jurisdiction];
        if (sampleCRN) {
          companyRegInfo.crn = sampleCRN;
          console.log(`Step4: Using sample CRN for Level 2 ${shareholder.name}:`, companyRegInfo.crn);
        } else {
          console.log(`Step4: No CRN found for ${shareholder.name}, will show jurisdiction:`, shareholder.jurisdiction);
        }
      }
    }
    
    return (
      <li key={index} className="flex flex-col items-center flex-shrink-0" style={{ width: '240px', maxWidth: '240px' }}>
        <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-primary/30 bg-background-dark p-4 transition-all hover:border-primary/50 hover:bg-border-dark cursor-pointer" style={{ width: '100%', maxWidth: '100%', minHeight: '200px', boxSizing: 'border-box', overflow: 'hidden' }}>
          {shareholder.avatar ? (
            <div 
              className="rounded-full size-12 bg-cover bg-center flex-shrink-0"
              style={{ backgroundImage: `url(${shareholder.avatar})` }}
            ></div>
          ) : (
            <div className="rounded-full size-12 bg-primary/20 flex items-center justify-center flex-shrink-0">
              {shareholder.type === 'company' ? (
                <span className="material-symbols-outlined text-primary">business</span>
              ) : (
                <span className="material-symbols-outlined text-primary">person</span>
              )}
            </div>
          )}
          <div className="text-center w-full" style={{ width: '100%', maxWidth: '100%', minWidth: '0', overflow: 'hidden' }}>
            {isEditMode ? (
              <input
                type="text"
                value={editingData.level2?.[index]?.name || shareholder.name}
                onChange={(e) => {
                  setEditingData(prev => ({
                    ...prev,
                    level2: {
                      ...prev.level2,
                      [index]: {
                        ...(prev.level2[index] || { name: shareholder.name, ownership: shareholder.ownership }),
                        name: e.target.value
                      }
                    }
                  }));
                }}
                className="text-base font-medium text-text-primary bg-card-dark border border-primary/50 rounded px-2 py-1 w-full text-center focus:outline-none focus:ring-2 focus:ring-primary/50"
                style={{ minWidth: '0' }}
              />
            ) : (
              <p className="text-base font-medium text-text-primary truncate" style={{ width: '100%', maxWidth: '100%', minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {shareholder.name}
              </p>
            )}
            {/* 标签样式与 step3 保持一致 - 确保标签在同一行且不溢出 */}
            <div className="flex items-center justify-center gap-1.5 mt-1" style={{ flexWrap: 'nowrap', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
              {shareholder.type === 'individual' ? (
                <span className="px-2 py-0.5 text-xs bg-blue-500/20 text-blue-400 rounded whitespace-nowrap flex-shrink-0">
                  Natural Person
                </span>
              ) : (
                <>
                  <span className="px-2 py-0.5 text-xs bg-warning/20 text-warning rounded whitespace-nowrap flex-shrink-0">
                    Corporate
                  </span>
                  {shareholder.jurisdiction && (
                    <span className="px-2 py-0.5 text-xs bg-primary/20 text-primary rounded whitespace-nowrap flex-shrink-0 truncate" style={{ maxWidth: '120px' }}>
                      {shareholder.jurisdiction}
                    </span>
                  )}
                </>
              )}
            </div>
            {/* 企业股东详细信息 - 优先显示注册号码 */}
            {shareholder.type === 'company' && companyRegInfo.crn && (
              <div className="mt-2 space-y-1" style={{ width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                <p className="text-xs text-text-secondary break-words" style={{ wordBreak: 'break-word', width: '100%', maxWidth: '100%', minWidth: '0', overflow: 'hidden' }}>CRN: {companyRegInfo.crn}</p>
              </div>
            )}
          </div>
          {isEditMode ? (
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={editingData.level2?.[index]?.ownership ?? shareholder.ownership}
              onChange={(e) => {
                const value = parseFloat(e.target.value) || 0;
                setEditingData(prev => ({
                  ...prev,
                  level2: {
                    ...prev.level2,
                    [index]: {
                      ...(prev.level2[index] || { name: shareholder.name, ownership: shareholder.ownership }),
                      ownership: Math.min(100, Math.max(0, value))
                    }
                  }
                }));
              }}
              className="rounded-full bg-primary/20 px-3 py-1 text-sm font-semibold text-primary text-center w-20 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          ) : (
            <div className="rounded-full bg-primary/20 px-3 py-1 text-sm font-semibold text-primary whitespace-nowrap flex-shrink-0">
              {shareholder.ownership}%
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* 改为自适应宽度的横向布局容器 */}
      <div className="w-full" style={{ maxWidth: '100%', width: '100%' }}>
        <Card className="flex flex-col gap-8 p-6 sm:p-8" style={{ width: '100%', maxWidth: '100%' }}>
          {/* Progress Bar */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-primary">Step 4 of 9: Interactive Ownership Structure</p>
            </div>
            <div className="h-1 w-full rounded-full bg-border-dark">
              <div className="h-1 w-[44%] rounded-full bg-primary transition-all duration-300"></div>
            </div>
          </div>

          {/* Page Heading */}
          <div className="flex flex-col gap-2 text-center">
            <h1 className="font-display text-3xl font-bold tracking-tight text-text-primary">
              Ownership Structure
            </h1>
            <p className="text-base text-text-secondary leading-relaxed" style={{ width: '100%', maxWidth: '100%' }}>
              Please review and confirm the ownership structure below.
            </p>
          </div>

          {/* Ownership Chart Section - 改为横向布局 */}
          <div className="flex flex-col gap-4 w-full" style={{ width: '100%', maxWidth: '100%' }}>
            {isDetecting ? (
              <div className="flex flex-col items-center gap-4 p-6 rounded-lg bg-card-dark border border-border-dark">
                <div className="flex items-center gap-3 w-full">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-primary animate-pulse-slow">auto_awesome</span>
                  </div>
                  <p className="text-sm font-medium text-text-primary" style={{ flex: '1', minWidth: '0' }}>
                    AI is analyzing ownership structure...
                  </p>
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
            ) : (
              <div ref={chartContainerRef} className="relative w-full rounded-xl bg-card-dark border border-border-dark p-4 sm:p-6" style={{ overflow: 'visible' }}>
                {/* Chart Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-border-dark flex-shrink-0">
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: '28px' }}>
                        account_tree
                      </span>
                    </div>
                    <div style={{ minWidth: '0', flex: '1' }}>
                      <p className="text-lg font-bold text-text-primary" style={{ width: '100%', minWidth: '0' }}>
                        {companyName}
                      </p>
                      <p className="text-sm text-text-secondary">Auto-generated ownership chart</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Zoom Controls */}
                    <button
                      id="zoom-in-btn"
                      onClick={handleZoomIn}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg bg-border-dark text-text-primary transition-all duration-200 hover:bg-primary/20 hover:text-primary hover:scale-110 hover:shadow-lg hover:shadow-primary/20 ${
                        currentScale + scaleStep > maxScale 
                          ? 'opacity-40 cursor-not-allowed hover:scale-100 hover:bg-border-dark hover:text-text-primary' 
                          : 'cursor-pointer'
                      }`}
                    >
                      <span className="material-symbols-outlined transition-transform duration-200 hover:scale-110">add</span>
                    </button>
                    <button
                      id="zoom-out-btn"
                      onClick={handleZoomOut}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg bg-border-dark text-text-primary transition-all duration-200 hover:bg-primary/20 hover:text-primary hover:scale-110 hover:shadow-lg hover:shadow-primary/20 ${
                        currentScale <= minScale 
                          ? 'opacity-40 cursor-not-allowed hover:scale-100 hover:bg-border-dark hover:text-text-primary' 
                          : 'cursor-pointer'
                      }`}
                    >
                      <span className="material-symbols-outlined transition-transform duration-200 hover:scale-110">remove</span>
                    </button>
                    <button 
                      onClick={handleFullscreen}
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-border-dark text-text-primary transition-all duration-200 hover:bg-primary/20 hover:text-primary hover:scale-110 hover:shadow-lg hover:shadow-primary/20"
                      title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                    >
                      <span className="material-symbols-outlined transition-transform duration-200 hover:scale-110">
                        {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                      </span>
                    </button>
                    <div className="relative" data-export-menu-container>
                      <button
                        onClick={handleExport}
                        className="flex items-center justify-center gap-2 rounded-lg h-10 px-4 bg-border-dark text-text-primary text-sm font-bold transition-all duration-200 hover:bg-primary/20 hover:text-primary hover:scale-105 hover:shadow-lg hover:shadow-primary/20 flex-shrink-0"
                      >
                        <span className="material-symbols-outlined transition-transform duration-200 hover:scale-110">download</span>
                        <span>Export</span>
                      </button>
                      {showExportMenu && (
                        <div className="absolute right-0 top-full mt-2 rounded-lg bg-card-dark border border-border-dark shadow-lg z-50" style={{ minWidth: 'fit-content', width: 'auto' }}>
                          <button
                            onClick={exportAsPDF}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left text-text-primary hover:bg-primary/20 transition-colors rounded-t-lg whitespace-nowrap"
                          >
                            <span className="material-symbols-outlined text-primary flex-shrink-0">picture_as_pdf</span>
                            <span className="whitespace-nowrap">Export as PDF</span>
                          </button>
                          <div className="h-px bg-border-dark"></div>
                          <button
                            onClick={exportAsImage}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left text-text-primary hover:bg-primary/20 transition-colors rounded-b-lg whitespace-nowrap"
                          >
                            <span className="material-symbols-outlined text-primary flex-shrink-0">image</span>
                            <span className="whitespace-nowrap">Export as Image</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Ownership Chart - 自上而下的布局 */}
                <div 
                  className={`w-full ${isEditMode ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
                  style={{ maxWidth: '100%', overflow: 'visible' }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseLeave}
                >
                  <div 
                    id="ownership-chart-container"
                    className="flex flex-col items-center origin-top"
                    style={{ 
                      transform: `scale(${currentScale}) translate(${position.x}px, ${position.y}px)`, 
                      transformOrigin: 'top center',
                      width: `${100 / currentScale}%`,
                      maxWidth: '100%',
                      transition: isDragging ? 'none' : 'transform 0.3s ease-out'
                    }}
                  >
                    <ul className="flex flex-col items-center p-0 w-full" style={{ maxWidth: '100%', overflow: 'visible' }}>
                    {/* Level 2: UBOs (最上方) */}
                    {level2Shareholders.length > 0 && (
                      <li className="flex flex-col items-center w-full mb-8" style={{ overflow: 'visible', position: 'relative', zIndex: 1, background: 'transparent' }}>
                        {/* Level 2 验证错误提示 */}
                        {isEditMode && validationErrors.level2 && (
                          <div className="mb-4 w-full px-4 mx-auto" style={{ maxWidth: '100%', boxSizing: 'border-box' }}>
                            <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 border border-warning/30" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
                              <span className="material-symbols-outlined text-warning flex-shrink-0" style={{ fontSize: '20px', marginTop: '2px' }}>warning</span>
                              <p className="text-sm text-warning font-medium break-words" style={{ flex: '1', minWidth: '0', wordBreak: 'break-word', overflowWrap: 'break-word' }}>{validationErrors.level2}</p>
                            </div>
                          </div>
                        )}
                        {/* Level 2 Shareholders Row */}
                        <div className="relative w-full">
                          <ol className="flex w-full justify-center items-start pb-6 gap-4 sm:gap-6 flex-wrap">
                            {level2Shareholders.map((shareholder, index) => renderShareholderCard(shareholder, index))}
                          </ol>
                        </div>

                        {/* Connection Lines from Level 2 to Level 1 */}
                        {level1Shareholders.length > 0 && (
                          <div className="relative w-full mt-4" style={{ minHeight: '48px', overflow: 'visible', zIndex: 10, background: 'transparent' }}>
                            {/* 垂直线容器 - 与卡片布局完全一致 */}
                            <div className="flex w-full justify-center gap-4 sm:gap-6" style={{ position: 'absolute', top: 0, zIndex: 10 }}>
                              {level2Shareholders.map((_, index) => (
                                <div key={index} style={{ width: '240px', display: 'flex', justifyContent: 'center' }}>
                                  {/* 垂直线：延伸到水平线位置，确保重叠 */}
                                  <div className="bg-green-500" style={{ width: '2px', height: '27px', zIndex: 20 }}></div>
                                </div>
                              ))}
                            </div>
                            
                            {/* 水平连接线 - 确保与垂直线重叠 */}
                            {level2Shareholders.length > 1 && (
                              <div
                                className="absolute bg-green-500"
                                style={{
                                  top: '25px',
                                  left: '50%',
                                  height: '2px',
                                  // 精确宽度：从第一个卡片中心到最后一个卡片中心
                                  width: `${(level2Shareholders.length - 1) * 264}px`, // 240px (card) + 24px (gap)
                                  transform: 'translateX(-50%)',
                                  zIndex: 20,
                                }}
                              ></div>
                            )}
                            
                            {/* 中心垂直线 - 与水平线完全重叠，延伸到容器外部确保连接 */}
                            <div
                              className="absolute bg-green-500"
                              style={{
                                top: '25px',
                                left: '50%',
                                width: '2px',
                                height: '50px', // 延伸到足够远，确保与下方垂直线连接
                                transform: 'translateX(-50%)',
                                zIndex: 20,
                              }}
                            ></div>
                          </div>
                        )}
                      </li>
                    )}

                    {/* Level 1: Holding Company (中间层) */}
                    {level1Shareholders.length > 0 && (
                      <li className="flex flex-col items-center w-full mb-8" style={{ overflow: 'visible', position: 'relative', zIndex: 1, background: 'transparent' }}>
                        {/* Level 1 验证错误提示 */}
                        {isEditMode && validationErrors.level1 && (
                          <div className="mb-4 w-full px-4 mx-auto" style={{ maxWidth: '100%', boxSizing: 'border-box' }}>
                            <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 border border-warning/30" style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
                              <span className="material-symbols-outlined text-warning flex-shrink-0" style={{ fontSize: '20px', marginTop: '2px' }}>warning</span>
                              <p className="text-sm text-warning font-medium break-words" style={{ flex: '1', minWidth: '0', wordBreak: 'break-word', overflowWrap: 'break-word' }}>{validationErrors.level1}</p>
                            </div>
                          </div>
                        )}
                        {/* Level 1 Shareholder (Holding Company) */}
                        <div className="flex flex-col items-center">
                          {level1Shareholders.map((shareholder, index) => {
                            // Get company registration info from pre-loaded map or fetch on demand
                            const shareholderName = (shareholder.name || '').trim();
                            let companyRegInfo: { crn?: string; address?: string } = 
                              level1CompanyRegInfo[shareholderName] || 
                              level1CompanyRegInfo[shareholderName.toLowerCase()] || 
                              {};
                            
                            // If not in map, try to fetch from localStorage
                            if (!companyRegInfo.crn) {
                              const holdingCompanyInfo = localStorage.getItem('holdingCompanyDraft_info');
                              if (holdingCompanyInfo) {
                                try {
                                  const info = JSON.parse(holdingCompanyInfo);
                                  const infoName = (info.companyName || '').trim();
                                  if (infoName.toLowerCase() === shareholderName.toLowerCase()) {
                                    companyRegInfo = { crn: info.crn, address: info.address };
                                    console.log(`Step4: Found CRN for Level 1 ${shareholder.name}:`, companyRegInfo.crn);
                                  }
                                } catch (e) {
                                  console.error('Error parsing holding company info:', e);
                                }
                              }
                              
                              // If still no CRN, try from holdingCompanyDraft_crn
                              if (!companyRegInfo.crn) {
                                const holdingCompanyCrn = localStorage.getItem('holdingCompanyDraft_crn');
                                if (holdingCompanyCrn) {
                                  const holdingCompanyName = (ownershipStructure?.holdingCompany?.name || '').trim();
                                  if (holdingCompanyName.toLowerCase() === shareholderName.toLowerCase()) {
                                    companyRegInfo.crn = holdingCompanyCrn;
                                    console.log(`Step4: Found CRN from draft_crn for Level 1 ${shareholder.name}:`, companyRegInfo.crn);
                                  }
                                }
                              }
                            }
                            
                            // Always ensure CRN is available for Level 1 companies (use sample if needed)
                            if (!companyRegInfo.crn && shareholder.jurisdiction) {
                              const sampleCRNs: Record<string, string> = {
                                'Cayman Islands': 'CI-2023-001234',
                                'British Virgin Islands': 'BVI-2023-001234',
                                'Hong Kong': 'HK-12345678',
                              };
                              const sampleCRN = sampleCRNs[shareholder.jurisdiction];
                              if (sampleCRN) {
                                companyRegInfo.crn = sampleCRN;
                                console.log(`Step4: Using sample CRN for Level 1 ${shareholder.name}:`, companyRegInfo.crn);
                              }
                            }
                            
                            // Debug log
                            console.log(`Step4: Level 1 ${shareholder.name} - Final CRN:`, companyRegInfo.crn || 'NOT FOUND');

                            return (
                              <div key={index} className="flex flex-col items-center">
                                {/* Connection Line from Level 1 to Company - 与上方垂直线重叠 */}
                                <div className="mb-4 flex w-full justify-center" style={{ overflow: 'visible', position: 'relative', zIndex: 10 }}>
                                  <div className="bg-green-500" style={{ width: '2px', height: '32px', marginTop: '-2px', zIndex: 20 }}></div>
                                </div>

                                {/* Level 1 Shareholder Card */}
                                <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-primary/60 bg-background-dark p-4 transition-all hover:border-primary/50 hover:bg-border-dark cursor-pointer">
                                  {shareholder.avatar ? (
                                    <div 
                                      className="rounded-full size-12 bg-cover bg-center flex-shrink-0"
                                      style={{ backgroundImage: `url(${shareholder.avatar})` }}
                                    ></div>
                                  ) : (
                                    <div className="rounded-full size-12 bg-primary/20 flex items-center justify-center flex-shrink-0">
                                      <span className="material-symbols-outlined text-primary">business</span>
                                    </div>
                                  )}
                                  <div className="text-center w-full" style={{ width: '100%', minWidth: '0' }}>
                                    {isEditMode ? (
                                      <input
                                        type="text"
                                        value={editingData.level1?.[index]?.name || shareholder.name}
                                        onChange={(e) => {
                                          setEditingData(prev => ({
                                            ...prev,
                                            level1: {
                                              ...prev.level1,
                                              [index]: {
                                                ...(prev.level1[index] || { name: shareholder.name, ownership: shareholder.ownership }),
                                                name: e.target.value
                                              }
                                            }
                                          }));
                                        }}
                                        className="text-base font-medium text-text-primary bg-card-dark border border-primary/50 rounded px-2 py-1 w-full text-center focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        style={{ minWidth: '0' }}
                                      />
                                    ) : (
                                      <p className="text-base font-medium text-text-primary truncate" style={{ width: '100%', minWidth: '0' }}>
                                        {shareholder.name}
                                      </p>
                                    )}
                                    {/* 标签样式与 step3 保持一致 */}
                                    <div className="flex items-center justify-center gap-2 flex-wrap mt-1">
                                      <span className="px-2 py-0.5 text-xs bg-warning/20 text-warning rounded">
                                        Corporate
                                      </span>
                                      {shareholder.jurisdiction && (
                                        <span className="px-2 py-0.5 text-xs bg-primary/20 text-primary rounded">
                                          {shareholder.jurisdiction}
                                        </span>
                                      )}
                                    </div>
                                    {/* 企业股东详细信息 - 优先显示注册号码 */}
                                    {companyRegInfo.crn && (
                                      <div className="mt-2 space-y-1">
                                        <p className="text-xs text-text-secondary break-words" style={{ wordBreak: 'break-word' }}>CRN: {companyRegInfo.crn}</p>
                                      </div>
                                    )}
                                  </div>
                                  {isEditMode ? (
                                    <input
                                      type="number"
                                      min="0"
                                      max="100"
                                      step="0.01"
                                      value={editingData.level1?.[index]?.ownership ?? shareholder.ownership}
                                      onChange={(e) => {
                                        const value = parseFloat(e.target.value) || 0;
                                        setEditingData(prev => ({
                                          ...prev,
                                          level1: {
                                            ...prev.level1,
                                            [index]: {
                                              ...(prev.level1[index] || { name: shareholder.name, ownership: shareholder.ownership }),
                                              ownership: Math.min(100, Math.max(0, value))
                                            }
                                          }
                                        }));
                                      }}
                                      className="rounded-full bg-primary/20 px-3 py-1 text-sm font-semibold text-primary text-center w-20 focus:outline-none focus:ring-2 focus:ring-primary/50"
                                    />
                                  ) : (
                                    <div className="rounded-full bg-primary/20 px-3 py-1 text-sm font-semibold text-primary whitespace-nowrap">
                                      {shareholder.ownership}%
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </li>
                    )}

                    {/* Company Node (最下方) */}
                    <li className="flex flex-col items-center w-full" style={{ overflow: 'visible', position: 'relative', zIndex: 1, background: 'transparent' }}>
                      {/* Connection Line from Level 1 to Company - 与上方垂直线重叠 */}
                      {level1Shareholders.length > 0 && (
                        <div className="mb-4 flex w-full justify-center" style={{ overflow: 'visible', position: 'relative', zIndex: 10 }}>
                          <div className="relative bg-green-500" style={{ width: '2px', height: '32px', marginTop: '-2px', zIndex: 20 }}></div>
                        </div>
                      )}

                      {/* Company Card - 与 Level 1 控股公司卡片设计保持一致 */}
                      <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-primary bg-background-dark p-4 transition-all hover:border-primary/50 hover:bg-border-dark cursor-pointer">
                        {/* Business Icon */}
                        <div className="rounded-full size-12 bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <span className="material-symbols-outlined text-primary">business</span>
                        </div>
                        
                        {/* Company Name and Labels */}
                        <div className="text-center" style={{ minWidth: '0' }}>
                          {isEditMode ? (
                            <input
                              type="text"
                              value={editingData.company?.name || companyName}
                              onChange={(e) => {
                                setEditingData(prev => ({
                                  ...prev,
                                  company: {
                                    name: e.target.value
                                  }
                                }));
                              }}
                              className="text-base font-medium text-text-primary bg-card-dark border border-primary/50 rounded px-2 py-1 w-full text-center focus:outline-none focus:ring-2 focus:ring-primary/50"
                              style={{ minWidth: '0' }}
                            />
                          ) : (
                            <p className="text-base font-medium text-text-primary truncate" style={{ minWidth: '0' }}>
                              {companyName}
                            </p>
                          )}
                          {/* 标签样式与 Level 1 保持一致 */}
                          <div className="flex items-center justify-center gap-2 flex-wrap mt-1">
                            <span className="px-2 py-0.5 text-xs bg-warning/20 text-warning rounded">
                              Corporate
                            </span>
                            {companyAddress && (
                              <span className="px-2 py-0.5 text-xs bg-primary/20 text-primary rounded">
                                {companyAddress.split(',').slice(-1)[0]?.trim() || companyAddress}
                              </span>
                            )}
                          </div>
                          {/* 公司详细信息 - 优先显示注册号码 */}
                          {companyCRN && (
                            <div className="mt-2 space-y-1">
                              <p className="text-xs text-text-secondary break-words" style={{ wordBreak: 'break-word', minWidth: '0' }}>
                                CRN: {companyCRN}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </li>
                    </ul>
                  </div>
                </div>


                {/* Footer Note */}
                <div className="mt-6 border-t border-border-dark pt-6">
                  <div className="flex flex-col gap-3">
                    {/* AI 生成提示 */}
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <span className="material-symbols-outlined text-primary flex-shrink-0" style={{ fontSize: '20px' }}>info</span>
                      <p className="text-sm text-text-secondary leading-relaxed flex-1">
                        <span className="font-semibold text-text-primary">AI-Generated:</span> This ownership structure is automatically generated based on your submitted information. Please review carefully for accuracy. Clicking &quot;Confirm &amp; Continue&quot; means you have manually verified its completeness and accuracy.
                      </p>
                    </div>
                    
                    {/* 编辑提示 */}
                    <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
                      {isEditMode ? (
                        <>
                          <button
                            onClick={handleSaveEdit}
                            className="flex items-center gap-1.5 font-semibold text-primary hover:text-primary/80 transition-colors group"
                          >
                            <span className="material-symbols-outlined group-hover:scale-110 transition-transform" style={{ fontSize: '18px' }}>check</span>
                            <span className="border-b border-primary group-hover:border-primary/80 transition-colors">Save Changes</span>
                          </button>
                          <span className="text-text-secondary">|</span>
                          <button
                            onClick={handleCancelEdit}
                            className="flex items-center gap-1.5 font-semibold text-text-secondary hover:text-text-primary transition-colors"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
                            <span>Cancel</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <span>Need to make changes?</span>
                          <button
                            onClick={handleEdit}
                            className="flex items-center gap-1.5 font-semibold text-primary hover:text-primary/80 transition-colors group"
                          >
                            <span className="material-symbols-outlined group-hover:scale-110 transition-transform" style={{ fontSize: '18px' }}>edit</span>
                            <span className="border-b border-primary group-hover:border-primary/80 transition-colors">Edit</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {!isDetecting && (
              <div className="mt-auto flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-6 border-t border-border-dark">
                <button
                  onClick={handleConfirm}
                  className="btn-nav-forward flex h-14 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-8 text-base font-bold leading-normal tracking-[0.015em] text-background-dark transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">check</span>
                  <span>Confirm & Continue</span>
                </button>
                <button
                  onClick={handleSaveDraft}
                  className="btn-nav-back flex h-14 w-full sm:w-auto items-center justify-center rounded-lg bg-transparent border border-border-dark px-8 text-base font-bold leading-normal tracking-[0.015em] text-text-primary transition-colors hover:bg-white/5 hover:text-white"
                >
                  <span>Save Draft & Return</span>
                </button>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

