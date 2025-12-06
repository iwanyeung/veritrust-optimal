'use client';

import { useState, useMemo, useEffect } from 'react';
import React from 'react';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';

// 类型定义
interface VerifiedDataItem {
  id: string;
  name: string;
  status: 'verified' | 'pending';
}

interface DataElement {
  id: string;
  name: string;
  category: string;
  supportsFullAccess: boolean;
  supportsZKP: boolean;
  currentAccess: 'full' | 'zkp' | 'none';
  isZKPVerified?: boolean;
}

interface DataCategory {
  id: string;
  name: string;
  icon: string;
}

// Mock 数据
const verifiedDataItems: VerifiedDataItem[] = [
  { id: '1', name: 'Company Identity', status: 'verified' },
  { id: '2', name: 'Ownership Structure', status: 'verified' },
  { id: '3', name: 'Compliance Status', status: 'verified' },
  { id: '4', name: 'Financial Health Records', status: 'verified' },
  { id: '5', name: 'Operational Licenses', status: 'pending' },
];

const dataCategories: DataCategory[] = [
  { id: 'registration', name: 'Company Registration Information', icon: 'business' },
  { id: 'financial', name: 'Financial Information', icon: 'account_balance' },
  { id: 'compliance', name: 'Compliance Information', icon: 'verified_user' },
  { id: 'operations', name: 'Operational Information', icon: 'store' },
  { id: 'key-personnel', name: 'Key Personnel Information', icon: 'people' },
];

const initialDataElements: DataElement[] = [
  // 公司基本注册信息
  {
    id: 'reg-1',
    name: 'Company Name',
    category: 'registration',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  {
    id: 'reg-2',
    name: 'Registration Number',
    category: 'registration',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  {
    id: 'reg-3',
    name: 'Registration Date',
    category: 'registration',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'reg-4',
    name: 'Registered Address',
    category: 'registration',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  {
    id: 'reg-5',
    name: 'Jurisdiction',
    category: 'registration',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  
  // 公司财务信息
  {
    id: 'fin-1',
    name: 'Bank Statements',
    category: 'financial',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  {
    id: 'fin-2',
    name: 'Revenue Data',
    category: 'financial',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'zkp',
    isZKPVerified: true,
  },
  {
    id: 'fin-3',
    name: 'Asset Data',
    category: 'financial',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'fin-4',
    name: 'Audit Reports',
    category: 'financial',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  
  // 合规信息
  {
    id: 'comp-1',
    name: 'AML Policy',
    category: 'compliance',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'comp-2',
    name: 'License',
    category: 'compliance',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  
  // 运营信息
  {
    id: 'ops-1',
    name: 'Major Clients',
    category: 'operations',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'ops-2',
    name: 'Major Suppliers',
    category: 'operations',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'ops-3',
    name: 'Primary Operating Location',
    category: 'operations',
    supportsFullAccess: true,
    supportsZKP: false,
    currentAccess: 'none',
  },
  
  // 公司核心成员信息
  {
    id: 'person-1',
    name: 'Director',
    category: 'key-personnel',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'person-2',
    name: 'UBO (Ultimate Beneficial Owner)',
    category: 'key-personnel',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'person-3',
    name: 'Founder',
    category: 'key-personnel',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
  {
    id: 'person-4',
    name: 'Money Laundering Responsible Officer',
    category: 'key-personnel',
    supportsFullAccess: true,
    supportsZKP: true,
    currentAccess: 'none',
  },
];

export default function DataPackagesPage() {
  const [dataElements, setDataElements] = useState<DataElement[]>(initialDataElements);
  const [showSharingModal, setShowSharingModal] = useState(false);
  const [sharingLink, setSharingLink] = useState<string>('');
  const [copied, setCopied] = useState(false);
  
  // 分类展开/折叠状态（默认全部展开）
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(dataCategories.map((cat) => cat.id))
  );
  
  // 切换分类展开/折叠状态
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // 生成粒子数据，只在客户端生成以避免 hydration mismatch
  const [particleData, setParticleData] = useState<Array<{
    r: number;
    cxFrom: number;
    cxTo: number;
    cyFrom: number;
    cyTo: number;
    durCx: number;
    durCy: number;
    durOpacity: number;
  }>>([]);

  useEffect(() => {
    // 只在客户端生成粒子数据
    setParticleData(
      Array.from({ length: 20 }, () => ({
        r: Math.random() * 2,
        cxFrom: Math.random() * 800,
        cxTo: Math.random() * 800,
        cyFrom: Math.random() * 600,
        cyTo: Math.random() * 600,
        durCx: 5 + Math.random() * 10,
        durCy: 5 + Math.random() * 10,
        durOpacity: 2 + Math.random() * 3,
      }))
    );
  }, []);

  // 处理访问级别变更
  const handleAccessChange = (elementId: string, accessLevel: 'full' | 'zkp' | 'none') => {
    setDataElements((prev) =>
      prev.map((element) =>
        element.id === elementId ? { ...element, currentAccess: accessLevel } : element
      )
    );
  };

  // 保存权限设置
  const handleSavePermissions = () => {
    // 保存到 localStorage
    localStorage.setItem('dataPackagePermissions', JSON.stringify(dataElements));
    // 这里可以添加 API 调用来保存权限
    alert('Permissions saved successfully!');
  };

  // 生成分享链接
  const handleGenerateSharingLink = () => {
    const uniqueId = `pkg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const link = `https://veritrust.com/trustnet/instant-onboarding/${uniqueId}`;
    setSharingLink(link);
    setShowSharingModal(true);
    
    // 保存分享链接信息
    localStorage.setItem('sharingLink', link);
    localStorage.setItem('sharingLinkExpiry', JSON.stringify(Date.now() + 30 * 24 * 60 * 60 * 1000)); // 30 days
  };

  // 复制链接
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(sharingLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  // 获取权限摘要
  const getPermissionSummary = () => {
    const fullAccess = dataElements.filter((e) => e.currentAccess === 'full').length;
    const zkpAccess = dataElements.filter((e) => e.currentAccess === 'zkp').length;
    const noAccess = dataElements.filter((e) => e.currentAccess === 'none').length;
    return { fullAccess, zkpAccess, noAccess };
  };

  // 按分类分组数据
  const groupedElements = useMemo(() => {
    const groups: { [key: string]: DataElement[] } = {};
    dataElements.forEach((element) => {
      if (!groups[element.category]) {
        groups[element.category] = [];
      }
      groups[element.category].push(element);
    });
    return groups;
  }, [dataElements]);

  // 获取分类信息
  const getCategoryInfo = (categoryId: string) => {
    return dataCategories.find((cat) => cat.id === categoryId);
  };

  // 获取字段说明文字
  const getFieldDescription = (element: DataElement) => {
    if (!element.supportsZKP) return null;
    
    const descriptions: { [key: string]: string } = {
      'Revenue Data': 'Partner sees only whether revenue thresholds are met (e.g. &quot;Revenue &gt; $1M = true&quot;), not the exact amount.',
      'Asset Data': 'Partner can verify asset thresholds without seeing exact asset values.',
      'Registration Date': 'Partner can verify registration date is before/after a certain date, without seeing the exact date.',
      'AML Policy': 'Partner can verify that AML Policy exists and is valid, without viewing the full policy document.',
      'License': 'Partner can verify license type and validity, without seeing full license details.',
      'Major Clients': 'Partner can verify that major clients exist, without seeing the client list.',
      'Major Suppliers': 'Partner can verify that major suppliers exist, without seeing the supplier list.',
      'Director': 'Partner can verify that directors exist, without seeing director names.',
      'UBO (Ultimate Beneficial Owner)': 'Partner can verify UBO structure exists, without seeing UBO identities.',
      'Founder': 'Partner can verify founder information exists, without seeing founder details.',
      'Money Laundering Responsible Officer': 'Partner can verify MLRO is appointed, without seeing officer identity.',
    };
    
    return descriptions[element.name] || 'Partner sees a yes/no result, not the underlying value.';
  };

  // 获取分类的访问级别统计
  const getCategoryStats = (categoryId: string) => {
    const categoryElements = groupedElements[categoryId] || [];
    const fullAccess = categoryElements.filter((e) => e.currentAccess === 'full').length;
    const zkpAccess = categoryElements.filter((e) => e.currentAccess === 'zkp').length;
    const noAccess = categoryElements.filter((e) => e.currentAccess === 'none').length;
    return { fullAccess, zkpAccess, noAccess, total: categoryElements.length };
  };

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#06B6D4]/20 px-4 sm:px-6 md:px-8 py-4 bg-gradient-to-r from-[#0F1B2E]/80 to-[#0A0F1F]/80 backdrop-blur-sm">
        <div className="flex flex-col gap-1">
          <h1 className="text-[#06B6D4] text-2xl sm:text-3xl font-bold leading-tight tracking-tight" style={{ width: '100%', minWidth: '0' }}>
            My Verified Data Package
          </h1>
          <p className="text-text-secondary text-sm sm:text-base font-normal leading-normal" style={{ width: '100%', minWidth: '0' }}>
            Manage and selectively share your verified business data.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="w-full mx-auto" style={{ maxWidth: '1024px' }}>
          {/* Secure Vault Section */}
          <Card className="p-4 sm:p-6 md:p-8 mb-8 sm:mb-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-center">
              {/* Left: Vault SVG Graphic */}
              <div className="w-full aspect-[4/3] relative rounded-lg border border-[#06B6D4]/20 overflow-hidden bg-[#0A0F1F]">
                <svg className="w-full h-full" viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    {/* 背景渐变 */}
                    <radialGradient id="bgRadial" cx="50%" cy="50%" r="70%" fx="50%" fy="50%">
                      <stop offset="0%" stopColor="#0A1B24" />
                      <stop offset="100%" stopColor="#05080A" />
                    </radialGradient>
                    
                    {/* 发光效果 */}
                    <filter id="glowFilter" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    
                    <filter id="strongGlow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="8" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>

                    {/* 半透明玻璃质感 - 使用TrustNet主题色 */}
                    <linearGradient id="glassGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                  
                  {/* 背景 */}
                  <rect width="800" height="600" fill="url(#bgRadial)" />
                  
                  {/* 数据流粒子效果 - 使用TrustNet青色 */}
                  {particleData.length > 0 && (
                    <g opacity="0.3">
                      {particleData.map((particle, i) => (
                        <circle key={i} r={particle.r} fill="#06B6D4">
                          <animate
                            attributeName="cx"
                            from={particle.cxFrom}
                            to={particle.cxTo}
                            dur={`${particle.durCx}s`}
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="cy"
                            from={particle.cyFrom}
                            to={particle.cyTo}
                            dur={`${particle.durCy}s`}
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0;1;0"
                            dur={`${particle.durOpacity}s`}
                            repeatCount="indefinite"
                          />
                        </circle>
                      ))}
                    </g>
                  )}

                  {/* 中心保险库主体 */}
                  <g transform="translate(400, 300)">
                    {/* 外部悬浮的全息数据面板 */}
                    <g filter="url(#glowFilter)">
                      {/* 左侧面板 */}
                      <path d="M-180 -100 L-180 100" stroke="#06B6D4" strokeWidth="1" strokeDasharray="4 4" opacity="0.3">
                        <animate attributeName="opacity" values="0.1;0.5;0.1" dur="3s" repeatCount="indefinite" />
                      </path>
                      {[...Array(5)].map((_, i) => (
                        <rect key={`l-${i}`} x="-240" y={-80 + i * 40} width="40" height="4" fill="#06B6D4" opacity="0.2">
                          <animate attributeName="width" values="10;40;10" dur={`${2 + i}s`} repeatCount="indefinite" />
                        </rect>
                      ))}
                      
                      {/* 右侧面板 */}
                      <path d="M180 -100 L180 100" stroke="#06B6D4" strokeWidth="1" strokeDasharray="4 4" opacity="0.3">
                        <animate attributeName="opacity" values="0.1;0.5;0.1" dur="3s" repeatCount="indefinite" begin="1.5s" />
                      </path>
                      {[...Array(5)].map((_, i) => (
                        <rect key={`r-${i}`} x="200" y={-80 + i * 40} width="40" height="4" fill="#06B6D4" opacity="0.2">
                          <animate attributeName="width" values="40;10;40" dur={`${2 + i}s`} repeatCount="indefinite" />
                        </rect>
                      ))}
                    </g>

                    {/* 保险库主体结构 - 圆角立方体 */}
                    <g filter="url(#strongGlow)">
                      {/* 主体外框 */}
                      <rect x="-120" y="-120" width="240" height="240" rx="40" fill="url(#glassGradient)" stroke="#06B6D4" strokeWidth="2" strokeOpacity="0.6" />
                      
                      {/* 角落加固细节 */}
                      <path d="M-110 -80 L-110 -110 L-80 -110" fill="none" stroke="#06B6D4" strokeWidth="4" />
                      <path d="M110 -80 L110 -110 L80 -110" fill="none" stroke="#06B6D4" strokeWidth="4" />
                      <path d="M-110 80 L-110 110 L-80 110" fill="none" stroke="#06B6D4" strokeWidth="4" />
                      <path d="M110 80 L110 110 L80 110" fill="none" stroke="#06B6D4" strokeWidth="4" />
                    </g>

                    {/* 内部机械锁结构 */}
                    <g>
                      {/* 外圈齿轮 */}
                      <circle r="90" fill="none" stroke="#06B6D4" strokeWidth="8" strokeOpacity="0.2" />
                      <circle r="90" fill="none" stroke="#06B6D4" strokeWidth="2" strokeDasharray="20 10">
                        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite" />
                      </circle>

                      {/* 内圈发光环 */}
                      <circle r="70" fill="none" stroke="#06B6D4" strokeWidth="4" filter="url(#strongGlow)" opacity="0.8" />
                      
                      {/* 核心锁扣 */}
                      <g>
                        <circle r="40" fill="#05080A" stroke="#06B6D4" strokeWidth="2" />
                        <path d="M-20 0 L-10 0 M10 0 L20 0 M0 -20 L0 -10 M0 10 L0 20" stroke="#06B6D4" strokeWidth="4" strokeLinecap="round" />
                        <circle r="15" fill="#06B6D4" fillOpacity="0.2" stroke="#06B6D4" strokeWidth="2">
                          <animate attributeName="opacity" values="0.2;0.6;0.2" dur="2s" repeatCount="indefinite" />
                        </circle>
                      </g>

                      {/* 旋转的机械臂 */}
                      <g opacity="0.6">
                        <rect x="-10" y="-85" width="20" height="30" fill="#06B6D4">
                          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="10s" repeatCount="indefinite" />
                        </rect>
                        <rect x="-10" y="55" width="20" height="30" fill="#06B6D4">
                          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="10s" repeatCount="indefinite" />
                        </rect>
                         <rect x="-85" y="-10" width="30" height="20" fill="#06B6D4">
                          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="10s" repeatCount="indefinite" />
                        </rect>
                         <rect x="55" y="-10" width="30" height="20" fill="#06B6D4">
                          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="10s" repeatCount="indefinite" />
                        </rect>
                      </g>
                    </g>

                    {/* 上下扫描光效 */}
                    <rect x="-120" y="-120" width="240" height="240" rx="40" fill="url(#glassGradient)" opacity="0.1">
                      <animate attributeName="opacity" values="0.1;0.3;0.1" dur="4s" repeatCount="indefinite" />
                    </rect>
                  </g>
                  
                  {/* 底部反射 */}
                  <ellipse cx="400" cy="500" rx="150" ry="20" fill="#06B6D4" opacity="0.1" filter="url(#glowFilter)">
                    <animate attributeName="rx" values="140;160;140" dur="4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.1;0.2;0.1" dur="4s" repeatCount="indefinite" />
                  </ellipse>
                </svg>
              </div>

              {/* Right: Verified Data Items */}
              <div className="flex flex-col">
                <div className="grid grid-cols-1 gap-y-0">
                  {verifiedDataItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-4 py-4 ${
                        index === 0 ? '' : 'border-t border-[#06B6D4]/20'
                      } ${index === verifiedDataItems.length - 1 ? 'border-b border-[#06B6D4]/20' : ''}`}
                    >
                      <p className="text-text-secondary text-sm font-normal leading-normal" style={{ width: '100%', minWidth: '0' }}>
                        {item.name}
                      </p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {item.status === 'verified' ? (
                          <>
                            <span className="material-symbols-outlined text-[#06B6D4] text-base">
                              check_circle
                            </span>
                            <p className="text-text-primary text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                              Verified
                            </p>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-yellow-400 text-base">
                              schedule
                            </span>
                            <p className="text-yellow-400 text-sm font-medium leading-normal" style={{ width: '100%', minWidth: '0' }}>
                              Pending Verification
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Selective Disclosure Interface */}
          <div className="mb-8">
            <div className="mb-4">
              <h2 className="text-text-primary text-[22px] font-bold leading-tight tracking-[-0.015em] mb-2" style={{ width: '100%', minWidth: '0' }}>
                Selective Disclosure Interface
              </h2>
              <p className="text-text-secondary text-sm leading-relaxed mb-3" style={{ width: '100%', minWidth: '0' }}>
                Choose exactly how each data element is shared with your partner: full value, proof-only via ZKP, or not shared at all.
              </p>
              <p className="text-text-secondary text-xs italic" style={{ width: '100%', minWidth: '0' }}>
                Example: you can prove that your revenue is above $1M for onboarding, without revealing the exact revenue figure.
              </p>
            </div>
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/5 text-text-secondary uppercase text-xs tracking-wider">
                    <tr>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-medium" scope="col" style={{ width: '100%', minWidth: '0' }}>
                        Data Element
                      </th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-medium text-center" scope="col">
                        Full Access
                      </th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-medium text-center" scope="col">
                        ZKP Proof
                      </th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 font-medium text-center" scope="col">
                        No Access
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#06B6D4]/20">
                    {dataCategories.map((category) => {
                      const categoryElements = groupedElements[category.id] || [];
                      if (categoryElements.length === 0) return null;
                      
                      const isExpanded = expandedCategories.has(category.id);
                      
                      return (
                        <React.Fragment key={category.id}>
                          {/* 分类标题行 - 可点击折叠/展开 */}
                          <tr className="bg-white/5 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => toggleCategory(category.id)}>
                            <td className="px-3 sm:px-6 py-2.5">
                              <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-[#06B6D4] text-base transition-transform" style={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
                                  expand_more
                                </span>
                                <span className="material-symbols-outlined text-[#06B6D4] text-base">
                                  {category.icon}
                                </span>
                                <span className="text-text-primary text-sm font-semibold" style={{ width: '100%', minWidth: '0' }}>
                                  {category.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-3 sm:px-6 py-2.5 text-center">
                              <span className="text-text-secondary text-xs">
                                {getCategoryStats(category.id).fullAccess}
                              </span>
                            </td>
                            <td className="px-3 sm:px-6 py-2.5 text-center">
                              <span className="text-text-secondary text-xs">
                                {getCategoryStats(category.id).zkpAccess}
                              </span>
                            </td>
                            <td className="px-3 sm:px-6 py-2.5 text-center">
                              <span className="text-text-secondary text-xs">
                                {getCategoryStats(category.id).noAccess}
                              </span>
                            </td>
                          </tr>
                          
                          {/* 该分类下的数据元素 - 根据展开状态显示/隐藏 */}
                          {isExpanded && categoryElements.map((element) => (
                            <tr key={element.id} className="text-text-primary">
                              <td className="px-3 sm:px-6 py-3 sm:py-4 font-medium pl-8">
                                <div className="flex flex-col gap-1">
                                  <span style={{ width: '100%', minWidth: '0' }}>{element.name}</span>
                                  {getFieldDescription(element) && (
                                    <p className="text-text-secondary text-[10px] leading-relaxed mt-0.5" style={{ width: '100%', minWidth: '0' }}>
                                      {getFieldDescription(element)}
                                    </p>
                                  )}
                                </div>
                              </td>
                        <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                          {element.supportsFullAccess ? (
                            <div className="flex items-center justify-center">
                              {element.currentAccess === 'full' ? (
                                <span className="material-symbols-outlined text-[#06B6D4] text-base">visibility</span>
                              ) : (
                                <input
                                  type="radio"
                                  name={`access-${element.id}`}
                                  checked={false}
                                  onChange={() => handleAccessChange(element.id, 'full')}
                                  className="w-4 h-4 accent-[#06B6D4] bg-card-dark border-[#06B6D4]/50 focus:outline-none focus:ring-0 cursor-pointer checked:bg-[#06B6D4] checked:border-[#06B6D4]"
                                  style={{
                                    accentColor: '#06B6D4',
                                  }}
                                />
                              )}
                            </div>
                          ) : (
                            <span className="text-text-secondary">-</span>
                          )}
                        </td>
                        <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                          {element.supportsZKP ? (
                            <div className="flex items-center justify-center">
                              {element.currentAccess === 'zkp' ? (
                                <span className="material-symbols-outlined text-[#06B6D4] text-base">verified</span>
                              ) : (
                                <input
                                  type="radio"
                                  name={`access-${element.id}`}
                                  checked={false}
                                  onChange={() => handleAccessChange(element.id, 'zkp')}
                                  className="w-4 h-4 accent-[#06B6D4] bg-card-dark border-[#06B6D4]/50 focus:outline-none focus:ring-0 cursor-pointer checked:bg-[#06B6D4] checked:border-[#06B6D4]"
                                  style={{
                                    accentColor: '#06B6D4',
                                  }}
                                />
                              )}
                            </div>
                          ) : (
                            <span className="text-text-secondary">-</span>
                          )}
                        </td>
                        <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                          <div className="flex items-center justify-center">
                            {element.currentAccess === 'none' ? (
                              <span className="material-symbols-outlined text-text-secondary text-base">block</span>
                            ) : (
                              <input
                                type="radio"
                                name={`access-${element.id}`}
                                checked={false}
                                onChange={() => handleAccessChange(element.id, 'none')}
                                className="w-4 h-4 accent-[#06B6D4] bg-card-dark border-[#06B6D4]/50 focus:outline-none focus:ring-0 cursor-pointer checked:bg-[#06B6D4] checked:border-[#06B6D4]"
                                style={{
                                  accentColor: '#06B6D4',
                                }}
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                          ))}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Legend */}
            <div className="mt-4 p-3 bg-background-dark rounded-lg border border-border-dark">
              <p className="text-text-secondary text-xs font-semibold mb-2" style={{ width: '100%', minWidth: '0' }}>
                Access Levels:
              </p>
              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#06B6D4] text-base flex-shrink-0">visibility</span>
                  <span className="text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
                    <span className="text-text-primary font-medium">Full Access</span> – Partner can see the full raw value.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#06B6D4] text-base flex-shrink-0">verified</span>
                  <span className="text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
                    <span className="text-text-primary font-medium">ZKP Proof</span> – Partner only sees that the rule is satisfied (e.g. &quot;Revenue &gt; $1M = true&quot;), not the raw value.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-text-secondary text-base flex-shrink-0">block</span>
                  <span className="text-text-secondary" style={{ width: '100%', minWidth: '0' }}>
                    <span className="text-text-primary font-medium">No Access</span> – This data element is not shared at all.
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-6 sm:mt-8">
              <Button 
                variant="secondary" 
                onClick={handleSavePermissions} 
                className="w-full sm:w-auto !bg-transparent !border-border-dark !text-text-primary hover:!bg-border-dark/50 focus:!ring-[#06B6D4]/50"
              >
                Save Permissions
              </Button>
              <Button 
                variant="primary" 
                onClick={handleGenerateSharingLink} 
                className="w-full sm:w-auto !bg-[#06B6D4] hover:!bg-[#06B6D4]/90 !text-white focus:!ring-[#06B6D4]/50"
              >
                Generate Sharing Link
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Sharing Link Modal */}
      {showSharingModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowSharingModal(false)}
        >
          <Card
            className="w-auto max-w-[90vw] p-4"
            onClick={(e) => e.stopPropagation()}
            style={{ width: 'fit-content', minWidth: '400px', maxWidth: '90vw' }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-text-primary text-base font-bold" style={{ width: '100%', minWidth: '0' }}>
                Sharing Link Generated
              </h3>
              <button
                onClick={() => setShowSharingModal(false)}
                className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0 ml-2"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="mb-4">
              <label className="block text-text-secondary text-xs font-medium mb-1.5" style={{ width: '100%', minWidth: '0' }}>
                Share this link with your partner:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={sharingLink}
                  readOnly
                  className="flex-1 rounded-lg border border-border-dark bg-background-dark py-1.5 px-3 text-xs text-text-primary focus:border-[#06B6D4] focus:ring-[#06B6D4] focus:outline-none break-all"
                  style={{ width: '100%', minWidth: '0', wordBreak: 'break-all' }}
                />
                <Button
                  variant={copied ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={handleCopyLink}
                  className={`w-full sm:w-auto sm:flex-shrink-0 focus:!ring-[#06B6D4]/50 ${
                    copied 
                      ? '!bg-transparent !border-border-dark !text-text-primary hover:!bg-border-dark/50' 
                      : '!bg-[#06B6D4] hover:!bg-[#06B6D4]/90 !text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <span className="material-symbols-outlined text-sm mr-2">check</span>
                      Copied
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-sm mr-2">content_copy</span>
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="mb-4 p-2.5 bg-background-dark rounded-lg border border-border-dark">
              <p className="text-text-secondary text-xs font-medium mb-1.5" style={{ width: '100%', minWidth: '0' }}>
                Link Expiry: 30 days
              </p>
              <div className="flex flex-col gap-1 mt-1.5">
                <p className="text-text-secondary text-xs font-medium mb-1" style={{ width: '100%', minWidth: '0' }}>
                  Your sharing policy for this link:
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs mb-2">
                  <span className="text-text-primary" style={{ width: 'auto', minWidth: '0' }}>
                    Full Access: {getPermissionSummary().fullAccess}
                  </span>
                  <span className="text-text-primary" style={{ width: 'auto', minWidth: '0' }}>
                    ZKP Proof: {getPermissionSummary().zkpAccess}
                  </span>
                  <span className="text-text-primary" style={{ width: 'auto', minWidth: '0' }}>
                    No Access: {getPermissionSummary().noAccess}
                  </span>
                </div>
                {getPermissionSummary().zkpAccess > 0 && (
                  <p className="text-text-secondary text-[10px] leading-relaxed italic" style={{ width: '100%', minWidth: '0' }}>
                    Fields shared as ZKP proofs can be validated by your partner, while the underlying values remain private.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button 
                variant="primary" 
                onClick={() => setShowSharingModal(false)}
                size="sm"
                className="!bg-[#06B6D4] hover:!bg-[#06B6D4]/90 !text-white focus:!ring-[#06B6D4]/50"
              >
                Done
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
