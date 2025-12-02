export type RiskLevel = 'Low' | 'Medium' | 'High';
export type Status =
  | 'KYC Pending'
  | 'In Review'
  | 'Approved'
  | 'Rejected'
  | 'Data Collection';

export type KYCStatus = 'Completed' | 'Pending' | 'In Review' | 'Rejected';

export interface CorporateApplicant {
  id: string;
  companyName: string;
  companyId: string;
  riskLevel: RiskLevel;
  riskScore: number;
  status: Status;
  assignedTo: string;
  submissionDate: string;
}

// 股东信息
export interface Shareholder {
  id: string;
  name: string;
  dateOfBirth: string;
  passportNumber: string;
  nationality: string;
  percentage: number;
  type: 'Individual' | 'Corporate';
  kycStatus: KYCStatus;
}

// 董事信息
export interface Director {
  id: string;
  name: string;
  dateOfBirth: string;
  passportNumber: string;
  nationality: string;
  title: string;
  kycStatus: KYCStatus;
}

// 文档信息
export interface Document {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  status: 'verified' | 'pending' | 'flagged';
  size?: string;
}

// 股权架构节点
export interface OwnershipNode {
  id: string;
  name: string;
  type: 'Company' | 'Individual';
  percentage: number;
  children?: OwnershipNode[];
}

// 公司详细信息
export interface CorporateApplicantDetails extends CorporateApplicant {
  // 注册信息
  registrationNumber: string;
  jurisdiction: string;
  incorporationDate: string;
  businessType: string;
  
  // 联系信息
  registeredAddress: string;
  businessAddress?: string;
  email: string;
  phone: string;
  website?: string;
  
  // 业务信息
  industry: string;
  numberOfEmployees: string;
  annualRevenue?: string;
  taxId?: string;
  
  // 主要联系人
  primaryContact: {
    name: string;
    title: string;
    email: string;
    phone: string;
  };
  
  // 股东信息
  shareholders: Shareholder[];
  
  // 董事信息
  directors: Director[];
  
  // 股权架构
  ownershipStructure: OwnershipNode;
  
  // 文档列表
  documents: Document[];
  
  // AI 推荐
  aiRecommendation?: {
    action: 'approve' | 'review' | 'reject';
    confidence: number;
    reasoning: string[];
  };
  
  // 审核意见
  reviewComments?: {
    reviewer: string;
    reviewDate: string;
    comments: string;
    decision: 'Approved' | 'Rejected';
  };
  
  // 数据库检查结果
  databaseChecks?: {
    sanctionsCheck: {
      status: 'Clear' | 'Match Found';
      details?: string;
    };
    adverseMediaCheck: {
      status: 'Clear' | 'Match Found';
      details?: string;
    };
    pepCheck: {
      status: 'Clear' | 'PEP Identified';
      details?: string;
    };
    lastChecked: string;
  };
  
  // 材料审核结果
  materialReview?: {
    documentsVerified: number;
    documentsTotal: number;
    completeness: 'Complete' | 'Incomplete';
    issues?: string[];
  };
  
  // AI 综合总结
  aiSummary?: {
    generatedAt: string;
    summary: string;
    keyFindings: string[];
    recommendation: string;
  };
}

