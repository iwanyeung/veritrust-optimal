'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Document, DocumentCategory, DocumentFilters, DocumentStatus, DocumentType } from '@/lib/types/document';
import { DocumentCard } from '@/components/compliance/DocumentCard';
import { DocumentGrid } from '@/components/compliance/DocumentGrid';
import { DocumentFilters as FiltersComponent } from '@/components/compliance/DocumentFilters';
import { DocumentTabs } from '@/components/compliance/DocumentTabs';
import { DocumentPreviewPanel } from '@/components/compliance/DocumentPreviewPanel';
import { DragDropUpload } from '@/components/compliance/DragDropUpload';
import { Card } from '@/components/shared/Card';
import { classifyDocument, ClassificationResult } from '@/lib/ai/documentClassifier';

// Mock数据 - 每个类别6个文件，总共42个文件
const mockDocuments: Document[] = [
  // ========== Application Documents (申请者上传的公司基本资料) - 6个文件 ==========
  {
    id: 'app-doc-1',
    name: 'Certificate of Incorporation.pdf',
    type: 'certificate',
    category: 'application-documents',
    status: 'approved',
    size: 2.1 * 1024 * 1024,
    uploadedAt: '2024-11-01T12:00:00Z',
    modifiedAt: '2024-11-01T12:00:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['certificate', 'incorporation', 'application'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82345',
    applicantName: 'TechCorp Inc.',
    aiClassification: {
      status: 'auto-classified',
      category: 'application-documents',
      confidence: 0.88,
      reasoning: ['Matched 2 keyword(s): certificate of incorporation, company registration', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-01T12:01:00Z',
    },
  },
  {
    id: 'app-doc-2',
    name: 'Company Registration Certificate.pdf',
    type: 'certificate',
    category: 'application-documents',
    status: 'approved',
    size: 1.8 * 1024 * 1024,
    uploadedAt: '2024-11-02T09:15:00Z',
    modifiedAt: '2024-11-02T09:15:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['registration', 'certificate', 'company'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82346',
    applicantName: 'Global Finance Ltd.',
    aiClassification: {
      status: 'auto-classified',
      category: 'application-documents',
      confidence: 0.92,
      reasoning: ['Matched 2 keyword(s): company registration, business license', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-02T09:16:00Z',
    },
  },
  {
    id: 'app-doc-3',
    name: 'Articles of Association.pdf',
    type: 'other',
    category: 'application-documents',
    status: 'in-review',
    size: 3.5 * 1024 * 1024,
    uploadedAt: '2024-11-03T14:20:00Z',
    modifiedAt: '2024-11-03T14:20:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['articles', 'association', 'legal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82347',
    applicantName: 'Innovation Hub Co.',
    aiClassification: {
      status: 'auto-classified',
      category: 'application-documents',
      confidence: 0.85,
      reasoning: ['Matched 1 keyword(s): articles of association', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-03T14:21:00Z',
    },
  },
  {
    id: 'app-doc-4',
    name: 'Memorandum of Association.pdf',
    type: 'other',
    category: 'application-documents',
    status: 'approved',
    size: 2.7 * 1024 * 1024,
    uploadedAt: '2024-11-04T10:30:00Z',
    modifiedAt: '2024-11-04T10:30:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['memorandum', 'association', 'legal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82348',
    applicantName: 'Digital Solutions Inc.',
    aiClassification: {
      status: 'auto-classified',
      category: 'application-documents',
      confidence: 0.87,
      reasoning: ['Matched 1 keyword(s): memorandum', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-04T10:31:00Z',
    },
  },
  {
    id: 'app-doc-5',
    name: 'Business License - Singapore.pdf',
    type: 'license',
    category: 'application-documents',
    status: 'approved',
    size: 1.2 * 1024 * 1024,
    uploadedAt: '2024-11-05T11:45:00Z',
    modifiedAt: '2024-11-05T11:45:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['business license', 'singapore', 'permit'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82349',
    applicantName: 'Asia Pacific Trading',
    aiClassification: {
      status: 'auto-classified',
      category: 'application-documents',
      confidence: 0.90,
      reasoning: ['Matched 2 keyword(s): business license, company registration', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-05T11:46:00Z',
    },
  },
  {
    id: 'app-doc-6',
    name: 'Shareholder Register.pdf',
    type: 'other',
    category: 'application-documents',
    status: 'in-review',
    size: 1.9 * 1024 * 1024,
    uploadedAt: '2024-11-06T13:00:00Z',
    modifiedAt: '2024-11-06T13:00:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['shareholder', 'register', 'ownership'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82350',
    applicantName: 'Equity Partners LLC',
    aiClassification: {
      status: 'auto-classified',
      category: 'application-documents',
      confidence: 0.82,
      reasoning: ['Matched 1 keyword(s): shareholder', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-06T13:01:00Z',
    },
  },

  // ========== Signed Contracts (签署的合同) - 6个文件 ==========
  {
    id: 'contract-1',
    name: 'Vendor Contract - Alpha Inc..pdf',
    type: 'contract',
    category: 'signed-contracts',
    status: 'approved',
    size: 1.8 * 1024 * 1024,
    uploadedAt: '2024-10-15T09:00:00Z',
    modifiedAt: '2024-10-20T16:00:00Z',
    uploadedBy: 'John Smith',
    owner: 'John Smith',
    version: 1,
    tags: ['contract', 'vendor', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-contracts',
      confidence: 0.95,
      reasoning: ['Matched 2 keyword(s): contract, signed', 'File type: PDF'],
      classifiedAt: '2024-10-15T09:01:00Z',
    },
  },
  {
    id: 'contract-2',
    name: 'Master Service Agreement - Beta Corp.pdf',
    type: 'contract',
    category: 'signed-contracts',
    status: 'approved',
    size: 2.3 * 1024 * 1024,
    uploadedAt: '2024-10-18T10:30:00Z',
    modifiedAt: '2024-10-25T14:20:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 2,
    tags: ['msa', 'agreement', 'signed', 'service'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-contracts',
      confidence: 0.96,
      reasoning: ['Matched 3 keyword(s): master service agreement, agreement, signed', 'File type: PDF'],
      classifiedAt: '2024-10-18T10:31:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-25T14:20:00Z', modifiedBy: 'Sarah Johnson', changes: 'Updated terms and conditions' },
      { version: 1, modifiedAt: '2024-10-18T10:30:00Z', modifiedBy: 'Sarah Johnson', changes: 'Initial version' },
    ],
  },
  {
    id: 'contract-3',
    name: 'NDA - Confidential Agreement.pdf',
    type: 'contract',
    category: 'signed-contracts',
    status: 'approved',
    size: 0.9 * 1024 * 1024,
    uploadedAt: '2024-10-20T11:15:00Z',
    modifiedAt: '2024-10-20T11:15:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 1,
    tags: ['nda', 'non-disclosure', 'confidential', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-contracts',
      confidence: 0.94,
      reasoning: ['Matched 2 keyword(s): nda, non-disclosure, agreement', 'File type: PDF'],
      classifiedAt: '2024-10-20T11:16:00Z',
    },
  },
  {
    id: 'contract-4',
    name: 'Partnership Agreement - Executed.pdf',
    type: 'contract',
    category: 'signed-contracts',
    status: 'in-review',
    size: 2.6 * 1024 * 1024,
    uploadedAt: '2024-10-22T13:45:00Z',
    modifiedAt: '2024-10-22T13:45:00Z',
    uploadedBy: 'Alex Hartman',
    owner: 'Alex Hartman',
    version: 1,
    tags: ['partnership', 'agreement', 'executed', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-contracts',
      confidence: 0.93,
      reasoning: ['Matched 2 keyword(s): agreement, executed', 'File type: PDF'],
      classifiedAt: '2024-10-22T13:46:00Z',
    },
  },
  {
    id: 'contract-5',
    name: 'Software License Agreement - Signed.pdf',
    type: 'contract',
    category: 'signed-contracts',
    status: 'approved',
    size: 1.5 * 1024 * 1024,
    uploadedAt: '2024-10-25T09:30:00Z',
    modifiedAt: '2024-10-25T09:30:00Z',
    uploadedBy: 'Emma Wilson',
    owner: 'Emma Wilson',
    version: 1,
    tags: ['software', 'license', 'agreement', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-contracts',
      confidence: 0.91,
      reasoning: ['Matched 2 keyword(s): agreement, signed', 'File type: PDF'],
      classifiedAt: '2024-10-25T09:31:00Z',
    },
  },
  {
    id: 'contract-6',
    name: 'Consulting Services Contract - Final.pdf',
    type: 'contract',
    category: 'signed-contracts',
    status: 'approved',
    size: 2.0 * 1024 * 1024,
    uploadedAt: '2024-10-28T15:20:00Z',
    modifiedAt: '2024-10-28T15:20:00Z',
    uploadedBy: 'David Lee',
    owner: 'David Lee',
    version: 1,
    tags: ['consulting', 'services', 'contract', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-contracts',
      confidence: 0.92,
      reasoning: ['Matched 2 keyword(s): contract, signed', 'File type: PDF'],
      classifiedAt: '2024-10-28T15:21:00Z',
    },
  },

  // ========== Signed Questionnaires (签署的问卷表格) - 6个文件 ==========
  {
    id: 'questionnaire-1',
    name: 'W8 Form - Signed.pdf',
    type: 'questionnaire',
    category: 'signed-questionnaires',
    status: 'approved',
    size: 0.8 * 1024 * 1024,
    uploadedAt: '2024-11-05T15:00:00Z',
    modifiedAt: '2024-11-05T15:00:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['w8', 'form', 'signed', 'tax'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82345',
    applicantName: 'TechCorp Inc.',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-questionnaires',
      confidence: 0.93,
      reasoning: ['Matched 3 keyword(s): w8, form, signed', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-05T15:01:00Z',
    },
  },
  {
    id: 'questionnaire-2',
    name: 'W9 Form - Executed.pdf',
    type: 'questionnaire',
    category: 'signed-questionnaires',
    status: 'approved',
    size: 0.7 * 1024 * 1024,
    uploadedAt: '2024-11-06T10:15:00Z',
    modifiedAt: '2024-11-06T10:15:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['w9', 'form', 'executed', 'tax'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82346',
    applicantName: 'Global Finance Ltd.',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-questionnaires',
      confidence: 0.94,
      reasoning: ['Matched 2 keyword(s): w9, form', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-06T10:16:00Z',
    },
  },
  {
    id: 'questionnaire-3',
    name: 'CRS Self-Certification Form - Signed.pdf',
    type: 'questionnaire',
    category: 'signed-questionnaires',
    status: 'approved',
    size: 1.1 * 1024 * 1024,
    uploadedAt: '2024-11-07T14:30:00Z',
    modifiedAt: '2024-11-07T14:30:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['crs', 'self-certification', 'form', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82347',
    applicantName: 'Innovation Hub Co.',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-questionnaires',
      confidence: 0.95,
      reasoning: ['Matched 3 keyword(s): crs, self-certification, form', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-07T14:31:00Z',
    },
  },
  {
    id: 'questionnaire-4',
    name: 'EDD Form - Completed.pdf',
    type: 'questionnaire',
    category: 'signed-questionnaires',
    status: 'in-review',
    size: 1.3 * 1024 * 1024,
    uploadedAt: '2024-11-08T11:20:00Z',
    modifiedAt: '2024-11-08T11:20:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['edd', 'form', 'completed', 'kyc'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82348',
    applicantName: 'Digital Solutions Inc.',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-questionnaires',
      confidence: 0.89,
      reasoning: ['Matched 2 keyword(s): edd, form', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-08T11:21:00Z',
    },
  },
  {
    id: 'questionnaire-5',
    name: 'Wolfsberg Questionnaire - Signed.pdf',
    type: 'questionnaire',
    category: 'signed-questionnaires',
    status: 'approved',
    size: 1.6 * 1024 * 1024,
    uploadedAt: '2024-11-09T09:45:00Z',
    modifiedAt: '2024-11-09T09:45:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['wolfsberg', 'questionnaire', 'signed', 'aml'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82349',
    applicantName: 'Asia Pacific Trading',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-questionnaires',
      confidence: 0.96,
      reasoning: ['Matched 2 keyword(s): wolfsberg, questionnaire', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-09T09:46:00Z',
    },
  },
  {
    id: 'questionnaire-6',
    name: 'KYC Questionnaire - Final.pdf',
    type: 'questionnaire',
    category: 'signed-questionnaires',
    status: 'approved',
    size: 1.4 * 1024 * 1024,
    uploadedAt: '2024-11-10T13:10:00Z',
    modifiedAt: '2024-11-10T13:10:00Z',
    uploadedBy: 'Applicant',
    owner: 'Applicant',
    version: 1,
    tags: ['kyc', 'questionnaire', 'final', 'signed'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    applicantId: 'APP-82350',
    applicantName: 'Equity Partners LLC',
    aiClassification: {
      status: 'auto-classified',
      category: 'signed-questionnaires',
      confidence: 0.91,
      reasoning: ['Matched 2 keyword(s): kyc, questionnaire', 'Uploaded by applicant - likely application document', 'File type: PDF'],
      classifiedAt: '2024-11-10T13:11:00Z',
    },
  },

  // ========== Compliance Reports (合规报告) - 6个文件 ==========
  {
    id: 'report-1',
    name: 'Q3 Compliance Report.docx',
    type: 'report',
    category: 'compliance-reports',
    status: 'in-review',
    size: 2.4 * 1024 * 1024,
    uploadedAt: '2024-10-22T10:00:00Z',
    modifiedAt: '2024-10-24T14:30:00Z',
    uploadedBy: 'Alex Hartman',
    owner: 'Alex Hartman',
    version: 2,
    tags: ['compliance', 'q3', 'report'],
    fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    fileExtension: 'docx',
    aiClassification: {
      status: 'auto-classified',
      category: 'compliance-reports',
      confidence: 0.92,
      reasoning: ['Matched 3 keyword(s): compliance report, quarterly report, regulatory', 'File type: DOCX'],
      classifiedAt: '2024-10-22T10:01:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-24T14:30:00Z', modifiedBy: 'Alex Hartman', changes: 'Updated Q3 data' },
      { version: 1, modifiedAt: '2024-10-22T10:00:00Z', modifiedBy: 'Alex Hartman', changes: 'Initial version' },
    ],
  },
  {
    id: 'report-2',
    name: 'Financial Projections 2024.xlsx',
    type: 'report',
    category: 'compliance-reports',
    status: 'draft',
    size: 3.2 * 1024 * 1024,
    uploadedAt: '2024-10-10T11:00:00Z',
    modifiedAt: '2024-10-10T11:00:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 1,
    tags: ['financial', 'projections', '2024'],
    fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    fileExtension: 'xlsx',
    aiClassification: {
      status: 'auto-classified',
      category: 'compliance-reports',
      confidence: 0.75,
      reasoning: ['Matched 1 keyword(s): financial', 'File type: XLSX'],
      classifiedAt: '2024-10-10T11:01:00Z',
    },
  },
  {
    id: 'report-3',
    name: 'AML Risk Assessment Report.pdf',
    type: 'report',
    category: 'compliance-reports',
    status: 'approved',
    size: 2.8 * 1024 * 1024,
    uploadedAt: '2024-10-12T09:30:00Z',
    modifiedAt: '2024-10-15T16:45:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 2,
    tags: ['aml', 'risk assessment', 'compliance'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'compliance-reports',
      confidence: 0.88,
      reasoning: ['Matched 2 keyword(s): risk assessment, aml report', 'File type: PDF'],
      classifiedAt: '2024-10-12T09:31:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-15T16:45:00Z', modifiedBy: 'Michael Chen', changes: 'Updated risk metrics' },
      { version: 1, modifiedAt: '2024-10-12T09:30:00Z', modifiedBy: 'Michael Chen', changes: 'Initial version' },
    ],
  },
  {
    id: 'report-4',
    name: 'Due Diligence Report - Q4.pdf',
    type: 'report',
    category: 'compliance-reports',
    status: 'approved',
    size: 3.5 * 1024 * 1024,
    uploadedAt: '2024-10-18T14:20:00Z',
    modifiedAt: '2024-10-20T10:15:00Z',
    uploadedBy: 'Emma Wilson',
    owner: 'Emma Wilson',
    version: 2,
    tags: ['due diligence', 'q4', 'report'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'compliance-reports',
      confidence: 0.90,
      reasoning: ['Matched 2 keyword(s): due diligence, report', 'File type: PDF'],
      classifiedAt: '2024-10-18T14:21:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-20T10:15:00Z', modifiedBy: 'Emma Wilson', changes: 'Added additional findings' },
      { version: 1, modifiedAt: '2024-10-18T14:20:00Z', modifiedBy: 'Emma Wilson', changes: 'Initial version' },
    ],
  },
  {
    id: 'report-5',
    name: 'Annual Regulatory Compliance Report 2024.pdf',
    type: 'report',
    category: 'compliance-reports',
    status: 'approved',
    size: 4.1 * 1024 * 1024,
    uploadedAt: '2024-10-25T08:00:00Z',
    modifiedAt: '2024-10-28T17:30:00Z',
    uploadedBy: 'David Lee',
    owner: 'David Lee',
    version: 3,
    tags: ['annual', 'regulatory', 'compliance', '2024'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'compliance-reports',
      confidence: 0.94,
      reasoning: ['Matched 3 keyword(s): compliance report, annual report, regulatory', 'File type: PDF'],
      classifiedAt: '2024-10-25T08:01:00Z',
    },
    versionHistory: [
      { version: 3, modifiedAt: '2024-10-28T17:30:00Z', modifiedBy: 'David Lee', changes: 'Final review and approval' },
      { version: 2, modifiedAt: '2024-10-27T11:20:00Z', modifiedBy: 'David Lee', changes: 'Updated regulatory requirements' },
      { version: 1, modifiedAt: '2024-10-25T08:00:00Z', modifiedBy: 'David Lee', changes: 'Initial version' },
    ],
  },
  {
    id: 'report-6',
    name: 'Quarterly Audit Report Q3 2024.pdf',
    type: 'report',
    category: 'compliance-reports',
    status: 'in-review',
    size: 2.9 * 1024 * 1024,
    uploadedAt: '2024-10-30T10:45:00Z',
    modifiedAt: '2024-11-01T14:20:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 2,
    tags: ['quarterly', 'audit', 'q3', '2024'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'compliance-reports',
      confidence: 0.87,
      reasoning: ['Matched 2 keyword(s): audit report, quarterly report', 'File type: PDF'],
      classifiedAt: '2024-10-30T10:46:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-11-01T14:20:00Z', modifiedBy: 'Sarah Johnson', changes: 'Added audit findings' },
      { version: 1, modifiedAt: '2024-10-30T10:45:00Z', modifiedBy: 'Sarah Johnson', changes: 'Initial version' },
    ],
  },

  // ========== Internal Policies (内部policies) - 6个文件 ==========
  {
    id: 'policy-1',
    name: 'Internal Security Policy v3.1.pdf',
    type: 'policy',
    category: 'internal-policies',
    status: 'approved',
    size: 1.5 * 1024 * 1024,
    uploadedAt: '2024-09-15T08:00:00Z',
    modifiedAt: '2024-09-20T10:00:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 3,
    tags: ['security', 'policy', 'internal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'manual-reviewed',
      category: 'internal-policies',
      confidence: 0.98,
      reasoning: ['Matched 2 keyword(s): policy, internal', 'File type: PDF', 'Manually reviewed and confirmed'],
      classifiedAt: '2024-09-15T08:01:00Z',
    },
    versionHistory: [
      { version: 3, modifiedAt: '2024-09-20T10:00:00Z', modifiedBy: 'Michael Chen', changes: 'Updated security protocols' },
      { version: 2, modifiedAt: '2024-09-18T14:00:00Z', modifiedBy: 'Michael Chen', changes: 'Minor revisions' },
      { version: 1, modifiedAt: '2024-09-15T08:00:00Z', modifiedBy: 'Michael Chen', changes: 'Initial version' },
    ],
  },
  {
    id: 'policy-2',
    name: 'Data Privacy Policy v2.0.pdf',
    type: 'policy',
    category: 'internal-policies',
    status: 'approved',
    size: 1.8 * 1024 * 1024,
    uploadedAt: '2024-09-22T11:30:00Z',
    modifiedAt: '2024-09-25T15:20:00Z',
    uploadedBy: 'Emma Wilson',
    owner: 'Emma Wilson',
    version: 2,
    tags: ['data privacy', 'policy', 'gdpr', 'internal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-policies',
      confidence: 0.96,
      reasoning: ['Matched 2 keyword(s): policy, internal', 'File type: PDF'],
      classifiedAt: '2024-09-22T11:31:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-09-25T15:20:00Z', modifiedBy: 'Emma Wilson', changes: 'Updated GDPR compliance' },
      { version: 1, modifiedAt: '2024-09-22T11:30:00Z', modifiedBy: 'Emma Wilson', changes: 'Initial version' },
    ],
  },
  {
    id: 'policy-3',
    name: 'Code of Conduct Policy.pdf',
    type: 'policy',
    category: 'internal-policies',
    status: 'approved',
    size: 1.2 * 1024 * 1024,
    uploadedAt: '2024-09-28T09:15:00Z',
    modifiedAt: '2024-09-28T09:15:00Z',
    uploadedBy: 'David Lee',
    owner: 'David Lee',
    version: 1,
    tags: ['code of conduct', 'policy', 'internal', 'ethics'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-policies',
      confidence: 0.93,
      reasoning: ['Matched 2 keyword(s): policy, internal', 'File type: PDF'],
      classifiedAt: '2024-09-28T09:16:00Z',
    },
  },
  {
    id: 'policy-4',
    name: 'Risk Management Policy v1.5.pdf',
    type: 'policy',
    category: 'internal-policies',
    status: 'in-review',
    size: 2.1 * 1024 * 1024,
    uploadedAt: '2024-10-05T13:45:00Z',
    modifiedAt: '2024-10-08T10:30:00Z',
    uploadedBy: 'Alex Hartman',
    owner: 'Alex Hartman',
    version: 2,
    tags: ['risk management', 'policy', 'internal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-policies',
      confidence: 0.91,
      reasoning: ['Matched 2 keyword(s): policy, internal', 'File type: PDF'],
      classifiedAt: '2024-10-05T13:46:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-08T10:30:00Z', modifiedBy: 'Alex Hartman', changes: 'Updated risk framework' },
      { version: 1, modifiedAt: '2024-10-05T13:45:00Z', modifiedBy: 'Alex Hartman', changes: 'Initial version' },
    ],
  },
  {
    id: 'policy-5',
    name: 'Compliance Policy Framework.pdf',
    type: 'policy',
    category: 'internal-policies',
    status: 'approved',
    size: 2.5 * 1024 * 1024,
    uploadedAt: '2024-10-12T14:20:00Z',
    modifiedAt: '2024-10-12T14:20:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 1,
    tags: ['compliance', 'policy', 'framework', 'internal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-policies',
      confidence: 0.95,
      reasoning: ['Matched 2 keyword(s): policy, internal', 'File type: PDF'],
      classifiedAt: '2024-10-12T14:21:00Z',
    },
  },
  {
    id: 'policy-6',
    name: 'Information Security Procedure v2.3.pdf',
    type: 'policy',
    category: 'internal-policies',
    status: 'approved',
    size: 1.7 * 1024 * 1024,
    uploadedAt: '2024-10-18T10:00:00Z',
    modifiedAt: '2024-10-22T16:45:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 3,
    tags: ['information security', 'procedure', 'policy', 'internal'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-policies',
      confidence: 0.94,
      reasoning: ['Matched 2 keyword(s): security policy, internal', 'File type: PDF'],
      classifiedAt: '2024-10-18T10:01:00Z',
    },
    versionHistory: [
      { version: 3, modifiedAt: '2024-10-22T16:45:00Z', modifiedBy: 'Michael Chen', changes: 'Updated security procedures' },
      { version: 2, modifiedAt: '2024-10-20T11:30:00Z', modifiedBy: 'Michael Chen', changes: 'Minor updates' },
      { version: 1, modifiedAt: '2024-10-18T10:00:00Z', modifiedBy: 'Michael Chen', changes: 'Initial version' },
    ],
  },

  // ========== Auditor Files (为auditor准备的文件) - 6个文件 ==========
  {
    id: 'auditor-1',
    name: 'Audit Trail Records Q3 2024.pdf',
    type: 'report',
    category: 'auditor-files',
    status: 'approved',
    size: 3.8 * 1024 * 1024,
    uploadedAt: '2024-10-15T09:00:00Z',
    modifiedAt: '2024-10-18T14:30:00Z',
    uploadedBy: 'Alex Hartman',
    owner: 'Alex Hartman',
    version: 2,
    tags: ['audit trail', 'records', 'q3', 'auditor'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'auditor-files',
      confidence: 0.89,
      reasoning: ['Matched 2 keyword(s): audit trail, audit record', 'File type: PDF'],
      classifiedAt: '2024-10-15T09:01:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-18T14:30:00Z', modifiedBy: 'Alex Hartman', changes: 'Added additional records' },
      { version: 1, modifiedAt: '2024-10-15T09:00:00Z', modifiedBy: 'Alex Hartman', changes: 'Initial version' },
    ],
  },
  {
    id: 'auditor-2',
    name: 'Financial Audit Documentation 2024.pdf',
    type: 'report',
    category: 'auditor-files',
    status: 'approved',
    size: 4.5 * 1024 * 1024,
    uploadedAt: '2024-10-20T11:15:00Z',
    modifiedAt: '2024-10-25T10:20:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 2,
    tags: ['financial', 'audit', 'documentation', '2024'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'auditor-files',
      confidence: 0.92,
      reasoning: ['Matched 2 keyword(s): audit, inspection', 'File type: PDF'],
      classifiedAt: '2024-10-20T11:16:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-25T10:20:00Z', modifiedBy: 'Sarah Johnson', changes: 'Completed documentation' },
      { version: 1, modifiedAt: '2024-10-20T11:15:00Z', modifiedBy: 'Sarah Johnson', changes: 'Initial version' },
    ],
  },
  {
    id: 'auditor-3',
    name: 'Internal Audit Report - Q3 Review.pdf',
    type: 'report',
    category: 'auditor-files',
    status: 'in-review',
    size: 2.7 * 1024 * 1024,
    uploadedAt: '2024-10-22T13:30:00Z',
    modifiedAt: '2024-10-24T15:45:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 2,
    tags: ['internal audit', 'report', 'q3', 'review'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'auditor-files',
      confidence: 0.91,
      reasoning: ['Matched 2 keyword(s): audit, audit report', 'File type: PDF'],
      classifiedAt: '2024-10-22T13:31:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-24T15:45:00Z', modifiedBy: 'Michael Chen', changes: 'Added review findings' },
      { version: 1, modifiedAt: '2024-10-22T13:30:00Z', modifiedBy: 'Michael Chen', changes: 'Initial version' },
    ],
  },
  {
    id: 'auditor-4',
    name: 'Compliance Audit Checklist.pdf',
    type: 'report',
    category: 'auditor-files',
    status: 'approved',
    size: 1.9 * 1024 * 1024,
    uploadedAt: '2024-10-25T08:45:00Z',
    modifiedAt: '2024-10-25T08:45:00Z',
    uploadedBy: 'Emma Wilson',
    owner: 'Emma Wilson',
    version: 1,
    tags: ['compliance', 'audit', 'checklist', 'auditor'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'auditor-files',
      confidence: 0.88,
      reasoning: ['Matched 2 keyword(s): audit, inspection', 'File type: PDF'],
      classifiedAt: '2024-10-25T08:46:00Z',
    },
  },
  {
    id: 'auditor-5',
    name: 'Audit Evidence Package - Q3 2024.pdf',
    type: 'report',
    category: 'auditor-files',
    status: 'approved',
    size: 5.2 * 1024 * 1024,
    uploadedAt: '2024-10-28T10:30:00Z',
    modifiedAt: '2024-11-01T14:15:00Z',
    uploadedBy: 'David Lee',
    owner: 'David Lee',
    version: 2,
    tags: ['audit evidence', 'package', 'q3', '2024'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'auditor-files',
      confidence: 0.93,
      reasoning: ['Matched 2 keyword(s): audit, audit record', 'File type: PDF'],
      classifiedAt: '2024-10-28T10:31:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-11-01T14:15:00Z', modifiedBy: 'David Lee', changes: 'Added supporting documents' },
      { version: 1, modifiedAt: '2024-10-28T10:30:00Z', modifiedBy: 'David Lee', changes: 'Initial version' },
    ],
  },
  {
    id: 'auditor-6',
    name: 'External Auditor Review Documentation.pdf',
    type: 'report',
    category: 'auditor-files',
    status: 'approved',
    size: 3.3 * 1024 * 1024,
    uploadedAt: '2024-11-02T09:20:00Z',
    modifiedAt: '2024-11-05T16:30:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 2,
    tags: ['external auditor', 'review', 'documentation'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'auditor-files',
      confidence: 0.90,
      reasoning: ['Matched 2 keyword(s): auditor, review', 'File type: PDF'],
      classifiedAt: '2024-11-02T09:21:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-11-05T16:30:00Z', modifiedBy: 'Sarah Johnson', changes: 'Finalized documentation' },
      { version: 1, modifiedAt: '2024-11-02T09:20:00Z', modifiedBy: 'Sarah Johnson', changes: 'Initial version' },
    ],
  },

  // ========== Internal Licenses (内部牌照文件) - 6个文件 ==========
  {
    id: 'license-1',
    name: 'Financial Services License.pdf',
    type: 'license',
    category: 'internal-licenses',
    status: 'approved',
    size: 1.6 * 1024 * 1024,
    uploadedAt: '2024-09-10T08:00:00Z',
    modifiedAt: '2024-09-10T08:00:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 1,
    tags: ['financial services', 'license', 'regulatory'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-licenses',
      confidence: 0.94,
      reasoning: ['Matched 2 keyword(s): license, licence', 'File type: PDF'],
      classifiedAt: '2024-09-10T08:01:00Z',
    },
  },
  {
    id: 'license-2',
    name: 'Money Transmitter License.pdf',
    type: 'license',
    category: 'internal-licenses',
    status: 'approved',
    size: 1.4 * 1024 * 1024,
    uploadedAt: '2024-09-15T10:30:00Z',
    modifiedAt: '2024-09-15T10:30:00Z',
    uploadedBy: 'Emma Wilson',
    owner: 'Emma Wilson',
    version: 1,
    tags: ['money transmitter', 'license', 'permit'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-licenses',
      confidence: 0.92,
      reasoning: ['Matched 2 keyword(s): license, permit', 'File type: PDF'],
      classifiedAt: '2024-09-15T10:31:00Z',
    },
  },
  {
    id: 'license-3',
    name: 'Payment Processing License.pdf',
    type: 'license',
    category: 'internal-licenses',
    status: 'approved',
    size: 1.8 * 1024 * 1024,
    uploadedAt: '2024-09-20T14:15:00Z',
    modifiedAt: '2024-09-20T14:15:00Z',
    uploadedBy: 'David Lee',
    owner: 'David Lee',
    version: 1,
    tags: ['payment processing', 'license', 'authorization'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-licenses',
      confidence: 0.93,
      reasoning: ['Matched 2 keyword(s): license, authorization', 'File type: PDF'],
      classifiedAt: '2024-09-20T14:16:00Z',
    },
  },
  {
    id: 'license-4',
    name: 'Cryptocurrency License - Singapore.pdf',
    type: 'license',
    category: 'internal-licenses',
    status: 'approved',
    size: 2.0 * 1024 * 1024,
    uploadedAt: '2024-09-25T11:45:00Z',
    modifiedAt: '2024-09-25T11:45:00Z',
    uploadedBy: 'Alex Hartman',
    owner: 'Alex Hartman',
    version: 1,
    tags: ['cryptocurrency', 'license', 'singapore', 'permit'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-licenses',
      confidence: 0.91,
      reasoning: ['Matched 2 keyword(s): license, permit', 'File type: PDF'],
      classifiedAt: '2024-09-25T11:46:00Z',
    },
  },
  {
    id: 'license-5',
    name: 'Banking License - Regional.pdf',
    type: 'license',
    category: 'internal-licenses',
    status: 'approved',
    size: 2.3 * 1024 * 1024,
    uploadedAt: '2024-09-30T09:20:00Z',
    modifiedAt: '2024-09-30T09:20:00Z',
    uploadedBy: 'Sarah Johnson',
    owner: 'Sarah Johnson',
    version: 1,
    tags: ['banking', 'license', 'regional', 'certification'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-licenses',
      confidence: 0.95,
      reasoning: ['Matched 2 keyword(s): license, certification', 'File type: PDF'],
      classifiedAt: '2024-09-30T09:21:00Z',
    },
  },
  {
    id: 'license-6',
    name: 'Securities Trading License.pdf',
    type: 'license',
    category: 'internal-licenses',
    status: 'in-review',
    size: 1.7 * 1024 * 1024,
    uploadedAt: '2024-10-05T13:00:00Z',
    modifiedAt: '2024-10-08T10:15:00Z',
    uploadedBy: 'Michael Chen',
    owner: 'Michael Chen',
    version: 2,
    tags: ['securities', 'trading', 'license', 'accreditation'],
    fileType: 'application/pdf',
    fileExtension: 'pdf',
    aiClassification: {
      status: 'auto-classified',
      category: 'internal-licenses',
      confidence: 0.96,
      reasoning: ['Matched 2 keyword(s): license, accreditation', 'File type: PDF'],
      classifiedAt: '2024-10-05T13:01:00Z',
    },
    versionHistory: [
      { version: 2, modifiedAt: '2024-10-08T10:15:00Z', modifiedBy: 'Michael Chen', changes: 'Updated license terms' },
      { version: 1, modifiedAt: '2024-10-05T13:00:00Z', modifiedBy: 'Michael Chen', changes: 'Initial version' },
    ],
  },
];

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>(mockDocuments);
  const [activeTab, setActiveTab] = useState<DocumentCategory>('application-documents');
  const [filters, setFilters] = useState<DocumentFilters>({
    searchQuery: '',
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState<number>(288); // 默认 w-72 = 288px
  const [isResizing, setIsResizing] = useState(false);
  const [startX, setStartX] = useState<number>(0);
  const [startWidth, setStartWidth] = useState<number>(288);

  // 获取可用项目列表
  const availableProjects = useMemo(() => {
    const projects = new Set(documents.map((doc) => doc.project).filter(Boolean));
    return Array.from(projects) as string[];
  }, [documents]);

  // 过滤文档
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      // 按标签页过滤
      if (doc.category !== activeTab) return false;

      // 搜索查询
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const matchesSearch =
          doc.name.toLowerCase().includes(query) ||
          doc.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          doc.owner.toLowerCase().includes(query) ||
          doc.applicantName?.toLowerCase().includes(query) ||
          doc.applicantId?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // 文档类型过滤
      if (filters.type && doc.type !== filters.type) return false;

      // 状态过滤
      if (filters.status && doc.status !== filters.status) return false;

      // 项目过滤
      if (filters.project && doc.project !== filters.project) return false;

      // 日期范围过滤
      if (filters.dateRange) {
        const uploadDate = new Date(doc.uploadedAt);
        const start = filters.dateRange.start ? new Date(filters.dateRange.start) : null;
        const end = filters.dateRange.end ? new Date(filters.dateRange.end) : null;

        if (start && uploadDate < start) return false;
        if (end && uploadDate > end) return false;
      }

      return true;
    });
  }, [documents, activeTab, filters]);

  // 处理文件上传
  const handleUpload = useCallback(
    (results: Array<{ file: File; classification: ClassificationResult }>) => {
      const newDocuments: Document[] = results.map((result, index) => {
        const fileExtension = result.file.name.split('.').pop()?.toLowerCase() || '';
        const now = new Date().toISOString();

        return {
          id: `doc-${Date.now()}-${index}`,
          name: result.file.name,
          type: result.classification.category === 'signed-contracts' ? 'contract' : 
                result.classification.category === 'signed-questionnaires' ? 'questionnaire' :
                result.classification.category === 'compliance-reports' ? 'report' :
                result.classification.category === 'internal-policies' ? 'policy' :
                result.classification.category === 'internal-licenses' ? 'license' :
                result.classification.category === 'auditor-files' ? 'report' : 'other',
          category: result.classification.category,
          status: 'draft' as DocumentStatus,
          size: result.file.size,
          uploadedAt: now,
          modifiedAt: now,
          uploadedBy: 'Current User',
          owner: 'Current User',
          version: 1,
          tags: [],
          fileType: result.file.type,
          fileExtension,
          aiClassification: {
            status: result.classification.status,
            category: result.classification.category,
            confidence: result.classification.confidence,
            reasoning: result.classification.reasoning,
            classifiedAt: now,
          },
        };
      });

      setDocuments((prev) => [...newDocuments, ...prev]);
    },
    []
  );

  // 处理文档选择
  const handleSelect = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(id);
      } else {
        newSet.delete(id);
      }
      return newSet;
    });
  }, []);

  // 处理文档点击
  const handleDocumentClick = useCallback((document: Document) => {
    setPreviewDocument(document);
  }, []);

  // 处理文档操作
  const handleShare = useCallback((document: Document) => {
    console.log('Share document:', document.id);
    // TODO: 实现分享功能
  }, []);

  const handleDownload = useCallback((document: Document) => {
    console.log('Download document:', document.id);
    // TODO: 实现下载功能
  }, []);

  const handleDelete = useCallback((document: Document) => {
      if (confirm(`Are you sure you want to delete "${document.name}"?`)) {
      setDocuments((prev) => prev.filter((doc) => doc.id !== document.id));
      if (previewDocument?.id === document.id) {
        setPreviewDocument(null);
      }
    }
  }, [previewDocument]);

  const handlePrint = useCallback((document: Document) => {
    console.log('Print document:', document.id);
    // TODO: 实现打印功能
  }, []);

  // 统计信息
  const stats = useMemo(() => {
    const categoryDocs = documents.filter((doc) => doc.category === activeTab);
    return {
      total: categoryDocs.length,
      draft: categoryDocs.filter((doc) => doc.status === 'draft').length,
      'in-review': categoryDocs.filter((doc) => doc.status === 'in-review').length,
      approved: categoryDocs.filter((doc) => doc.status === 'approved').length,
      archived: categoryDocs.filter((doc) => doc.status === 'archived').length,
    };
  }, [documents, activeTab]);

  // 处理侧边栏拖拽调整宽度
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startXPos = e.clientX;
    setStartX(startXPos);
    setStartWidth(sidebarWidth);
    setIsResizing(true);
  }, [sidebarWidth]);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return;
      const diff = e.clientX - startX;
      const newWidth = startWidth + diff;
      // 限制最小宽度和最大宽度
      const minWidth = 200;
      const maxWidth = 600;
      setSidebarWidth(Math.max(minWidth, Math.min(maxWidth, newWidth)));
    },
    [isResizing, startX, startWidth]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div className="flex h-screen w-full flex-col bg-background-dark">
      {/* Header - 与 Applicants Management 保持一致 */}
      <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-border-dark px-8 py-4 bg-background-dark/80 backdrop-blur-sm">
        <h2 className="text-text-primary text-xl font-bold leading-tight">
          Documents Management
        </h2>
        <div className="flex items-center gap-3 ml-4 flex-1 justify-end">
          <label className="flex flex-col !h-10 max-w-[280px] flex-shrink-0">
            <div className="flex items-stretch rounded-lg h-full focus-within:ring-2 focus-within:ring-primary/50 focus-within:outline-none">
              <div className="text-text-secondary flex items-center justify-center pl-3 pr-3 bg-card-dark rounded-l-lg min-w-[44px] flex-shrink-0">
                <span className="material-symbols-outlined text-text-secondary text-xl">
                  search
                </span>
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-r-lg text-text-primary focus:outline-0 border-none bg-card-dark h-full placeholder:text-text-secondary p-2 text-sm font-normal leading-normal"
                placeholder="Search documents, applicants, tags..."
                type="search"
                value={filters.searchQuery}
                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              />
            </div>
          </label>
          <button className="relative flex cursor-pointer items-center justify-center rounded-lg h-10 w-10 min-w-[40px] min-h-[40px] bg-card-dark text-text-secondary hover:text-text-primary transition-colors duration-200 flex-shrink-0">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-primary text-black text-[10px] font-semibold leading-none">
              3
            </span>
          </button>
          <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 flex-shrink-0" />
        </div>
      </header>

      {/* 标签页 */}
      <div className="flex flex-col flex-shrink-0 px-6 pt-4 border-b border-[#1E293B] bg-background-dark">
        <DocumentTabs activeTab={activeTab} onTabChange={setActiveTab} />
      </div>

      {/* 操作栏 */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-[#1E293B] px-6 py-3 bg-background-dark">
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <>
              <button className="flex items-center gap-2 rounded-lg bg-[#334155] px-3 py-2 text-sm font-medium text-white hover:bg-primary/20 hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-base">label</span>
                Tag Selected
              </button>
              <button className="flex items-center gap-2 rounded-lg bg-[#334155] px-3 py-2 text-sm font-medium text-white hover:bg-primary/20 hover:text-primary transition-colors">
                <span className="material-symbols-outlined text-base">archive</span>
                Archive
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 rounded-lg bg-[#334155] px-3 py-2 text-sm font-medium text-white hover:bg-primary/20 hover:text-primary transition-colors">
            <span className="material-symbols-outlined text-base">create_new_folder</span>
            Create Folder
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-black hover:bg-primary/90 transition-colors">
            <span className="material-symbols-outlined text-base">upload_file</span>
            Upload Document
          </button>
        </div>
      </div>

      {/* 主内容区 */}
      <main className="flex flex-1 overflow-hidden">
        {/* 左侧过滤器 */}
        <div className="relative flex-shrink-0" style={{ width: `${sidebarWidth}px` }}>
          <FiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
            availableProjects={availableProjects}
          />
          {/* 拖拽手柄 */}
          <div
            onMouseDown={handleMouseDown}
            className={`absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/50 transition-colors ${
              isResizing ? 'bg-primary' : 'bg-transparent'
            }`}
            style={{ zIndex: 10 }}
          >
            <div className="absolute inset-y-0 -right-1 w-3" />
          </div>
        </div>

        {/* 中间内容区 */}
        <section className="flex flex-1 flex-col overflow-hidden bg-background-dark">
          <div className="flex-1 overflow-y-auto p-6 bg-background-dark">
            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <p className="text-text-secondary text-sm font-medium mb-1">Total Documents</p>
                <p className="text-text-primary text-2xl font-bold">{stats.total}</p>
              </Card>
              <Card className="p-4">
                <p className="text-text-secondary text-sm font-medium mb-1">In Review</p>
                <p className="text-orange-400 text-2xl font-bold">{stats['in-review']}</p>
              </Card>
              <Card className="p-4">
                <p className="text-text-secondary text-sm font-medium mb-1">Approved</p>
                <p className="text-green-400 text-2xl font-bold">{stats.approved}</p>
              </Card>
              <Card className="p-4">
                <p className="text-text-secondary text-sm font-medium mb-1">Draft</p>
                <p className="text-blue-400 text-2xl font-bold">{stats.draft}</p>
              </Card>
            </div>

            {/* 拖拽上传区域 */}
            <DragDropUpload onUpload={handleUpload} />

            {/* 文档网格 */}
            <DocumentGrid
              documents={filteredDocuments}
              selectedIds={selectedIds}
              onSelect={handleSelect}
              onDocumentClick={handleDocumentClick}
              onShare={handleShare}
              onDownload={handleDownload}
              onDelete={handleDelete}
              emptyMessage={`No documents found in ${activeTab.replace(/-/g, ' ')}`}
            />
          </div>
        </section>

        {/* 右侧预览面板 */}
        <DocumentPreviewPanel
          document={previewDocument}
          onClose={() => {
            setPreviewDocument(null);
          }}
          onDownload={handleDownload}
          onPrint={handlePrint}
          onShare={handleShare}
        />
      </main>
    </div>
  );
}
