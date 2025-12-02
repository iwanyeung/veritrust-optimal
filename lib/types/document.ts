// 文档分类枚举
export type DocumentCategory =
  | 'application-documents' // 申请者上传的公司基本资料
  | 'signed-contracts' // 签署的合同
  | 'signed-questionnaires' // 签署的问卷表格
  | 'compliance-reports' // 合规报告
  | 'internal-policies' // 内部policies
  | 'auditor-files' // 为auditor准备的文件
  | 'internal-licenses'; // 内部牌照文件

// 文档状态枚举
export type DocumentStatus = 'draft' | 'in-review' | 'approved' | 'archived';

// 文档类型枚举
export type DocumentType = 'contract' | 'report' | 'policy' | 'certificate' | 'questionnaire' | 'license' | 'other';

// AI分类状态
export type AIClassificationStatus = 'auto-classified' | 'manual-reviewed' | 'pending';

// 文档接口
export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  category: DocumentCategory;
  status: DocumentStatus;
  size: number; // bytes
  uploadedAt: string;
  modifiedAt: string;
  uploadedBy: string;
  owner: string;
  version: number;
  tags: string[];
  project?: string;
  applicantId?: string;
  applicantName?: string;
  
  // AI分类相关
  aiClassification?: {
    status: AIClassificationStatus;
    category: DocumentCategory;
    confidence: number; // 0-1
    reasoning: string[];
    classifiedAt: string;
  };
  
  // 文件元数据
  fileType: string; // MIME type
  fileExtension: string;
  previewUrl?: string;
  
  // 版本历史
  versionHistory?: DocumentVersion[];
}

// 文档版本
export interface DocumentVersion {
  version: number;
  modifiedAt: string;
  modifiedBy: string;
  changes?: string;
}

// 文档过滤器
export interface DocumentFilters {
  searchQuery: string;
  category?: DocumentCategory;
  type?: DocumentType;
  status?: DocumentStatus;
  project?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

// 文档统计
export interface DocumentStats {
  total: number;
  byCategory: Record<DocumentCategory, number>;
  byStatus: Record<DocumentStatus, number>;
  byType: Record<DocumentType, number>;
}

