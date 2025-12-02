import { Document, DocumentCategory, AIClassificationStatus } from '@/lib/types/document';

/**
 * AI文档分类器 (Mock实现)
 * 基于文件名、内容类型、上传来源等信息自动分类文档
 */
export interface ClassificationResult {
  category: DocumentCategory;
  confidence: number; // 0-1
  reasoning: string[];
  status: AIClassificationStatus;
}

/**
 * 分类关键词映射
 */
const categoryKeywords: Record<DocumentCategory, string[]> = {
  'application-documents': [
    'certificate of incorporation',
    'company registration',
    'business license',
    'articles of association',
    'memorandum',
    'shareholder',
    'director',
    'passport',
    'id card',
    'proof of address',
    'bank statement',
    'company profile',
  ],
  'signed-contracts': [
    'contract',
    'agreement',
    'msa',
    'master service agreement',
    'nda',
    'non-disclosure',
    'signed',
    'executed',
  ],
  'signed-questionnaires': [
    'questionnaire',
    'form',
    'crs',
    'w8',
    'w9',
    'edd',
    'kyc',
    'wolfsberg',
    'self-certification',
    'signed',
  ],
  'compliance-reports': [
    'compliance report',
    'audit report',
    'risk assessment',
    'due diligence',
    'aml report',
    'quarterly report',
    'annual report',
    'regulatory',
  ],
  'internal-policies': [
    'policy',
    'procedure',
    'guideline',
    'internal',
    'security policy',
    'compliance policy',
    'risk policy',
  ],
  'auditor-files': [
    'audit',
    'auditor',
    'audit trail',
    'audit record',
    'inspection',
    'review',
  ],
  'internal-licenses': [
    'license',
    'licence',
    'permit',
    'authorization',
    'certification',
    'accreditation',
  ],
};

/**
 * 文件扩展名到文档类型的映射
 */
const extensionToType: Record<string, DocumentCategory> = {
  pdf: 'application-documents',
  doc: 'application-documents',
  docx: 'application-documents',
  jpg: 'application-documents',
  jpeg: 'application-documents',
  png: 'application-documents',
};

/**
 * AI文档分类器主函数
 */
export function classifyDocument(
  fileName: string,
  fileType: string,
  fileSize: number,
  uploadedBy?: string,
  applicantId?: string
): ClassificationResult {
  const fileNameLower = fileName.toLowerCase();
  const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';
  
  // 计算每个分类的匹配分数
  const categoryScores: Record<DocumentCategory, { score: number; matches: string[] }> = {
    'application-documents': { score: 0, matches: [] },
    'signed-contracts': { score: 0, matches: [] },
    'signed-questionnaires': { score: 0, matches: [] },
    'compliance-reports': { score: 0, matches: [] },
    'internal-policies': { score: 0, matches: [] },
    'auditor-files': { score: 0, matches: [] },
    'internal-licenses': { score: 0, matches: [] },
  };

  // 检查关键词匹配
  Object.entries(categoryKeywords).forEach(([category, keywords]) => {
    keywords.forEach((keyword) => {
      if (fileNameLower.includes(keyword)) {
        categoryScores[category as DocumentCategory].score += 1;
        categoryScores[category as DocumentCategory].matches.push(keyword);
      }
    });
  });

  // 基于上传来源的启发式规则
  if (applicantId) {
    categoryScores['application-documents'].score += 2;
    categoryScores['application-documents'].matches.push('uploaded by applicant');
  }

  // 基于文件名的特殊规则
  if (fileNameLower.includes('signed') || fileNameLower.includes('executed')) {
    if (fileNameLower.includes('contract') || fileNameLower.includes('agreement')) {
      categoryScores['signed-contracts'].score += 3;
      categoryScores['signed-contracts'].matches.push('signed contract detected');
    } else if (fileNameLower.includes('questionnaire') || fileNameLower.includes('form')) {
      categoryScores['signed-questionnaires'].score += 3;
      categoryScores['signed-questionnaires'].matches.push('signed questionnaire detected');
    }
  }

  // 基于文件扩展名的规则
  if (fileExtension && extensionToType[fileExtension]) {
    categoryScores[extensionToType[fileExtension]].score += 1;
    categoryScores[extensionToType[fileExtension]].matches.push(`file extension: .${fileExtension}`);
  }

  // 找到得分最高的分类
  let maxScore = 0;
  let bestCategory: DocumentCategory = 'application-documents';
  let bestMatches: string[] = [];

  Object.entries(categoryScores).forEach(([category, data]) => {
    if (data.score > maxScore) {
      maxScore = data.score;
      bestCategory = category as DocumentCategory;
      bestMatches = data.matches;
    }
  });

  // 计算置信度 (基于匹配分数和匹配数量)
  const totalPossibleMatches = Object.values(categoryKeywords).flat().length;
  const confidence = Math.min(0.95, Math.max(0.5, maxScore / 5 + bestMatches.length / 10));

  // 生成分类理由
  const reasoning: string[] = [];
  if (bestMatches.length > 0) {
    reasoning.push(`Matched ${bestMatches.length} keyword(s): ${bestMatches.slice(0, 3).join(', ')}`);
  }
  if (applicantId) {
    reasoning.push('Uploaded by applicant - likely application document');
  }
  if (fileExtension) {
    reasoning.push(`File type: ${fileExtension.toUpperCase()}`);
  }
  if (confidence < 0.7) {
    reasoning.push('Low confidence - manual review recommended');
  }

  // 确定分类状态
  let status: AIClassificationStatus = 'auto-classified';
  if (confidence < 0.6) {
    status = 'pending';
  } else if (confidence < 0.8) {
    status = 'auto-classified';
  }

  return {
    category: bestCategory,
    confidence,
    reasoning,
    status,
  };
}

/**
 * 批量分类文档
 */
export function classifyDocuments(
  files: Array<{
    name: string;
    type: string;
    size: number;
    uploadedBy?: string;
    applicantId?: string;
  }>
): Array<{ file: typeof files[0]; classification: ClassificationResult }> {
  return files.map((file) => ({
    file,
    classification: classifyDocument(
      file.name,
      file.type,
      file.size,
      file.uploadedBy,
      file.applicantId
    ),
  }));
}

