// Step 7 Orchestrator - 字段与表格映射配置（工程化版本草稿）
// ------------------------------------------------------------
// 目的：
// 1. 定义 Unified Profile 中的标准字段结构
// 2. 为每个表（Account Opening, CRS Entity, EDD, W-8, W-9, Wolfsberg）提供字段映射配置
// 3. 让 Step7 Orchestrator 页面可以基于配置动态渲染 UI，而不是写死字段

export type ConfidenceLevel = 'high' | 'medium' | 'low';

// Unified Profile 中的字段定义（元数据）
export interface UnifiedFieldDef {
  id: string; // 例如 entity.legalName
  label: string;
  sectionId: string; // 所属分组，例如 entity-basic / tax / aml
  sectionTitle: string;
  description?: string;
  required: boolean;
}

export interface UnifiedSectionDef {
  id: string;
  title: string;
  fieldIds: string[];
}

// 表单 ID 枚举
export type FormId =
  | 'account-opening'
  | 'crs-entity'
  | 'edd'
  | 'w8'
  | 'w9'
  | 'wolfsberg';

// 单个表格字段与 Unified Profile 的映射
export type FieldSourceType = 'unified' | 'derived' | 'manual-only';

export interface FormFieldMapping {
  formId: FormId;
  fieldId: string; // 表格内部字段 ID（逻辑用）
  label: string; // 表格上的问题文案（简化版）
  sourceType: FieldSourceType;
  unifiedFieldId?: string; // sourceType === 'unified' 时必填
  deriveFnId?: string; // sourceType === 'derived' 时可选，用于标识规则/AI 模型
  required: boolean;
  // 是否为监管/合规视角下的“关键字段”（未完成时算 criticalPending）
  critical: boolean;
}

// -----------------------------
// Unified Profile 字段定义示例
// -----------------------------

// 注意：这里只列出核心示例字段，后续可根据 STEP7_FIELD_MAPPING.md 全量扩展

export const unifiedFieldDefs: UnifiedFieldDef[] = [
  {
    id: 'entity.legalName',
    label: 'Legal Entity Name',
    sectionId: 'entity-basic',
    sectionTitle: 'Entity Basic Information',
    description: 'The full legal name of the company as shown on the registration certificate.',
    required: true,
  },
  {
    id: 'entity.registrationNumber',
    label: 'Registration / Business Number',
    sectionId: 'entity-basic',
    sectionTitle: 'Entity Basic Information',
    required: true,
  },
  {
    id: 'entity.jurisdiction',
    label: 'Jurisdiction of Incorporation',
    sectionId: 'entity-basic',
    sectionTitle: 'Entity Basic Information',
    required: true,
  },
  {
    id: 'entity.registeredAddress',
    label: 'Registered Address',
    sectionId: 'entity-basic',
    sectionTitle: 'Entity Basic Information',
    required: true,
  },
  {
    id: 'entity.businessAddress',
    label: 'Business Address',
    sectionId: 'entity-basic',
    sectionTitle: 'Entity Basic Information',
    required: false,
  },
  {
    id: 'business.natureOfBusiness',
    label: 'Nature of Business',
    sectionId: 'business',
    sectionTitle: 'Business & Account Purpose',
    required: true,
  },
  {
    id: 'business.detailedDescription',
    label: 'Detailed Business Description',
    sectionId: 'business',
    sectionTitle: 'Business & Account Purpose',
    required: false,
  },
  {
    id: 'account.purpose',
    label: 'Purpose of Account',
    sectionId: 'business',
    sectionTitle: 'Business & Account Purpose',
    required: true,
  },
  {
    id: 'account.expectedVolume',
    label: 'Expected Transaction Volume',
    sectionId: 'business',
    sectionTitle: 'Business & Account Purpose',
    required: false,
  },
  {
    id: 'ownership.uboList',
    label: 'Ultimate Beneficial Owners',
    sectionId: 'ownership',
    sectionTitle: 'Ownership & Control',
    required: true,
  },
  {
    id: 'tax.crsEntityType',
    label: 'CRS Entity Type',
    sectionId: 'tax',
    sectionTitle: 'Tax / CRS / FATCA',
    required: true,
  },
  {
    id: 'tax.fatcaStatus',
    label: 'FATCA Status',
    sectionId: 'tax',
    sectionTitle: 'Tax / CRS / FATCA',
    required: true,
  },
  {
    id: 'tax.residences',
    label: 'Tax Residences',
    sectionId: 'tax',
    sectionTitle: 'Tax / CRS / FATCA',
    required: true,
  },
  {
    id: 'tax.tins',
    label: 'TINs',
    sectionId: 'tax',
    sectionTitle: 'Tax / CRS / FATCA',
    required: true,
  },
  {
    id: 'aml.overallRiskRating',
    label: 'Overall Risk Rating',
    sectionId: 'aml',
    sectionTitle: 'AML / KYC / Risk',
    required: true,
  },
  {
    id: 'aml.sourceOfFunds',
    label: 'Source of Funds',
    sectionId: 'aml',
    sectionTitle: 'AML / KYC / Risk',
    required: true,
  },
  {
    id: 'aml.hasWrittenAMLPolicy',
    label: 'Written AML/CTF Policy in Place',
    sectionId: 'aml',
    sectionTitle: 'AML / KYC / Risk',
    required: true,
  },
];

// 简单的 section 定义（用于 UI 折叠区域）
export const unifiedSections: UnifiedSectionDef[] = [
  {
    id: 'entity-basic',
    title: 'Entity Basic Information',
    fieldIds: [
      'entity.legalName',
      'entity.registrationNumber',
      'entity.jurisdiction',
      'entity.registeredAddress',
      'entity.businessAddress',
    ],
  },
  {
    id: 'business',
    title: 'Business & Account Purpose',
    fieldIds: [
      'business.natureOfBusiness',
      'business.detailedDescription',
      'account.purpose',
      'account.expectedVolume',
    ],
  },
  {
    id: 'ownership',
    title: 'Ownership & Control',
    fieldIds: ['ownership.uboList'],
  },
  {
    id: 'tax',
    title: 'Tax / CRS / FATCA',
    fieldIds: ['tax.crsEntityType', 'tax.fatcaStatus', 'tax.residences', 'tax.tins'],
  },
  {
    id: 'aml',
    title: 'AML / KYC / Risk',
    fieldIds: ['aml.overallRiskRating', 'aml.sourceOfFunds', 'aml.hasWrittenAMLPolicy'],
  },
];

// -----------------------------------
// 各表格字段映射示例（可逐步补充扩展）
// -----------------------------------

export const formFieldMappings: FormFieldMapping[] = [
  // Account Opening Form
  {
    formId: 'account-opening',
    fieldId: 'legal-entity-name',
    label: 'Legal Entity Name',
    sourceType: 'unified',
    unifiedFieldId: 'entity.legalName',
    required: true,
    critical: true,
  },
  {
    formId: 'account-opening',
    fieldId: 'country-of-incorporation',
    label: 'Country / Jurisdiction of Incorporation',
    sourceType: 'unified',
    unifiedFieldId: 'entity.jurisdiction',
    required: true,
    critical: true,
  },
  {
    formId: 'account-opening',
    fieldId: 'registration-number',
    label: 'Registration / Business Number',
    sourceType: 'unified',
    unifiedFieldId: 'entity.registrationNumber',
    required: true,
    critical: true,
  },
  {
    formId: 'account-opening',
    fieldId: 'registered-address',
    label: 'Registered Address',
    sourceType: 'unified',
    unifiedFieldId: 'entity.registeredAddress',
    required: true,
    critical: true,
  },
  {
    formId: 'account-opening',
    fieldId: 'business-address',
    label: 'Business / Correspondence Address',
    sourceType: 'unified',
    unifiedFieldId: 'entity.businessAddress',
    required: false,
    critical: false,
  },
  {
    formId: 'account-opening',
    fieldId: 'nature-of-business',
    label: 'Nature of Business',
    sourceType: 'unified',
    unifiedFieldId: 'business.natureOfBusiness',
    required: true,
    critical: true,
  },
  {
    formId: 'account-opening',
    fieldId: 'purpose-of-account',
    label: 'Purpose of Account',
    sourceType: 'unified',
    unifiedFieldId: 'account.purpose',
    required: true,
    critical: true,
  },
  {
    formId: 'account-opening',
    fieldId: 'expected-volume',
    label: 'Expected Transaction Volume',
    sourceType: 'unified',
    unifiedFieldId: 'account.expectedVolume',
    required: false,
    critical: false,
  },

  // CRS Entity Self-Certification
  {
    formId: 'crs-entity',
    fieldId: 'crs-entity-name',
    label: 'Name of Entity',
    sourceType: 'unified',
    unifiedFieldId: 'entity.legalName',
    required: true,
    critical: true,
  },
  {
    formId: 'crs-entity',
    fieldId: 'crs-country-of-incorporation',
    label: 'Country of Incorporation',
    sourceType: 'unified',
    unifiedFieldId: 'entity.jurisdiction',
    required: true,
    critical: true,
  },
  {
    formId: 'crs-entity',
    fieldId: 'crs-tax-residences',
    label: 'Tax Residences',
    sourceType: 'unified',
    unifiedFieldId: 'tax.residences',
    required: true,
    critical: true,
  },
  {
    formId: 'crs-entity',
    fieldId: 'crs-tins',
    label: 'TINs per Jurisdiction',
    sourceType: 'unified',
    unifiedFieldId: 'tax.tins',
    required: true,
    critical: true,
  },
  {
    formId: 'crs-entity',
    fieldId: 'crs-entity-type',
    label: 'CRS Entity Type',
    sourceType: 'unified',
    unifiedFieldId: 'tax.crsEntityType',
    required: true,
    critical: true,
  },

  // EDD Form
  {
    formId: 'edd',
    fieldId: 'edd-client-name',
    label: 'Client Name',
    sourceType: 'unified',
    unifiedFieldId: 'entity.legalName',
    required: true,
    critical: true,
  },
  {
    formId: 'edd',
    fieldId: 'edd-risk-rating',
    label: 'Overall Risk Rating',
    sourceType: 'unified',
    unifiedFieldId: 'aml.overallRiskRating',
    required: true,
    critical: true,
  },
  {
    formId: 'edd',
    fieldId: 'edd-source-of-funds',
    label: 'Source of Funds',
    sourceType: 'unified',
    unifiedFieldId: 'aml.sourceOfFunds',
    required: true,
    critical: true,
  },

  // W-8BEN-E
  {
    formId: 'w8',
    fieldId: 'w8-name-of-organization',
    label: 'Name of Organization',
    sourceType: 'unified',
    unifiedFieldId: 'entity.legalName',
    required: true,
    critical: true,
  },
  {
    formId: 'w8',
    fieldId: 'w8-country-of-incorporation',
    label: 'Country of Incorporation/Organization',
    sourceType: 'unified',
    unifiedFieldId: 'entity.jurisdiction',
    required: true,
    critical: true,
  },
  {
    formId: 'w8',
    fieldId: 'w8-fatca-status',
    label: 'FATCA Status',
    sourceType: 'unified',
    unifiedFieldId: 'tax.fatcaStatus',
    required: true,
    critical: true,
  },

  // W-9（仅示例几个关键字段）
  {
    formId: 'w9',
    fieldId: 'w9-name',
    label: 'Name',
    sourceType: 'unified',
    unifiedFieldId: 'entity.legalName',
    required: true,
    critical: true,
  },

  // Wolfsberg Questionnaire
  {
    formId: 'wolfsberg',
    fieldId: 'wolfsberg-legal-name',
    label: 'Legal Name of Entity',
    sourceType: 'unified',
    unifiedFieldId: 'entity.legalName',
    required: true,
    critical: true,
  },
  {
    formId: 'wolfsberg',
    fieldId: 'wolfsberg-country-of-incorporation',
    label: 'Country of Incorporation',
    sourceType: 'unified',
    unifiedFieldId: 'entity.jurisdiction',
    required: true,
    critical: true,
  },
  {
    formId: 'wolfsberg',
    fieldId: 'wolfsberg-has-aml-policy',
    label: 'Written AML/CTF Policy in Place',
    sourceType: 'unified',
    unifiedFieldId: 'aml.hasWrittenAMLPolicy',
    required: true,
    critical: true,
  },
];

// 计算辅助方法示例：给 Step 7 页面使用

export function getFormMappings(formId: FormId): FormFieldMapping[] {
  return formFieldMappings.filter((m) => m.formId === formId);
}

export function getUnifiedFieldDef(id: string): UnifiedFieldDef | undefined {
  return unifiedFieldDefs.find((f) => f.id === id);
}


