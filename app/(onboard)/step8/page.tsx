'use client';

import { useState, useEffect, useLayoutEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/shared/Card';

// 类型定义
type KYCStatus = 'complete' | 'in-progress' | 'not-started';
type SignatureStatus = 'pending' | 'sent' | 'signed';

interface DocumentToSign {
  id: string;
  name: string;
  fileName: string;  // PDF文件路径
  status: SignatureStatus;
  sentDate?: string;
  signedDate?: string;
  // 未来实现：文档签署权限控制
  // viewOnly?: boolean;          // 是否仅可查看（KYC未完成时为true）
  // signingEnabled?: boolean;    // 签署权限是否开放（KYC完成后为true）
  // signingEnabledDate?: string; // 签署权限开放时间（KYC完成时间）
  // signingNotificationSent?: boolean; // 是否已发送签署权限邮件通知
}

interface Signatory {
  id: string;
  name: string;
  role: string;
  kycStatus: KYCStatus;
  email: string;
  inviteSentDate?: string;
  documentsToSign?: DocumentToSign[];
}

// KYC状态配置
const KYC_STATUS_CONFIG = {
  complete: {
    label: 'Complete',
    icon: 'check_circle',
    bgColor: 'bg-primary/10',
    textColor: 'text-primary',
  },
  'in-progress': {
    label: 'In Progress',
    icon: 'hourglass_top',
    bgColor: 'bg-yellow-400/10',
    textColor: 'text-yellow-400',
  },
  'not-started': {
    label: 'Not Started',
    icon: 'cancel',
    bgColor: 'bg-red-400/10',
    textColor: 'text-red-400',
  },
};

// 签署状态配置
const SIGNATURE_STATUS_CONFIG = {
  pending: {
    label: 'Pending Action',
    icon: 'schedule',
    color: 'text-text-secondary',
    bgColor: 'bg-white/5',
  },
  sent: {
    label: 'Sent',
    icon: 'send',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/10',
  },
  signed: {
    label: 'Signed',
    icon: 'check_circle',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
};

// 预定义的角色列表
const PREDEFINED_ROLES = [
  {
    id: 'director',
    name: 'Director',
    description: 'Board Director',
    icon: 'person',
  },
  {
    id: 'ubo',
    name: 'UBO',
    description: 'Ultimate Beneficial Owner',
    icon: 'account_circle',
  },
  {
    id: 'ceo',
    name: 'Chief Executive Officer',
    description: 'CEO',
    icon: 'business_center',
  },
  {
    id: 'cco',
    name: 'Chief Compliance Officer',
    description: 'CCO',
    icon: 'verified_user',
  },
  {
    id: 'mlro',
    name: 'MLRO',
    description: 'Money Laundering Reporting Officer',
    icon: 'shield',
  },
  {
    id: 'cfo',
    name: 'Chief Finance Officer',
    description: 'CFO',
    icon: 'payments',
  },
  {
    id: 'authorized-signatory',
    name: 'Authorized Signatory',
    description: 'Authorized to sign documents',
    icon: 'edit_document',
  },
] as const;

// 文件分配规则配置
const DOCUMENT_ASSIGNMENT_RULES: Record<string, string[]> = {
  'Master Service Agreement': ['Director', 'Chief Executive Officer'],
  'NDA': ['Director', 'Chief Executive Officer'],
  'Account Opening Form': ['Director', 'Chief Executive Officer'],
  'Wolfsberg Questionnaire': ['Chief Compliance Officer', 'Compliance Officer', 'CCO', 'MLRO', 'Authorized Signatory'],
  'EDD Form': ['Chief Compliance Officer', 'Compliance Officer', 'CCO', 'MLRO', 'Authorized Signatory'],
  'CRS Form': ['CFO', 'Chief Finance Officer', 'Authorized Signatory'],
  'W8': ['CFO', 'Chief Finance Officer', 'Authorized Signatory'],
  'W9': ['CFO', 'Chief Finance Officer', 'Authorized Signatory'],
};

// 文件路径映射
const DOCUMENT_FILES: Record<string, string> = {
  'Master Service Agreement': '/sample-forms/Master Service Agreement.pdf',
  'NDA': '/sample-forms/NDA.pdf',
  'Account Opening Form': '/sample-forms/Account Opening Form.pdf',
  'Wolfsberg Questionnaire': '/sample-forms/Wolfsberg Questionnaire.pdf',
  'EDD Form': '/sample-forms/EDD Form.pdf',
  'CRS Form': '/sample-forms/CRS-self-certification-form-entity.pdf',
  'W8': '/sample-forms/W8.pdf',
  'W9': '/sample-forms/W9.pdf',
};

// 根据角色自动分配文件
const assignDocumentsToSignatory = (role: string): DocumentToSign[] => {
  const documents: DocumentToSign[] = [];
  
  Object.entries(DOCUMENT_ASSIGNMENT_RULES).forEach(([docName, allowedRoles]) => {
    // 检查该角色是否需要签署此文件
    const roleMatch = allowedRoles.some(allowedRole => {
      // 规范化比较，忽略大小写和多余空格
      const normalizedRole = role.toLowerCase().trim();
      const normalizedAllowedRole = allowedRole.toLowerCase().trim();
      
      // 精确匹配或包含匹配
      return normalizedRole === normalizedAllowedRole || 
             normalizedRole.includes(normalizedAllowedRole) ||
             (allowedRole === 'Authorized Signatory' && normalizedRole.includes('signatory'));
    });
    
    if (roleMatch) {
      documents.push({
        id: `${docName.replace(/\s+/g, '-').toLowerCase()}`,
        name: docName,
        fileName: DOCUMENT_FILES[docName] || '',
        status: 'pending',
      });
    }
  });
  
  return documents;
};

// 更新签署人的文档列表
const updateSignatoryDocuments = (signatories: Signatory[]): Signatory[] => {
  return signatories.map(signatory => ({
    ...signatory,
    documentsToSign: assignDocumentsToSignatory(signatory.role),
  }));
};

export default function Step8Page() {
  const router = useRouter();
  const [signatories, setSignatories] = useState<Signatory[]>([]);
  const [showAuthLetterModal, setShowAuthLetterModal] = useState(false);
  const [selectedSignatory, setSelectedSignatory] = useState<Signatory | null>(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    signatory: Signatory;
    document: DocumentToSign;
  } | null>(null);
  const [showAllDocsModal, setShowAllDocsModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingSignatory, setEditingSignatory] = useState<Signatory | null>(null);
  const [showAddSignatoryModal, setShowAddSignatoryModal] = useState(false);
  const [showEditSignatoryModal, setShowEditSignatoryModal] = useState(false);
  const [editingSignatoryInfo, setEditingSignatoryInfo] = useState<Signatory | null>(null);
  const [signatoryForm, setSignatoryForm] = useState({
    name: '',
    email: '',
    role: 'Director',
  });
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showEditRoleDropdown, setShowEditRoleDropdown] = useState(false);

  // 初始化签署人数据（从localStorage或API获取）
  useEffect(() => {
    // 从localStorage获取UBO数据（Step 3中收集的）
    const ubosStr = localStorage.getItem('ubos');
    
    // Mock数据 - 实际应该从之前步骤和后端获取
    const mockSignatories: Signatory[] = [
      {
        id: '1',
        name: 'James Wilson',
        role: 'Director',
        kycStatus: 'complete',
        email: 'james.wilson@veribit.com',
        inviteSentDate: '2024-11-20',
      },
      {
        id: '2',
        name: 'Charlotte Evans',
        role: 'Chief Compliance Officer',
        kycStatus: 'in-progress',
        email: 'charlotte.evans@veribit.com',
        inviteSentDate: '2024-11-23',
      },
      {
        id: '3',
        name: 'Thomas Davies',
        role: 'Authorized Signatory',
        kycStatus: 'not-started',
        email: 'thomas.davies@veribit.com',
      },
    ];

    // 自动分配文件
    let signatoriesWithDocs = updateSignatoryDocuments(mockSignatories);
    
    // 模拟：设置文档签署状态以展示不同状态
    signatoriesWithDocs = signatoriesWithDocs.map(s => {
      // James Wilson (Director) - 展示三种状态
      if (s.id === '1' && s.name === 'James Wilson') {
        return {
          ...s,
          documentsToSign: s.documentsToSign?.map(doc => {
            // NDA - 已签署 ✓
            if (doc.name === 'NDA') {
              return {
                ...doc,
                status: 'signed' as SignatureStatus,
                sentDate: '2024-11-24',
                signedDate: '2024-11-25',
              };
            }
            // Master Service Agreement - 已发送，待签署
            if (doc.name === 'Master Service Agreement') {
              return {
                ...doc,
                status: 'sent' as SignatureStatus,
                sentDate: '2024-11-25',
              };
            }
            // Account Opening Form - 待发送（pending action）
            return doc;
          }),
        };
      }
      
      // Charlotte Evans (CCO) - 部分已发送
      if (s.id === '2' && s.name === 'Charlotte Evans') {
        return {
          ...s,
          documentsToSign: s.documentsToSign?.map(doc => {
            // Wolfsberg Questionnaire - 已发送
            if (doc.name === 'Wolfsberg Questionnaire') {
              return {
                ...doc,
                status: 'sent' as SignatureStatus,
                sentDate: '2024-11-25',
              };
            }
            // EDD Form - 待发送
            return doc;
          }),
        };
      }
      
      return s;
    });
    
    setSignatories(signatoriesWithDocs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 点击外部关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // 检查点击是否在菜单或按钮外部
      document.querySelectorAll('[id^="action-menu-"]').forEach(menu => {
        const button = menu.previousElementSibling;
        if (!menu.contains(target) && !button?.contains(target)) {
          menu.classList.add('hidden');
        }
      });
      
      // 关闭角色下拉菜单
      if (showRoleDropdown || showEditRoleDropdown) {
        const roleDropdownElements = document.querySelectorAll('.relative');
        let clickedInsideRoleDropdown = false;
        roleDropdownElements.forEach(element => {
          if (element.contains(target)) {
            clickedInsideRoleDropdown = true;
          }
        });
        if (!clickedInsideRoleDropdown) {
          setShowRoleDropdown(false);
          setShowEditRoleDropdown(false);
        }
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showRoleDropdown, showEditRoleDropdown]);

  // 计算进度
  const completedCount = signatories.filter(s => s.kycStatus === 'complete').length;
  const totalCount = signatories.length;
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const overallProgress = 85; // Step 8 of 9

  // 检查是否可以继续
  const canContinue = signatories.every(s => s.kycStatus === 'complete');

  // 处理重新发送邀请
  const handleResendInvite = (signatory: Signatory) => {
    alert(`KYC invitation has been resent to ${signatory.name} (${signatory.email})`);
    // TODO: 实际实现中调用API重新发送邀请
  };

  // 处理上传授权信/发送KYC邀请
  const handleUploadAuthLetter = (signatory: Signatory) => {
    setSelectedSignatory(signatory);
    setShowAuthLetterModal(true);
  };

  // 打开角色选择模态框
  const handleOpenRoleSelector = (signatory: Signatory) => {
    setEditingSignatory(signatory);
    setShowRoleModal(true);
  };

  // 处理角色选择
  const handleSelectRole = (newRole: string) => {
    if (!editingSignatory) return;
    
    // 更新角色并重新分配文件
    const updatedSignatories = signatories.map(s => 
      s.id === editingSignatory.id ? { ...s, role: newRole } : s
    );
    const signatoriesWithUpdatedDocs = updateSignatoryDocuments(updatedSignatories);
    setSignatories(signatoriesWithUpdatedDocs);
    
    // 关闭模态框
    setShowRoleModal(false);
    setEditingSignatory(null);
  };

  // 打开添加签署人模态框
  const handleOpenAddSignatory = () => {
    setSignatoryForm({
      name: '',
      email: '',
      role: 'Director',
    });
    setShowRoleDropdown(false);
    setShowAddSignatoryModal(true);
  };
  
  // 关闭添加签署人模态框
  const handleCloseAddSignatory = () => {
    setShowAddSignatoryModal(false);
    setShowRoleDropdown(false);
  };

  // 处理添加签署人
  const handleAddSignatory = () => {
    if (!signatoryForm.name.trim() || !signatoryForm.email.trim()) {
      alert('Please enter name and email');
      return;
    }
    
    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(signatoryForm.email)) {
      alert('Please enter a valid email address');
      return;
    }
    
    // 创建新签署人
    const newSignatory: Signatory = {
      id: `signatory-${Date.now()}`,
      name: signatoryForm.name.trim(),
      email: signatoryForm.email.trim(),
      role: signatoryForm.role,
      kycStatus: 'not-started',
    };
    
    // 添加到列表并自动分配文件
    const updatedSignatories = [...signatories, newSignatory];
    const signatoriesWithDocs = updateSignatoryDocuments(updatedSignatories);
    setSignatories(signatoriesWithDocs);
    
    // 关闭模态框
    setShowAddSignatoryModal(false);
    setSignatoryForm({ name: '', email: '', role: 'Director' });
  };

  // 打开编辑签署人模态框
  const handleOpenEditSignatory = (signatory: Signatory) => {
    setEditingSignatoryInfo(signatory);
    setSignatoryForm({
      name: signatory.name,
      email: signatory.email,
      role: signatory.role,
    });
    setShowEditRoleDropdown(false);
    setShowEditSignatoryModal(true);
  };
  
  // 关闭编辑签署人模态框
  const handleCloseEditSignatory = () => {
    setShowEditSignatoryModal(false);
    setEditingSignatoryInfo(null);
    setShowEditRoleDropdown(false);
  };

  // 处理编辑签署人
  const handleEditSignatory = () => {
    if (!editingSignatoryInfo) return;
    
    if (!signatoryForm.name.trim() || !signatoryForm.email.trim()) {
      alert('Please enter name and email');
      return;
    }
    
    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(signatoryForm.email)) {
      alert('Please enter a valid email address');
      return;
    }
    
    // 更新签署人信息
    const updatedSignatories = signatories.map(s => 
      s.id === editingSignatoryInfo.id 
        ? {
            ...s,
            name: signatoryForm.name.trim(),
            email: signatoryForm.email.trim(),
            role: signatoryForm.role,
          }
        : s
    );
    
    // 重新分配文件（如果角色变更）
    const signatoriesWithDocs = updateSignatoryDocuments(updatedSignatories);
    setSignatories(signatoriesWithDocs);
    
    // 关闭模态框
    setShowEditSignatoryModal(false);
    setEditingSignatoryInfo(null);
    setSignatoryForm({ name: '', email: '', role: 'Director' });
  };

  // 处理删除签署人
  const handleDeleteSignatory = (signatory: Signatory) => {
    const confirmed = confirm(
      `Are you sure you want to remove ${signatory.name} from the signatory list?\n\nThis action cannot be undone.`
    );
    
    if (confirmed) {
      setSignatories(prev => prev.filter(s => s.id !== signatory.id));
    }
  };

  // 未来实现：检查文档签署权限
  // const canSignDocument = (signatory: Signatory, document: DocumentToSign): boolean => {
  //   // 1. 必须完成KYC验证
  //   if (signatory.kycStatus !== 'complete') {
  //     return false;
  //   }
  //   // 2. 文档必须已发送且未签署
  //   if (document.status !== 'sent') {
  //     return false;
  //   }
  //   // 3. 签署权限必须已开放（可选：等待后端确认KYC完成后开放）
  //   // if (!document.signingEnabled) {
  //   //   return false;
  //   // }
  //   return true;
  // };

  // 处理查看文件
  const handleViewDocument = (signatory: Signatory, document: DocumentToSign) => {
    setSelectedDocument({ signatory, document });
    setShowDocumentModal(true);
    setShowAllDocsModal(false);
  };

  // 处理下载文件
  const handleDownloadDocument = (document: DocumentToSign) => {
    // 创建下载链接
    const link = window.document.createElement('a');
    link.href = document.fileName;
    link.download = `${document.name.replace(/\s+/g, '_')}.pdf`;
    link.click();
  };

  // 发送签署请求
  const handleSendSigningRequest = (signatory: Signatory, document: DocumentToSign) => {
    // 更新文档状态为"已发送"
    setSignatories(prev =>
      prev.map(s =>
        s.id === signatory.id
          ? {
              ...s,
              documentsToSign: s.documentsToSign?.map(doc =>
                doc.id === document.id
                  ? { ...doc, status: 'sent' as SignatureStatus, sentDate: new Date().toISOString() }
                  : doc
              ),
            }
          : s
      )
    );
    alert(`Signing request has been sent to ${signatory.name} - ${document.name}`);
    setShowDocumentModal(false);
  };

  // 查看所有文档
  const handleViewAllDocuments = (signatory: Signatory) => {
    setSelectedSignatory(signatory);
    setShowAllDocsModal(true);
  };

  // 处理确认并继续
  const handleConfirmAndContinue = () => {
    if (!canContinue) {
      const confirmed = confirm('Some signatories have not completed the KYC process. Are you sure you want to continue to the next step?');
      if (!confirmed) {
        return;
      }
    }
    
    // 保存数据
    localStorage.setItem('step8_signatories', JSON.stringify(signatories));
    localStorage.setItem('step8_completed', 'true');
    
    // 导航到Step 9
    router.push('/step9');
  };

  // 处理返回上一步
  const handleSaveDraft = () => {
    // 保存草稿
    localStorage.setItem('step8_signatories_draft', JSON.stringify(signatories));
    
    // 返回Step 7
    router.push('/step7');
  };

  // 获取操作按钮
  const getActionButton = (signatory: Signatory) => {
    switch (signatory.kycStatus) {
      case 'complete':
        return (
          <button
            onClick={() => handleOpenRoleSelector(signatory)}
            className="text-sm font-medium text-text-secondary hover:text-primary transition-colors"
          >
            Edit Role
          </button>
        );
      case 'in-progress':
        return (
          <button
            onClick={() => handleResendInvite(signatory)}
            className="text-sm font-bold text-primary hover:underline transition-all"
          >
            Resend Invite
          </button>
        );
      case 'not-started':
        return (
          <button
            onClick={() => handleUploadAuthLetter(signatory)}
            className="text-sm font-bold text-primary hover:underline transition-all"
          >
            Send KYC Invite
          </button>
        );
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center p-3 sm:p-4 lg:p-6">
      <div className="w-full" style={{ maxWidth: '1600px', minWidth: '0', boxSizing: 'border-box' }}>
        <div className="flex flex-col gap-6 min-h-[calc(100vh-200px)]">
          {/* 顶部进度条 */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-primary" style={{ minWidth: '0' }}>
                  Step 8 of 9: Signatory Role Assignment & E-Signing
                </p>
              </div>
              <div className="h-1 w-full rounded-full bg-border-dark">
                <div
                  className="h-1 rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-text-primary" style={{ minWidth: '0' }}>
                Signatory Role Assignment & E-Signing
              </h1>
              <p className="text-sm text-text-secondary leading-relaxed" style={{ minWidth: '0' }}>
                Assign roles and complete KYC for all required signatories. Documents are automatically assigned based on their roles.
              </p>
            </div>
          </div>

          {/* 主要内容区域 */}
          <Card className="flex flex-col gap-6 p-6">
            {/* AI提示说明 */}
            <div className="flex items-start gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20">
              <span className="material-symbols-outlined text-primary text-xl mt-0.5">lightbulb</span>
              <div className="flex-1" style={{ minWidth: '0' }}>
                <p className="text-sm font-semibold text-text-primary mb-1">AI-Detected Signatories & Auto-Assigned Documents</p>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Based on your company documents and previous steps, we've identified the following individuals 
                  who require KYC completion. Documents are automatically assigned based on each signatory's role. 
                  You can review, download, and send signing requests for each document.
                </p>
              </div>
            </div>

            {/* 签署人表格 */}
            <div className="flex flex-col gap-4">
              {/* 表头和添加按钮 */}
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-primary">
                  Signatories ({signatories.length})
                </p>
                <button
                  onClick={handleOpenAddSignatory}
                  className="flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">add</span>
                  <span>Add Signatory</span>
                </button>
              </div>
              
              {/* 表格 */}
              <div className="overflow-x-auto">
                <div className="min-w-full inline-block align-middle">
                  <div className="rounded-lg border border-border-dark bg-card-dark">
                    <table className="min-w-full divide-y divide-border-dark">
                      <thead className="bg-white/5">
                        <tr>
                          <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-primary w-[18%]">
                            Signatory Name
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-primary w-[14%]">
                            Role
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-primary w-[12%]">
                            KYC Status
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-primary w-[35%]">
                            Documents to Sign
                          </th>
                          <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-primary w-[21%]">
                            Actions
                          </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-dark">
                      {signatories.map((signatory) => {
                        const statusConfig = KYC_STATUS_CONFIG[signatory.kycStatus];
                        const totalDocs = signatory.documentsToSign?.length || 0;
                        const signedDocs = signatory.documentsToSign?.filter(d => d.status === 'signed').length || 0;
                        const sentDocs = signatory.documentsToSign?.filter(d => d.status === 'sent').length || 0;
                        
                        return (
                          <tr key={signatory.id} className="hover:bg-white/5 transition-colors">
                            <td className="px-4 py-4 text-sm text-text-primary font-medium">
                              <div className="flex flex-col gap-1">
                                <span>{signatory.name}</span>
                                <span className="text-xs text-text-secondary">{signatory.email}</span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <button
                                onClick={() => handleOpenRoleSelector(signatory)}
                                className="text-sm text-text-secondary hover:text-primary transition-colors text-left flex items-baseline gap-1 group"
                                title="Click to change role"
                              >
                                <span className="hover:underline">{signatory.role}</span>
                                <span className="material-symbols-outlined text-sm opacity-0 group-hover:opacity-50 transition-opacity" style={{ fontSize: '16px', lineHeight: '1', display: 'inline-flex', alignItems: 'baseline' }}>edit</span>
                              </button>
                            </td>
                            <td className="px-4 py-4">
                              <div className={`inline-flex items-center gap-2 rounded-full py-1 px-3 text-sm font-medium ${statusConfig.bgColor} ${statusConfig.textColor}`}>
                                <span className="material-symbols-outlined text-base">
                                  {statusConfig.icon}
                                </span>
                                <span>{statusConfig.label}</span>
                              </div>
                            </td>
                            
                            {/* Documents to Sign列 */}
                            <td className="px-4 py-4">
                              <div className="flex flex-col gap-1.5">
                                {signatory.documentsToSign && signatory.documentsToSign.length > 0 ? (
                                  <>
                                    <div className="flex items-center gap-2 text-xs text-text-secondary mb-1">
                                      <span className="material-symbols-outlined text-sm">description</span>
                                      <span>
                                        {signedDocs} signed, {sentDocs} sent, {totalDocs - signedDocs - sentDocs} pending action
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {signatory.documentsToSign.slice(0, 2).map((doc) => {
                                        const docStatus = SIGNATURE_STATUS_CONFIG[doc.status];
                                        return (
                                          <button
                                            key={doc.id}
                                            onClick={() => handleViewDocument(signatory, doc)}
                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${docStatus.bgColor} ${docStatus.color} hover:opacity-80 transition-opacity`}
                                            title={`${doc.name} - ${docStatus.label}`}
                                          >
                                            <span className="material-symbols-outlined text-sm">
                                              {docStatus.icon}
                                            </span>
                                            <span className="truncate max-w-[100px]">{doc.name}</span>
                                          </button>
                                        );
                                      })}
                                      {totalDocs > 2 && (
                                        <button
                                          onClick={() => handleViewAllDocuments(signatory)}
                                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-white/5 text-text-secondary hover:bg-white/10 transition-colors"
                                        >
                                          +{totalDocs - 2} more
                                        </button>
                                      )}
                                    </div>
                                  </>
                                ) : (
                                  <span className="text-xs text-text-secondary italic">No documents assigned</span>
                                )}
                              </div>
                            </td>
                            
                            <td className="px-4 py-4 relative">
                              <div className="flex items-center gap-2">
                                {/* 主要操作按钮 */}
                                {getActionButton(signatory)}
                                
                                {/* 更多操作菜单按钮 */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const menuId = `action-menu-${signatory.id}`;
                                    // 先关闭所有其他菜单
                                    document.querySelectorAll('[id^="action-menu-"]').forEach(menu => {
                                      if (menu.id !== menuId) {
                                        menu.classList.add('hidden');
                                      }
                                    });
                                    // 切换当前菜单
                                    document.getElementById(menuId)?.classList.toggle('hidden');
                                  }}
                                  className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-text-secondary hover:text-text-primary transition-colors"
                                  title="More actions"
                                >
                                  <span className="material-symbols-outlined text-sm">more_vert</span>
                                </button>
                                
                                {/* 下拉菜单 */}
                                <div
                                  id={`action-menu-${signatory.id}`}
                                  className="hidden absolute right-0 top-10 w-48 bg-card-dark border border-border-dark rounded-lg shadow-2xl z-50 overflow-hidden"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    onClick={() => {
                                      handleOpenEditSignatory(signatory);
                                      document.getElementById(`action-menu-${signatory.id}`)?.classList.add('hidden');
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-text-primary hover:bg-white/10 transition-colors text-left"
                                  >
                                    <span className="material-symbols-outlined text-base">edit</span>
                                    <span>Edit Info</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleOpenRoleSelector(signatory);
                                      document.getElementById(`action-menu-${signatory.id}`)?.classList.add('hidden');
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-text-primary hover:bg-white/10 transition-colors text-left border-t border-border-dark"
                                  >
                                    <span className="material-symbols-outlined text-base">badge</span>
                                    <span>Change Role</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleDeleteSignatory(signatory);
                                      document.getElementById(`action-menu-${signatory.id}`)?.classList.add('hidden');
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-400/10 transition-colors text-left border-t border-border-dark"
                                  >
                                    <span className="material-symbols-outlined text-base">delete</span>
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  </div>
                </div>
              </div>
            </div>

            {/* 流程说明 */}
            <div className="flex flex-col gap-4 p-6 rounded-lg bg-white/5 border border-border-dark">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-xl mt-0.5 flex-shrink-0">info</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-text-primary mb-2">How does the signing process work?</p>
                  <p className="text-xs text-text-secondary leading-relaxed mb-4">
                    Document signing is a <strong className="text-text-primary">two-step process</strong> that ensures security and compliance:
                  </p>
                </div>
              </div>
              
              {/* 流程步骤 */}
              <div className="flex flex-col gap-4 ml-8">
                {/* Step 1: KYC Verification */}
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">1</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-text-primary mb-1">
                      KYC Identity Verification (Required First)
                    </p>
                    <ul className="text-xs text-text-secondary space-y-1 leading-relaxed">
                      <li>• Signatory receives secure KYC invitation via email</li>
                      <li>• They complete identity verification through our portal</li>
                      <li>• You&apos;ll see their status update to &quot;Complete&quot; on this page</li>
                    </ul>
                    <div className="mt-2 p-2 rounded bg-yellow-400/10 border border-yellow-400/20">
                      <p className="text-xs text-yellow-200 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">lock</span>
                        <span><strong>Important:</strong> Signatories can only VIEW documents before KYC completion</span>
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Step 2: Document Signing */}
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">2</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-text-primary mb-1">
                      Document Signing (After KYC Complete)
                    </p>
                    <ul className="text-xs text-text-secondary space-y-1 leading-relaxed">
                      <li>• Send signing requests for assigned documents</li>
                      <li>• Signatory receives email notification with signing permission</li>
                      <li>• They can now electronically sign documents online</li>
                      <li>• Track signature status in real-time on this page</li>
                    </ul>
                    <div className="mt-2 p-2 rounded bg-primary/10 border border-primary/20">
                      <p className="text-xs text-primary flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        <span><strong>Once signed:</strong> Documents are cryptographically secured and legally binding</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* 导航按钮 */}
          <div className="mt-auto flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-6 border-t border-border-dark">
            {/* 进入下一步按钮 */}
            <button
              onClick={handleConfirmAndContinue}
              className={`btn-nav-forward flex h-14 w-full sm:w-auto items-center justify-center rounded-lg px-8 text-base font-bold leading-normal tracking-[0.015em] transition-colors ${
                canContinue
                  ? 'text-background-dark bg-primary hover:bg-primary/90'
                  : 'text-background-dark bg-primary/70 hover:bg-primary/80'
              }`}
              title={!canContinue ? '部分签署人KYC未完成，点击将显示确认对话框' : '继续到Step 9'}
            >
              <span>Complete & Continue</span>
            </button>

            {/* 返回上一步按钮 */}
            <button
              onClick={handleSaveDraft}
              className="btn-nav-back flex h-14 w-full sm:w-auto items-center justify-center rounded-lg bg-transparent border border-border-dark px-8 text-base font-bold leading-normal tracking-[0.015em] text-text-primary transition-colors hover:bg-white/5 hover:text-white"
            >
              <span>Save Draft & Return</span>
            </button>
          </div>
        </div>
      </div>

      {/* KYC邀请模态框 */}
      {showAuthLetterModal && selectedSignatory && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAuthLetterModal(false)}
        >
          <div 
            className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
              <div className="flex-1" style={{ minWidth: '0' }}>
                <h3 className="text-lg font-bold text-text-primary mb-1 truncate" style={{ minWidth: '0' }}>
                  Send KYC Invitation
                </h3>
                <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
                  Secure identity verification
                </p>
              </div>
              <button
                onClick={() => setShowAuthLetterModal(false)}
                className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* 内容区域 */}
            <div className="flex-1 overflow-auto p-6">
              <p className="text-sm text-text-secondary leading-relaxed">
                Send a secure KYC invitation to <strong className="text-text-primary">{selectedSignatory.name}</strong> ({selectedSignatory.email})
              </p>
            </div>
            
            {/* 底部按钮 */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-border-dark">
              <button
                onClick={() => setShowAuthLetterModal(false)}
                className="h-12 px-6 rounded-lg bg-transparent border border-border-dark text-text-primary font-bold hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // 发送邀请
                  setSignatories(prev => 
                    prev.map(s => s.id === selectedSignatory.id 
                      ? { ...s, kycStatus: 'in-progress' as KYCStatus, inviteSentDate: new Date().toISOString() } 
                      : s
                    )
                  );
                  setShowAuthLetterModal(false);
                  alert(`KYC invitation has been sent to ${selectedSignatory.name}`);
                }}
                className="h-12 px-6 rounded-lg bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
              >
                Send Invitation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 文件详情模态框（单个文件查看） */}
      {showDocumentModal && selectedDocument && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => {
            setShowDocumentModal(false);
            setSelectedDocument(null);
          }}
        >
          <div 
            className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
              <div className="flex-1" style={{ minWidth: '0' }}>
                <h3 className="text-lg font-bold text-text-primary mb-1" style={{ minWidth: '0' }}>
                  {selectedDocument.document.name}
                </h3>
                <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
                  Signatory: <strong className="text-text-primary">{selectedDocument.signatory.name}</strong> ({selectedDocument.signatory.role})
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDocumentModal(false);
                  setSelectedDocument(null);
                }}
                className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* PDF预览区域 */}
            <div className="flex-1 overflow-auto p-6 bg-background-dark">
              <div className="w-full h-full min-h-[500px] bg-white rounded-lg">
                <iframe
                  src={selectedDocument.document.fileName}
                  className="w-full h-full min-h-[500px]"
                  title={selectedDocument.document.name}
                />
              </div>
            </div>
            
            {/* 底部操作区 */}
            <div className="flex items-center justify-between p-6 border-t border-border-dark bg-white/5">
              <div className="flex items-center gap-3 flex-wrap">
                {/* 状态徽章 */}
                <div className={`inline-flex items-center gap-2 rounded-full py-1.5 px-3 text-sm font-medium ${
                  SIGNATURE_STATUS_CONFIG[selectedDocument.document.status].bgColor
                } ${SIGNATURE_STATUS_CONFIG[selectedDocument.document.status].color}`}>
                  <span className="material-symbols-outlined text-base">
                    {SIGNATURE_STATUS_CONFIG[selectedDocument.document.status].icon}
                  </span>
                  <span>{SIGNATURE_STATUS_CONFIG[selectedDocument.document.status].label}</span>
                </div>
                
                {/* 时间戳 */}
                {selectedDocument.document.sentDate && (
                  <span className="text-xs text-text-secondary">
                    Sent: {new Date(selectedDocument.document.sentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
                {selectedDocument.document.signedDate && (
                  <>
                    <span className="text-xs text-text-secondary">•</span>
                    <span className="text-xs text-primary font-medium">
                      Signed: {new Date(selectedDocument.document.signedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </>
                )}
              </div>
              
              <div className="flex gap-3">
                {/* 下载按钮 */}
                <button
                  onClick={() => handleDownloadDocument(selectedDocument.document)}
                  className="flex items-center gap-2 h-10 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary font-medium hover:bg-white/10 transition-colors"
                >
                  <span className="material-symbols-outlined text-sm">download</span>
                  <span>Download</span>
                </button>
                
                {/* 发送签署请求按钮 */}
                {selectedDocument.document.status === 'pending' && (
                  <button
                    onClick={() => handleSendSigningRequest(selectedDocument.signatory, selectedDocument.document)}
                    className="flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">send</span>
                    <span>Send Signing Request</span>
                  </button>
                )}
                
                {selectedDocument.document.status === 'sent' && (
                  <button
                    onClick={() => handleSendSigningRequest(selectedDocument.signatory, selectedDocument.document)}
                    className="flex items-center gap-2 h-10 px-4 rounded-lg bg-yellow-400/20 border border-yellow-400 text-yellow-400 font-bold hover:bg-yellow-400/30 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">refresh</span>
                    <span>Resend Request</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 全部文档列表模态框 */}
      {showAllDocsModal && selectedSignatory && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => {
            setShowAllDocsModal(false);
            setSelectedSignatory(null);
          }}
        >
          <div 
            className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
              <div className="flex-1" style={{ minWidth: '0' }}>
                <h3 className="text-lg font-bold text-text-primary mb-1" style={{ minWidth: '0' }}>
                  Documents to Sign
                </h3>
                <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
                  {selectedSignatory.name} - {selectedSignatory.role}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowAllDocsModal(false);
                  setSelectedSignatory(null);
                }}
                className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* 文档列表 */}
            <div className="flex-1 overflow-auto p-6">
              <div className="space-y-3">
                {selectedSignatory.documentsToSign?.map((doc) => {
                  const docStatus = SIGNATURE_STATUS_CONFIG[doc.status];
                  return (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-4 p-4 rounded-lg bg-white/5 border border-border-dark hover:bg-white/10 transition-colors"
                      style={{ minWidth: '0' }}
                    >
                      <div className="flex-1 flex flex-col gap-2" style={{ minWidth: '0' }}>
                        <div className="flex items-center gap-3" style={{ minWidth: '0' }}>
                          <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
                            description
                          </span>
                          <h4 className="font-medium text-text-primary truncate" style={{ minWidth: '0' }}>{doc.name}</h4>
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className={`inline-flex items-center gap-2 rounded-full py-1 px-2 text-xs font-medium ${docStatus.bgColor} ${docStatus.color}`}>
                            <span className="material-symbols-outlined text-sm">
                              {docStatus.icon}
                            </span>
                            <span>{docStatus.label}</span>
                          </div>
                          {/* 时间戳显示 */}
                          {doc.status === 'sent' && doc.sentDate && (
                            <span className="text-xs text-text-secondary">
                              Sent: {new Date(doc.sentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          )}
                          {doc.status === 'signed' && (
                            <div className="flex items-center gap-2">
                              {doc.sentDate && (
                                <span className="text-xs text-text-secondary">
                                  Sent: {new Date(doc.sentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                              )}
                              {doc.signedDate && (
                                <>
                                  <span className="text-xs text-text-secondary">•</span>
                                  <span className="text-xs text-primary font-medium">
                                    Signed: {new Date(doc.signedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleViewDocument(selectedSignatory, doc)}
                          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/5 border border-border-dark text-text-primary text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-sm">visibility</span>
                          <span>View</span>
                        </button>
                        
                        <button
                          onClick={() => handleDownloadDocument(doc)}
                          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/5 border border-border-dark text-text-primary text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-sm">download</span>
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 添加签署人模态框 */}
      {showAddSignatoryModal && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleCloseAddSignatory}
        >
          <div 
            className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
              <div className="flex-1" style={{ minWidth: '0' }}>
                <h3 className="text-lg font-bold text-text-primary mb-1 truncate" style={{ minWidth: '0' }}>
                  Add New Signatory
                </h3>
                <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
                  Documents will be automatically assigned
                </p>
              </div>
              <button
                onClick={handleCloseAddSignatory}
                className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* 表单内容 */}
            <div className="p-6 space-y-4">
              {/* 姓名输入 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-text-primary">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={signatoryForm.name}
                  onChange={(e) => setSignatoryForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., John Smith"
                  className="w-full h-12 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary placeholder-text-secondary focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                />
              </div>
              
              {/* 邮箱输入 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-text-primary">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  value={signatoryForm.email}
                  onChange={(e) => setSignatoryForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="e.g., john.smith@company.com"
                  className="w-full h-12 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary placeholder-text-secondary focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                />
              </div>
              
              {/* 角色选择 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-text-primary">
                  Role <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                    className="w-full h-12 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary">
                        {PREDEFINED_ROLES.find(r => r.name === signatoryForm.role)?.icon}
                      </span>
                      <span>{signatoryForm.role}</span>
                    </div>
                    <span className={`material-symbols-outlined transition-transform ${showRoleDropdown ? 'rotate-180' : ''}`}>
                      expand_more
                    </span>
                  </button>
                  
                  {/* 下拉选项 */}
                  {showRoleDropdown && (
                    <div className="absolute z-10 w-full mt-2 bg-card-dark border border-border-dark rounded-lg shadow-2xl max-h-[280px] overflow-y-auto">
                      {PREDEFINED_ROLES.map((role) => (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => {
                            setSignatoryForm(prev => ({ ...prev, role: role.name }));
                            setShowRoleDropdown(false);
                          }}
                          className={`w-full flex items-center gap-4 px-4 py-3 text-left transition-colors ${
                            signatoryForm.role === role.name
                              ? 'bg-primary/10 border-l-2 border-primary'
                              : 'hover:bg-white/5'
                          }`}
                        >
                          <span className={`material-symbols-outlined ${
                            signatoryForm.role === role.name ? 'text-primary' : 'text-text-secondary'
                          }`}>
                            {role.icon}
                          </span>
                          <div className="flex-1">
                            <div className={`text-sm font-medium ${
                              signatoryForm.role === role.name ? 'text-primary' : 'text-text-primary'
                            }`}>
                              {role.name}
                            </div>
                            <div className="text-xs text-text-secondary mt-0.5">
                              {role.description}
                            </div>
                          </div>
                          {signatoryForm.role === role.name && (
                            <span className="material-symbols-outlined text-primary">check</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Documents will be automatically assigned based on the selected role
                </p>
              </div>
            </div>
            
            {/* 底部按钮 */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-border-dark">
              <button
                onClick={handleCloseAddSignatory}
                className="h-12 px-6 rounded-lg bg-transparent border border-border-dark text-text-primary font-bold hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSignatory}
                className="h-12 px-6 rounded-lg bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
              >
                Add Signatory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 编辑签署人模态框 */}
      {showEditSignatoryModal && editingSignatoryInfo && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleCloseEditSignatory}
        >
          <div 
            className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
              <div className="flex-1" style={{ minWidth: '0' }}>
                <h3 className="text-lg font-bold text-text-primary mb-1 truncate" style={{ minWidth: '0' }}>
                  Edit Signatory
                </h3>
                <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
                  Update information and role assignment
                </p>
              </div>
              <button
                onClick={handleCloseEditSignatory}
                className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* 表单内容 */}
            <div className="p-6 space-y-4">
              {/* 姓名输入 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-text-primary">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={signatoryForm.name}
                  onChange={(e) => setSignatoryForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., John Smith"
                  className="w-full h-12 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary placeholder-text-secondary focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                />
              </div>
              
              {/* 邮箱输入 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-text-primary">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  value={signatoryForm.email}
                  onChange={(e) => setSignatoryForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="e.g., john.smith@company.com"
                  className="w-full h-12 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary placeholder-text-secondary focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors"
                />
              </div>
              
              {/* 角色选择 */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-text-primary">
                  Role <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowEditRoleDropdown(!showEditRoleDropdown)}
                    className="w-full h-12 px-4 rounded-lg bg-white/5 border border-border-dark text-text-primary hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary">
                        {PREDEFINED_ROLES.find(r => r.name === signatoryForm.role)?.icon}
                      </span>
                      <span>{signatoryForm.role}</span>
                    </div>
                    <span className={`material-symbols-outlined transition-transform ${showEditRoleDropdown ? 'rotate-180' : ''}`}>
                      expand_more
                    </span>
                  </button>
                  
                  {/* 下拉选项 */}
                  {showEditRoleDropdown && (
                    <div className="absolute z-10 w-full mt-2 bg-card-dark border border-border-dark rounded-lg shadow-2xl max-h-[280px] overflow-y-auto">
                      {PREDEFINED_ROLES.map((role) => (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => {
                            setSignatoryForm(prev => ({ ...prev, role: role.name }));
                            setShowEditRoleDropdown(false);
                          }}
                          className={`w-full flex items-center gap-4 px-4 py-3 text-left transition-colors ${
                            signatoryForm.role === role.name
                              ? 'bg-primary/10 border-l-2 border-primary'
                              : 'hover:bg-white/5'
                          }`}
                        >
                          <span className={`material-symbols-outlined ${
                            signatoryForm.role === role.name ? 'text-primary' : 'text-text-secondary'
                          }`}>
                            {role.icon}
                          </span>
                          <div className="flex-1">
                            <div className={`text-sm font-medium ${
                              signatoryForm.role === role.name ? 'text-primary' : 'text-text-primary'
                            }`}>
                              {role.name}
                            </div>
                            <div className="text-xs text-text-secondary mt-0.5">
                              {role.description}
                            </div>
                          </div>
                          {signatoryForm.role === role.name && (
                            <span className="material-symbols-outlined text-primary">check</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Documents will be reassigned if role changes
                </p>
              </div>
            </div>
            
            {/* 底部按钮 */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-border-dark">
              <button
                onClick={handleCloseEditSignatory}
                className="h-12 px-6 rounded-lg bg-transparent border border-border-dark text-text-primary font-bold hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleEditSignatory}
                className="h-12 px-6 rounded-lg bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 角色选择模态框 */}
      {showRoleModal && editingSignatory && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => {
            setShowRoleModal(false);
            setEditingSignatory(null);
          }}
        >
          <div 
            className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部 */}
            <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
              <div className="flex-1" style={{ minWidth: '0' }}>
                <h3 className="text-lg font-bold text-text-primary mb-1" style={{ minWidth: '0' }}>
                  Select Role
                </h3>
                <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
                  {editingSignatory.name} - Current: {editingSignatory.role}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowRoleModal(false);
                  setEditingSignatory(null);
                }}
                className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            {/* 角色列表 */}
            <div className="p-6">
              <div className="grid grid-cols-1 gap-3">
                {PREDEFINED_ROLES.map((role) => {
                  const isCurrentRole = editingSignatory.role === role.name;
                  return (
                    <button
                      key={role.id}
                      onClick={() => handleSelectRole(role.name)}
                      className={`flex items-center justify-between gap-4 p-4 rounded-lg border transition-all text-left w-full ${
                        isCurrentRole
                          ? 'bg-primary/10 border-primary text-text-primary'
                          : 'bg-white/5 border-border-dark hover:bg-white/10 hover:border-primary/50 text-text-primary'
                      }`}
                      style={{ minWidth: '0' }}
                    >
                      {/* 左侧：图标 + 角色信息 */}
                      <div className="flex items-center gap-4 flex-1" style={{ minWidth: '0' }}>
                        {/* 图标 */}
                        <div className={`flex items-center justify-center w-10 h-10 rounded-lg flex-shrink-0 ${
                          isCurrentRole ? 'bg-primary text-background-dark' : 'bg-white/10 text-text-secondary'
                        }`}>
                          <span className="material-symbols-outlined text-xl">
                            {role.icon}
                          </span>
                        </div>
                        
                        {/* 角色名称 - 较窄 */}
                        <div className="w-48 flex-shrink-0">
                          <h4 className="font-semibold text-sm truncate">{role.name}</h4>
                        </div>
                        
                        {/* 描述 - 可伸缩 */}
                        <div className="flex-1" style={{ minWidth: '0' }}>
                          <p className="text-xs text-text-secondary truncate">{role.description}</p>
                        </div>
                      </div>
                      
                      {/* 右侧：Current徽章和单选按钮 */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        {isCurrentRole && (
                          <>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary text-background-dark text-xs font-bold whitespace-nowrap">
                              <span className="material-symbols-outlined text-xs">check</span>
                              <span>Current</span>
                            </span>
                            <span className="material-symbols-outlined text-primary">
                              radio_button_checked
                            </span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              
              {/* 提示信息 */}
              <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-start gap-3" style={{ minWidth: '0' }}>
                  <span className="material-symbols-outlined text-primary text-sm mt-0.5 flex-shrink-0">info</span>
                  <p className="text-xs text-text-secondary leading-relaxed flex-1" style={{ minWidth: '0' }}>
                    Changing the role will automatically reassign the documents that need to be signed based on the new role requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
