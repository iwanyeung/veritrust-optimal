'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/shared/Card';
import {
  unifiedSections as unifiedSectionDefs,
  unifiedFieldDefs,
  getFormMappings,
  formFieldMappings,
  type FormId,
} from '@/lib/onboard/step7FieldMappings';

// 类型定义
type ConfidenceLevel = 'high' | 'medium' | 'low';

interface UnifiedField {
  id: string;
  label: string;
  value: string;
  source: string;
  confidence: ConfidenceLevel;
  required: boolean;
}

interface UnifiedSection {
  id: string;
  title: string;
  fields: UnifiedField[];
}

interface FormSummary {
  id: string;
  name: string;
  kind: 'internal' | 'regulatory';
  autoFilled: number;
  totalFields: number;
  criticalPending: number;
}

interface PendingItem {
  id: string;
  title: string;
  question: string;      // 当前这项要用户确认/处理的主题
  aiSuggestion: string;  // AI 给出的建议值（可被用户接受或编辑）
  source: string;        // 信息来源（文档/步骤）
  confidence: ConfidenceLevel; // AI 置信度，用于在下方卡片中同步展示
  affectedForms: string[]; // 受影响的表格名称
  reasoning: string;     // AI 为什么这样建议（推理说明）
  riskNote?: string;
  required: boolean;
  status: 'pending' | 'accepted' | 'edited' | 'deferred';
}

// ---------- 基于配置的 mock 辅助函数（仅预览用，可后续替换为真实数据） ----------

function getMockFieldValue(fieldId: string): string {
  switch (fieldId) {
    case 'entity.legalName':
      return 'VeriBit Limited';
    case 'entity.registrationNumber':
      return '12345678-000-01-23-A';
    case 'entity.jurisdiction':
      return 'Hong Kong';
    case 'entity.registeredAddress':
      return '123 Registration Road, Central, Hong Kong';
    case 'entity.businessAddress':
      return 'Unit 1203, XXX Tower, Central, Hong Kong';
    case 'business.natureOfBusiness':
      return 'Fintech platform providing digital asset services';
    case 'business.detailedDescription':
      return 'Provides B2B SaaS tools for compliance screening and onboarding.';
    case 'account.purpose':
      return 'Settlement of client transactions and operational expenses';
    case 'account.expectedVolume':
      return 'Estimated annual volume: USD 5–10M';
    case 'ownership.uboList':
      return '3 UBOs identified with >25% ownership or control.';
    case 'tax.crsEntityType':
      return 'Active NFE';
    case 'tax.fatcaStatus':
      return 'Active NFFE (Non-Financial Foreign Entity)';
    case 'tax.residences':
      return 'Hong Kong';
    case 'tax.tins':
      return 'TIN: 1234567 (Hong Kong)';
    case 'aml.overallRiskRating':
      return 'Medium risk based on jurisdiction, industry and product set.';
    case 'aml.sourceOfFunds':
      return 'Operating revenues from B2B SaaS clients.';
    case 'aml.hasWrittenAMLPolicy':
      return 'Yes – documented AML/CTF policies are in place.';
    default:
      return 'TBD';
  }
}

function getMockFieldSource(fieldId: string): string {
  switch (fieldId) {
    case 'entity.legalName':
    case 'entity.registrationNumber':
    case 'entity.registeredAddress':
      return 'Business Registration Certificate';
    case 'entity.jurisdiction':
      return 'Step 1: Jurisdiction Selection';
    case 'entity.businessAddress':
      return 'NNC1 Form / Step 5 Business Profile';
    case 'business.natureOfBusiness':
    case 'business.detailedDescription':
      return 'Step 5: Business Profile Collection';
    case 'account.purpose':
    case 'account.expectedVolume':
      return 'Step 7: Due Diligence Questionnaire';
    case 'ownership.uboList':
      return 'Step 3 & Step 4: UBO Identification & Structure';
    case 'tax.crsEntityType':
    case 'tax.residences':
    case 'tax.tins':
      return 'CRS/FATCA rules applied on entity profile';
    case 'tax.fatcaStatus':
      return 'FATCA classification rules';
    case 'aml.overallRiskRating':
    case 'aml.sourceOfFunds':
    case 'aml.hasWrittenAMLPolicy':
      return 'Internal AML/KYC engine and user inputs';
    default:
      return 'AI aggregation across previous steps';
  }
}

function getMockFieldConfidence(fieldId: string): ConfidenceLevel {
  switch (fieldId) {
    case 'entity.legalName':
    case 'entity.registrationNumber':
    case 'entity.jurisdiction':
    case 'entity.registeredAddress':
      return 'high';
    case 'business.natureOfBusiness':
    case 'entity.businessAddress':
    case 'tax.residences':
    case 'tax.tins':
      return 'medium';
    case 'account.purpose':
    case 'account.expectedVolume':
    case 'aml.sourceOfFunds':
      return 'medium';
    default:
      return 'low';
  }
}

// 样例表格文件映射（仅用于 MVP 预览）
// 注意：为避免浏览器阻止 file:// 访问，这里使用相对 URL，
// 需要你将对应 PDF 文件拷贝到 Next.js 项目的 public/sample-forms 目录下。
const FORM_PREVIEW_FILES: Record<FormId, { label: string; path: string }[]> = {
  'account-opening': [
    {
      label: 'Account Opening Form.pdf',
      path: '/sample-forms/Account%20Opening%20Form.pdf',
    },
  ],
  'crs-entity': [
    {
      label: 'CRS_Entity_Self-Certification_Form.pdf',
      path: '/sample-forms/CRS_Entity_Self-Certification_Form.pdf',
    },
  ],
  edd: [
    {
      label: 'EDD Form.pdf',
      path: '/sample-forms/EDD%20Form.pdf',
    },
  ],
  w8: [
    {
      label: 'W8.pdf',
      path: '/sample-forms/W8.pdf',
    },
  ],
  w9: [
    {
      label: 'W9.pdf',
      path: '/sample-forms/W9.pdf',
    },
  ],
  wolfsberg: [
    {
      label: 'Wolfsberg Questionnaire.pdf',
      path: '/sample-forms/Wolfsberg%20Questionnaire.pdf',
    },
  ],
};

// 构造某个表格的关键字段预览（基于配置 + mock 值）
function buildFormPreviewFields(formId: FormId | null): UnifiedField[] {
  if (!formId) return [];
  const mappings = getFormMappings(formId);
  const unifiedIds = Array.from(
    new Set(mappings.map(m => m.unifiedFieldId).filter(Boolean)),
  ) as string[];

  return unifiedIds
    .map(id => {
      const def = unifiedFieldDefs.find(f => f.id === id);
      if (!def) return null;
      return {
        id: def.id,
        label: def.label,
        value: getMockFieldValue(def.id),
        source: getMockFieldSource(def.id),
        confidence: getMockFieldConfidence(def.id),
        required: def.required,
      } as UnifiedField;
    })
    .filter(Boolean) as UnifiedField[];
}

// 表单元数据（用于展示名称和类型，也会用于 Pending Items 中展示受影响的表）
const FORM_META: { id: FormId; name: string; kind: FormSummary['kind'] }[] = [
  { id: 'edd', name: 'VeriTrust DDQ / EDD Form', kind: 'internal' },
  { id: 'account-opening', name: 'Account Opening Form', kind: 'internal' },
  { id: 'crs-entity', name: 'CRS Entity Self-Certification', kind: 'regulatory' },
  { id: 'w8', name: 'W-8BEN-E', kind: 'regulatory' },
  { id: 'w9', name: 'W-9', kind: 'regulatory' },
  { id: 'wolfsberg', name: 'Wolfsberg Questionnaire', kind: 'regulatory' },
];

export default function Step7OrchestratorPage() {
  const router = useRouter();

  // 统一信息模型数据（从配置生成 mock 视图）
  const unifiedSections = useMemo<UnifiedSection[]>(() => {
    return unifiedSectionDefs.map(sectionDef => {
      const fields: UnifiedField[] = sectionDef.fieldIds
        .map(fieldId => {
          const def = unifiedFieldDefs.find(f => f.id === fieldId);
          if (!def) return null;
          return {
            id: def.id,
            label: def.label,
            value: getMockFieldValue(def.id),
            source: getMockFieldSource(def.id),
            confidence: getMockFieldConfidence(def.id),
            required: def.required,
          };
        })
        .filter(Boolean) as UnifiedField[];

      return {
        id: sectionDef.id,
        title: sectionDef.title,
        fields,
      };
    });
  }, []);

  // 待确认问题列表状态（只存状态覆盖，列表本身由配置和统一字段动态生成）
  const [pendingStatusOverrides, setPendingStatusOverrides] = useState<
    Record<string, PendingItem['status']>
  >({});
  const [pendingEditedValues, setPendingEditedValues] = useState<Record<string, string>>({});

  // 追踪通过"一键确认"功能确认的字段（sectionId -> fieldIds[]）
  const [bulkConfirmedFields, setBulkConfirmedFields] = useState<Record<string, string[]>>({});

  // 字段确认状态：初始时不自动确认任何字段（包括高置信度字段）
  const [confirmedFieldIds, setConfirmedFieldIds] = useState<Set<string>>(
    () => new Set<string>(),
  );

  // 已确认项目折叠状态
  const [isConfirmedCollapsed, setIsConfirmedCollapsed] = useState(true);

  // 折叠状态管理：默认全部收起（首次进入/刷新时不自动展开）
  const [expandedSections, setExpandedSections] = useState<Set<string>>(() => {
    return new Set();
  });

  // 切换折叠状态
  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  // 计算核心字段确认进度
  const { totalRequiredFields, confirmedRequiredFields } = useMemo(() => {
    let total = 0;
    let confirmed = 0;
    unifiedSections.forEach(section => {
      section.fields.forEach(field => {
        if (field.required) {
          total++;
          if (confirmedFieldIds.has(field.id)) {
            confirmed++;
          }
        }
      });
    });
    return { totalRequiredFields: total, confirmedRequiredFields: confirmed };
  }, [unifiedSections, confirmedFieldIds]);

  // 基于配置和统一字段生成"待确认问题列表"
  const pendingItems = useMemo<PendingItem[]>(() => {
    const items: PendingItem[] = [];

    unifiedSections.forEach(section => {
      section.fields.forEach(field => {
        // 策略：必填字段 或 低置信度字段，需要出现在待确认列表
        const shouldInclude = field.required || field.confidence === 'low';
        if (!shouldInclude) return;

        const relatedMappings = formFieldMappings.filter(m => m.unifiedFieldId === field.id);
        const affectedForms =
          relatedMappings.length > 0
            ? Array.from(
                new Set(
                  relatedMappings.map(m => {
                    const meta = FORM_META.find(f => f.id === m.formId);
                    return meta?.name ?? m.formId;
                  })
                )
              )
            : ['Unified Profile'];

        const status = pendingStatusOverrides[field.id] ?? 'pending';
        const editedValue = pendingEditedValues[field.id];

        items.push({
          id: field.id,
          title: field.label,
          question: `Please confirm the value for "${field.label}".`,
          aiSuggestion: editedValue ?? field.value,
          source: field.source,
          confidence: field.confidence,
          affectedForms,
          reasoning: `AI pre-filled this field based on the extracted data and consistency checks across previous steps.`,
          riskNote: field.required ? 'Required for regulatory or tax compliance.' : undefined,
          required: field.required,
          status,
        });
      });
    });

    return items;
  }, [unifiedSections, pendingStatusOverrides, pendingEditedValues]);

  // 表格概览数据（基于映射 + pendingItems 的预览版）
  const forms = useMemo<FormSummary[]>(() => {
    // 为快速查找 pending 状态，构建一个集合
    const pendingRequiredIds = new Set(
      pendingItems.filter(item => item.required && item.status === 'pending').map(item => item.id),
    );

    return FORM_META.map(({ id, name, kind }) => {
      const mappings = getFormMappings(id);
      const totalFields = mappings.length || 1;

      const pendingForForm = mappings.filter(m =>
        m.unifiedFieldId ? pendingRequiredIds.has(m.unifiedFieldId) : false,
      );

      const criticalPending = pendingForForm.filter(m => m.critical).length;
      const autoFilled = Math.max(totalFields - pendingForForm.length, 0);

      return {
        id,
        name,
        kind,
        autoFilled,
        totalFields,
        criticalPending,
      };
    });
  }, [pendingItems]);

  // 待处理 / 已确认项目切片
  const pendingItemsToReview = pendingItems.filter(item => item.status === 'pending');
  const confirmedItems = pendingItems.filter(
    item => item.status === 'accepted' || item.status === 'edited',
  );

  // 顶部展示用的整体 Forms readiness（MVP 阶段保持为静态文案，不随当前界面交互变化）
  // 例如：基于前序步骤/后端预估，设置为 78%
  const formsReadiness = 78;

  // 计算是否可以继续
const remainingRequiredPendingItems = useMemo(
  () => pendingItems.filter(item => item.required && item.status === 'pending').length,
    [pendingItems],
);

  const canContinue = remainingRequiredPendingItems === 0 && confirmedRequiredFields === totalRequiredFields;

  // 选中的表格（依赖 forms，需要放在 forms 之后）
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<{ label: string; path: string } | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');

  const selectedForm = useMemo(
    () => forms.find(f => f.id === selectedFormId) ?? null,
    [forms, selectedFormId],
  );

  const selectedFormPreviewFields = useMemo(
    () => buildFormPreviewFields((selectedFormId as FormId | null) ?? null),
    [selectedFormId],
  );

  // 监听 Esc 键关闭预览窗口
  useEffect(() => {
    if (!isPreviewOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPreviewOpen(false);
        setPreviewFile(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPreviewOpen]);

  // 处理函数
  const handleConfirmField = (fieldId: string) => {
    setConfirmedFieldIds(prev => new Set(prev).add(fieldId));
  };

  const updatePendingItemStatus = (itemId: string, status: PendingItem['status']) => {
    setPendingStatusOverrides(prev => ({
      ...prev,
      [itemId]: status,
    }));

    // 当用户接受或编辑时，将对应字段视为"已确认"，让 Unified Profile 与进度条同步更新
    if (status === 'accepted' || status === 'edited') {
      setConfirmedFieldIds(prev => {
        const next = new Set(prev);
        next.add(itemId);
        return next;
      });
    }
    
    // 当状态改回 pending 时，从确认字段集合中移除（撤销操作）
    if (status === 'pending') {
      setConfirmedFieldIds(prev => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  const startEditPendingItem = (itemId: string, currentValue: string) => {
    setEditingItemId(itemId);
    setEditingText(currentValue);
  };

  const saveEditPendingItem = (itemId: string) => {
    const value = editingText.trim();
    if (!value) {
      alert('Edited content cannot be empty.');
      return;
    }

    setPendingEditedValues(prev => ({
      ...prev,
      [itemId]: value,
    }));

    updatePendingItemStatus(itemId, 'edited');
    setEditingItemId(null);
    setEditingText('');
  };

  const cancelEditPendingItem = () => {
    setEditingItemId(null);
    setEditingText('');
  };

  // 一键确认某个分组中所有 High 置信度字段
  const confirmHighConfidenceInSection = (sectionId: string) => {
    const section = unifiedSections.find(s => s.id === sectionId);
    if (!section) return;

    const highConfidenceFieldIds = section.fields
      .filter(field => field.confidence === 'high')
      .map(field => field.id);

    if (highConfidenceFieldIds.length === 0) return;

    // 记录这些字段是通过一键确认的
    setBulkConfirmedFields(prev => ({
      ...prev,
      [sectionId]: highConfidenceFieldIds,
    }));

    // 更新确认字段集合
    setConfirmedFieldIds(prev => {
      const next = new Set(prev);
      highConfidenceFieldIds.forEach(id => next.add(id));
      return next;
    });

    // 同步更新 pending 状态，将对应项标记为 accepted（会联动下方列表和右侧 Forms）
    setPendingStatusOverrides(prev => {
      const next = { ...prev };
      highConfidenceFieldIds.forEach(id => {
        next[id] = 'accepted';
      });
      return next;
    });
  };

  // 撤销某个分组的一键确认
  const undoBulkConfirmInSection = (sectionId: string) => {
    const fieldIds = bulkConfirmedFields[sectionId];
    if (!fieldIds || fieldIds.length === 0) return;

    // 从确认字段集合中移除
    setConfirmedFieldIds(prev => {
      const next = new Set(prev);
      fieldIds.forEach(id => next.delete(id));
      return next;
    });

    // 清除 pending 状态覆盖，让这些字段重新变为 pending
    setPendingStatusOverrides(prev => {
      const next = { ...prev };
      fieldIds.forEach(id => {
        delete next[id];
      });
      return next;
    });

    // 清除一键确认记录
    setBulkConfirmedFields(prev => {
      const next = { ...prev };
      delete next[sectionId];
      return next;
    });
  };

  const handleConfirmAndContinue = () => {
    if (!canContinue) {
      alert('Please handle all required questions and confirm all core fields first');
      return;
    }
    // 保存数据到 localStorage（如果需要）
    // TODO: 实际实现中，这里应该保存数据到后端
    const step7Data = {
      confirmedFields: Array.from(confirmedFieldIds),
      pendingStatusOverrides,
      pendingEditedValues,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('step7Data', JSON.stringify(step7Data));
    
    // 导航到 Step8
    router.push('/step8');
  };

  const handleSaveDraft = () => {
    // TODO: 实际实现中，这里应该保存草稿数据到后端或本地存储
    // 目前先实现导航跳转
    router.push('/step6');
  };

  // 获取置信度颜色
  const getConfidenceColor = (confidence: ConfidenceLevel) => {
    switch (confidence) {
      case 'high':
        return 'text-primary';
      case 'medium':
        return 'text-yellow-400';
      case 'low':
        return 'text-orange-400';
      default:
        return 'text-text-secondary';
    }
  };

  // 获取置信度徽章
  const getConfidenceBadge = (confidence: ConfidenceLevel) => {
    const labels = { high: 'High', medium: 'Medium', low: 'Low' };
    return (
      <span className={`text-xs font-bold px-2 py-0.5 rounded ${getConfidenceColor(confidence)} bg-${confidence === 'high' ? 'primary' : confidence === 'medium' ? 'yellow-400' : 'orange-400'}/10`}>
        {labels[confidence]}
      </span>
    );
  };

  return (
    <div className="flex flex-1 items-center justify-center p-3 sm:p-4 lg:p-6">
      <div className="w-full" style={{ maxWidth: '1600px' }}>
        <div className="flex flex-col gap-6 min-h-[calc(100vh-200px)]">
          {/* 顶部进度与合规提示 - 简化 */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-primary">Step 7 of 9: Due Diligence Forms</p>
              </div>
              <div className="h-1 w-full rounded-full bg-border-dark">
                <div
                  className="h-1 rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${formsReadiness}%` }}
                ></div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-text-primary">
                AI-Assisted Due Diligence Forms
              </h1>
              <p className="text-sm text-text-secondary leading-relaxed">
                AI has pre-filled all forms. Please review and confirm key items.
              </p>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-xs text-text-primary">
                  Core fields:{' '}
                  <span className="font-bold text-primary">
                    {confirmedRequiredFields}/{totalRequiredFields}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* 主要内容区域：左右两列布局 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
            {/* 左列：统一信息总览 + 待确认问题列表（合并为一个卡片） */}
            <div className="flex flex-col gap-6">
              <Card className="flex flex-col gap-4 p-6">
                {/* Unified Profile 概览（折叠，只读） */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-text-primary">
                      Unified Due Diligence Profile
                    </h2>
                  </div>
                  <div className="text-[11px] text-text-secondary leading-relaxed flex flex-col gap-1.5">
                    <span>AI confidence levels:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-1.5 py-0.5 rounded bg-primary/20 text-primary font-semibold">
                        High
                      </span>
                      <span className="text-[11px] text-text-secondary">
                        can usually be accepted as-is.
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-400/20 text-yellow-400 font-semibold">
                        Medium
                      </span>
                      <span className="text-[11px] text-text-secondary">
                        should be quickly double-checked.
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-1.5 py-0.5 rounded bg-orange-400/20 text-orange-400 font-semibold">
                        Low
                      </span>
                      <span className="text-[11px] text-text-secondary">
                        requires careful manual review or adjustment.
                      </span>
                    </div>
                    <div className="text-[11px] text-text-secondary/80 flex items-center flex-wrap gap-1.5">
                      <span className="material-symbols-outlined text-xs text-primary/80 mr-0.5">
                        lightbulb
                      </span>
                      <span>Tip: click the</span>
                      {/* 小型圆形进度标记示意（静态 0% 状态），与右侧按钮视觉一致 */}
                      <span className="inline-flex w-4 h-4 rounded-full border border-primary/50 bg-background-dark relative overflow-hidden">
                        <span
                          className="absolute inset-0"
                          style={{
                            background:
                              'conic-gradient(#00FF85 0deg, rgba(0, 255, 133, 0.06) 0deg)',
                          }}
                        />
                        <span className="absolute inset-0 m-[2px] rounded-full bg-background-dark" />
                      </span>
                      <span>icon on the right of each group to auto-confirm all</span>
                      <span className="text-xs px-1 py-0.5 rounded bg-primary/20 text-primary font-semibold">
                        High
                      </span>
                      <span>confidence fields in that group.</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col">
                  {unifiedSections.map((section, index) => {
                    const isExpanded = expandedSections.has(section.id);
                    const sectionConfirmedCount = section.fields.filter(f => confirmedFieldIds.has(f.id)).length;
                    const sectionTotalCount = section.fields.length;
                    const completionRatio =
                      sectionTotalCount === 0 ? 0 : sectionConfirmedCount / sectionTotalCount;
                    const isComplete = completionRatio >= 1;

                    return (
                      <div
                        key={section.id}
                        className={index !== unifiedSections.length - 1 ? 'border-b border-border-dark' : ''}
                      >
                        {/* 折叠标题栏 */}
                        <button
                          type="button"
                          onClick={() => toggleSection(section.id)}
                          className="w-full flex items-center justify-between px-0 py-3 hover:bg-white/5 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="material-symbols-outlined text-text-secondary transition-transform"
                              style={{
                                transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                fontSize: '20px',
                              }}
                            >
                              chevron_right
                            </span>
                            <h3 className="text-sm font-semibold text-text-primary">{section.title}</h3>
                            <span className="text-xs text-text-secondary">
                              ({sectionConfirmedCount}/{sectionTotalCount})
                            </span>
                          </div>
                          {/* 组级进度徽章：未完成时显示圆形饼状进度，完成后显示 verified 徽章 */}
                          <div className="flex-shrink-0 flex items-center gap-2">
                            {isComplete ? (
                              // 完成时：显示 verified 徽章
                              <div
                                className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center"
                                aria-label="Section fully confirmed"
                              >
                                <span className="material-symbols-outlined text-primary text-base leading-none">
                                  verified
                                </span>
                              </div>
                            ) : (
                              // 未完成时：仅显示环形进度，不叠加 verified 图标
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={e => {
                                  e.stopPropagation();
                                  confirmHighConfidenceInSection(section.id);
                                }}
                                onKeyDown={e => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    confirmHighConfidenceInSection(section.id);
                                  }
                                }}
                                className="w-6 h-6 rounded-full border border-primary/50 bg-background-dark relative overflow-hidden flex-shrink-0 hover:border-primary hover:bg-primary/5 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50"
                                aria-label={`Click to confirm all High confidence fields in this section (${Math.round(
                                  completionRatio * 100,
                                )}% confirmed)`}
                                title="Click to auto-confirm all High confidence fields in this section"
                              >
                                {/* 外层饼状进度圈（带平滑过渡） */}
                                <div
                                  className="absolute inset-0 transition-[background] duration-300 ease-out"
                                  style={{
                                    background: `conic-gradient(#00FF85 ${
                                      completionRatio * 360
                                    }deg, rgba(0, 255, 133, 0.06) 0deg)`,
                                  }}
                                />
                                {/* 内层遮罩，形成环形"空心"效果 */}
                                <div className="absolute inset-0 m-[3px] rounded-full bg-background-dark" />
                              </div>
                            )}
                            {/* 撤销按钮：只要有一键确认的记录就显示（无论 section 是否完成） */}
                            {bulkConfirmedFields[section.id] && bulkConfirmedFields[section.id].length > 0 && (
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={e => {
                                  e.stopPropagation();
                                  undoBulkConfirmInSection(section.id);
                                }}
                                onKeyDown={e => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    undoBulkConfirmInSection(section.id);
                                  }
                                }}
                                className="text-xs text-text-secondary hover:text-text-primary transition-colors px-2 py-1 rounded hover:bg-white/5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50"
                                title="Undo bulk confirmation for High confidence fields"
                                aria-label="Undo bulk confirmation"
                              >
                                Undo
                              </div>
                            )}
                          </div>
                        </button>
                        
                        {/* 折叠内容（只读） */}
                        {isExpanded && (
                          <div className="pb-2 pt-1 bg-background-dark/30">
                            <div className="flex flex-col gap-2">
                              {section.fields.map(field => {
                                const isConfirmed = confirmedFieldIds.has(field.id);
                                return (
                                  <div
                                    key={field.id}
                                    className={`flex items-start justify-between gap-3 p-2.5 rounded-lg ${
                                      isConfirmed
                                        ? 'bg-primary/5 border border-primary/20'
                                        : 'bg-white/5 border border-border-dark/50'
                                    }`}
                                  >
                                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-sm font-medium text-text-primary">{field.label}</span>
                                        {field.required && (
                                          <span className="text-xs text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded">
                                            Required
                                          </span>
                                        )}
                                        <span
                                          className={`text-xs px-1.5 py-0.5 rounded ${
                                            field.confidence === 'high'
                                              ? 'bg-primary/20 text-primary'
                                              : field.confidence === 'medium'
                                              ? 'bg-yellow-400/20 text-yellow-400'
                                              : 'bg-orange-400/20 text-orange-400'
                                          }`}
                                        >
                                          {field.confidence === 'high'
                                            ? 'High'
                                            : field.confidence === 'medium'
                                            ? 'Medium'
                                            : 'Low'}
                                        </span>
                                      </div>
                                      <span className="text-sm font-semibold text-white truncate">
                                        {field.value}
                                      </span>
                                      <span className="text-xs text-text-secondary/60">From: {field.source}</span>
                                    </div>
                                    {isConfirmed && (
                                      <span className="material-symbols-outlined text-primary text-lg flex-shrink-0">
                                        check_circle
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 分割线，从概览过渡到操作列表 */}
                <div className="mt-4 pt-4 border-t border-border-dark" />

                {/* Remaining Items - 唯一交互入口 */}
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-text-primary">
                    Review &amp; Confirm Required Fields
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-orange-400 font-semibold">
                      {pendingItemsToReview.length} pending
                    </span>
                    {confirmedItems.length > 0 && (
                      <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                        {confirmedItems.length} confirmed
                      </span>
                    )}
                  </div>
                </div>
                {/* 待处理项目列表：仅展示 pending 项，保持区域简洁 */}
                <div className="flex flex-col gap-3 mt-2">
                  {pendingItemsToReview.map(item => {
                    const isConfirmed = item.status === 'accepted' || item.status === 'edited';
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col gap-2.5 p-3 rounded-lg border ${
                          isConfirmed
                            ? 'bg-primary/5 border-primary/20'
                            : item.required
                            ? 'bg-orange-500/5 border-orange-500/20'
                            : 'bg-white/5 border-border-dark/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-sm font-semibold text-text-primary">{item.title}</h3>
                              {item.required && (
                                <span className="text-xs text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded">
                                  Required
                                </span>
                              )}
                              <span
                                className={`text-xs px-1.5 py-0.5 rounded ${
                                  item.confidence === 'high'
                                    ? 'bg-primary/20 text-primary'
                                    : item.confidence === 'medium'
                                    ? 'bg-yellow-400/20 text-yellow-400'
                                    : 'bg-orange-400/20 text-orange-400'
                                }`}
                              >
                                {item.confidence === 'high'
                                  ? 'High'
                                  : item.confidence === 'medium'
                                  ? 'Medium'
                                  : 'Low'}
                              </span>
                            </div>
                            <div className="p-2 bg-background-dark rounded border border-border-dark/50">
                              <p className="text-xs text-text-secondary mb-1">AI Suggestion:</p>
                              <p className="text-sm font-semibold text-white">{item.aiSuggestion}</p>
                              <p className="text-[11px] text-text-secondary/80 mt-1">
                                <span className="font-semibold">Source:</span> {item.source}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                              <span className="text-xs text-text-secondary/70">Affects:</span>
                              {item.affectedForms.map((form, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary"
                                >
                                  {form}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        {/* 操作区：普通状态 & 编辑状态（已确认状态在下方折叠区中处理） */}
                        {editingItemId === item.id ? (
                          <div className="flex flex-col gap-2 mt-2">
                            <textarea
                              value={editingText}
                              onChange={e => setEditingText(e.target.value)}
                              className="w-full min-h-[80px] rounded-lg bg-background-dark border border-border-dark px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary resize-y"
                              placeholder="请输入你修改后的最终表格答案，将替代当前的 AI 建议。"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => saveEditPendingItem(item.id)}
                                className="flex-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                              >
                                Save & Confirm
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditPendingItem}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-white/5 text-text-secondary hover:bg-white/10 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          // 待确认状态：显示 Accept/Edit/Defer 按钮
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              type="button"
                              onClick={() => updatePendingItemStatus(item.id, 'accepted')}
                              className="flex-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditPendingItem(item.id, item.aiSuggestion)}
                              className="flex-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-white/5 text-text-primary hover:bg-white/10 transition-colors"
                            >
                              Edit
                            </button>
                            {!item.required && (
                              <button
                                type="button"
                                onClick={() => updatePendingItemStatus(item.id, 'deferred')}
                                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-white/5 text-text-secondary hover:bg-white/10 transition-colors"
                              >
                                Defer
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 已确认项目折叠区：保持页面清爽，仅在需要时展开查看/撤销/再编辑 */}
                {confirmedItems.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border-dark/60">
                    <button
                      type="button"
                      onClick={() => setIsConfirmedCollapsed(prev => !prev)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-primary/30 bg-primary/5 text-[11px] text-text-secondary hover:text-text-primary hover:bg-primary/10 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-sm">
                          history
                        </span>
                        <span className="font-semibold text-text-primary">
                          Confirmed items
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-bold">
                          {confirmedItems.length}
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-[18px] text-text-secondary">
                        {isConfirmedCollapsed ? 'expand_more' : 'expand_less'}
                      </span>
                    </button>

                    {!isConfirmedCollapsed && (
                      <div className="mt-2 flex flex-col gap-1.5">
                        {confirmedItems.map(item => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between px-2 py-1.5 rounded border border-primary/20 bg-primary/5"
                          >
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1 text-xs">
                                <span className="font-semibold text-text-primary truncate">
                                  {item.title}
                                </span>
                                <span className="text-[10px] px-1 py-0.5 rounded bg-primary/20 text-primary">
                                  {item.status === 'edited' ? 'Edited' : 'Accepted'}
                                </span>
                              </div>
                              <span className="text-[11px] text-text-secondary truncate">
                                {item.aiSuggestion}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  updatePendingItemStatus(item.id, 'pending');
                                  startEditPendingItem(item.id, item.aiSuggestion);
                                }}
                                className="px-2 py-1 text-[11px] font-bold rounded bg-white/5 text-text-primary hover:bg-white/10 transition-colors"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </div>

            {/* 右列：表格编排概览 - 简化 */}
            <div className="flex flex-col gap-6">
              <Card className="flex flex-col gap-4 p-6">
                <h2 className="text-lg font-bold text-text-primary">Forms Overview</h2>
                <div className="flex flex-col gap-3">
                  {forms.map(form => {
                    const progress = Math.round((form.autoFilled / form.totalFields) * 100);
                    const isSelected = selectedFormId === form.id;
                    const isReady = form.criticalPending === 0;

                    return (
                      <div
                        key={form.id}
                        onClick={() => setSelectedFormId(form.id === selectedFormId ? null : form.id)}
                        className={`flex flex-col gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-primary/10 border-primary/50'
                            : 'bg-white/5 border-border-dark/50 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-text-primary">{form.name}</h3>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded ${
                                form.kind === 'internal'
                                  ? 'bg-blue-500/10 text-blue-400'
                                  : 'bg-purple-500/10 text-purple-400'
                              }`}
                            >
                              {form.kind === 'internal' ? 'Internal' : 'Regulatory'}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-text-secondary">
                              {form.autoFilled}/{form.totalFields} ({progress}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-border-dark">
                            <div
                              className={`h-1.5 rounded-full transition-all ${
                                isReady ? 'bg-primary' : 'bg-orange-400'
                              }`}
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <div className="text-xs">
                            {form.criticalPending > 0 ? (
                              <span className="text-orange-400 font-semibold">
                                {form.criticalPending} pending
                              </span>
                            ) : (
                              <span className="text-primary font-semibold">All information completed, awaiting signature</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* 当前选中表格信息 - 关键字段预览 + 预览/下载占位按钮 */}
              {selectedForm && (
                <Card className="flex flex-col gap-3 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-base font-bold text-text-primary">Form Details</h2>
                      <p className="text-xs text-text-secondary leading-relaxed">
                        {selectedForm.name} has been pre-filled based on your unified profile. Review
                        key fields below or download the filled form for your own records.
                      </p>
                    </div>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded ${
                        selectedForm.kind === 'internal'
                          ? 'bg-blue-500/10 text-blue-400'
                          : 'bg-purple-500/10 text-purple-400'
                      }`}
                    >
                      {selectedForm.kind === 'internal' ? 'Internal' : 'Regulatory'}
                    </span>
                  </div>

                  {/* 关键字段预览列表 */}
                  <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                    {selectedFormPreviewFields.map(field => (
                      <div
                        key={field.id}
                        className="flex flex-col gap-1 rounded-lg bg-white/5 border border-border-dark/60 px-3 py-2"
                      >
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-text-primary">{field.label}</span>
                          {field.required && (
                            <span className="text-[10px] text-red-400 bg-red-400/10 rounded px-1 py-0.5">
                              Required
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-text-primary truncate">{field.value}</span>
                        <span className="text-[11px] text-text-secondary/70">From: {field.source}</span>
                      </div>
                    ))}
                    {selectedFormPreviewFields.length === 0 && (
                      <p className="text-xs text-text-secondary">
                        This form currently has no mapped unified fields in the MVP config.
                      </p>
                    )}
</div>

                  {/* 预览 & 下载按钮（MVP 占位行为） */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-dark/60 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!selectedForm) return;
                        const files = FORM_PREVIEW_FILES[selectedForm.id as FormId];
                        if (files && files.length > 0) {
                          setPreviewFile(files[0]);
                          setIsPreviewOpen(true);
                        } else {
                          alert('Sample file for this form is not configured yet. Please add it to the sample-forms directory later.');
                        }
                      }}
                      className="flex-1 min-w-[140px] h-9 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-text-primary flex items-center justify-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">visibility</span>
                      <span>Preview Filled Form</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        alert(
                          `MVP Download Placeholder: The filled form for "${selectedForm.name}" will be generated and downloaded (PDF / Excel) in a future update for local backup.`,
                        );
                      }}
                      className="flex-1 min-w-[160px] h-9 rounded-lg bg-primary text-background-dark hover:bg-primary/90 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-sm">download</span>
                      <span>Download Filled Form</span>
                    </button>
                  </div>
                </Card>
              )}
            </div>
          </div>

          {/* 表格预览弹窗：内嵌 PDF 预览，带明显关闭按钮与 Esc 支持 */}
          {isPreviewOpen && previewFile && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-6xl w-full h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border-dark">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-sm text-text-secondary">
                      picture_as_pdf
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h3 className="text-sm font-bold text-text-primary truncate">
                        {previewFile.label}
                      </h3>
                      <p className="text-[11px] text-text-secondary truncate">
                        {previewFile.path}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPreviewOpen(false);
                      setPreviewFile(null);
                    }}
                    className="text-text-secondary hover:text-text-primary transition-colors"
                    aria-label="Close preview"
                  >
                    <span className="material-symbols-outlined text-base">close</span>
                  </button>
                </div>

                {/* PDF 内容区域 */}
                <div className="flex-1 bg-black/40">
                  <iframe
                    src={previewFile.path}
                    title={previewFile.label}
                    className="w-full h-full border-0"
                  />
                </div>

                {/* Footer */}
                <div className="px-4 py-3 border-t border-border-dark flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      // 允许用户在系统默认 PDF 查看器中单独打开
                      if (typeof window !== 'undefined') {
                        window.open(previewFile.path, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    className="h-9 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-text-primary transition-colors flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                    <span>Open in New Tab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPreviewOpen(false);
                      setPreviewFile(null);
                    }}
                    className="h-9 px-4 rounded-lg bg-primary text-background-dark hover:bg-primary/90 text-xs font-bold transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 底部导航按钮 - 保持不变 */}
          <div className="mt-auto flex flex-col sm:flex-row-reverse items-center justify-between gap-4 pt-6 border-t border-border-dark">
<button
  type="button"
  onClick={handleConfirmAndContinue}
  disabled={!canContinue}
  className={`btn-nav-forward flex h-14 w-full sm:w-auto items-center justify-center gap-2 rounded-lg px-8 text-base font-bold leading-normal tracking-[0.015em] transition-colors ${
    canContinue
      ? 'bg-primary text-background-dark hover:bg-primary/90'
      : 'bg-white/5 text-text-secondary cursor-not-allowed opacity-50'
  }`}
              title={!canContinue ? '请先处理所有必填问题和确认所有核心字段' : ''}
>
              <span>Confirm & Continue</span>
</button>

<button
  type="button"
  onClick={handleSaveDraft}
  className="btn-nav-back flex h-14 w-full sm:w-auto items-center justify-center rounded-lg bg-transparent border border-border-dark px-8 text-base font-bold leading-normal tracking-[0.015em] text-text-primary transition-colors hover:bg-white/5 hover:text-white"
>
              <span>Save Draft & Return</span>
</button>
          </div>
        </div>
      </div>
    </div>
  );
}
