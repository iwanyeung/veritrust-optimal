// 文档预览和 OCR 提取内容数据

export interface OCRContent {
  title: string;
  items: Array<{
    label: string;
    value: string | string[];
  }>;
}

export interface PreviewContent {
  title: string;
  subtitle: string;
  sections: Array<{
    title: string;
    content: Array<{
      label: string;
      value: string;
    }>;
  }>;
  footer?: string;
}

// OCR 提取内容映射
export const ocrContentMap: Record<string, OCRContent> = {
  // Application Documents
  'app-doc-1': {
    title: 'Certificate of Incorporation',
    items: [
      { label: 'Company Name', value: 'TechCorp Inc.' },
      { label: 'Registration Number', value: 'INC-2024-001234' },
      { label: 'Incorporation Date', value: 'Nov 1, 2024' },
      { label: 'Jurisdiction', value: 'Singapore' },
    ],
  },
  'app-doc-2': {
    title: 'Company Registration',
    items: [
      { label: 'Company Name', value: 'Global Finance Ltd.' },
      { label: 'Registration Number', value: 'REG-2024-005678' },
      { label: 'Business Type', value: 'Limited Company' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'app-doc-3': {
    title: 'Articles of Association',
    items: [
      { label: 'Company', value: 'Innovation Hub Co.' },
      { label: 'Share Capital', value: 'SGD 1,000,000' },
      { label: 'Directors', value: ['3 Directors', '2 Shareholders'] },
      { label: 'Status', value: 'Filed' },
    ],
  },
  'app-doc-4': {
    title: 'Memorandum of Association',
    items: [
      { label: 'Company', value: 'Digital Solutions Inc.' },
      { label: 'Objects Clause', value: 'Technology Services' },
      { label: 'Authorized Capital', value: 'SGD 5,000,000' },
      { label: 'Status', value: 'Registered' },
    ],
  },
  'app-doc-5': {
    title: 'Business License',
    items: [
      { label: 'Company', value: 'Asia Pacific Trading' },
      { label: 'License Number', value: 'BL-SG-2024-789' },
      { label: 'Valid Until', value: 'Dec 31, 2025' },
      { label: 'Issued By', value: 'Singapore ACRA' },
    ],
  },
  'app-doc-6': {
    title: 'Shareholder Register',
    items: [
      { label: 'Company', value: 'Equity Partners LLC' },
      { label: 'Total Shares', value: '10,000 shares' },
      { label: 'Shareholders', value: ['5 Individual', '2 Corporate'] },
      { label: 'Last Updated', value: 'Nov 6, 2024' },
    ],
  },

  // Signed Contracts
  'contract-1': {
    title: 'Vendor Contract',
    items: [
      { label: 'Parties', value: 'VeriTrust & Alpha Inc.' },
      { label: 'Key Terms', value: ['Service: 12 months', 'Payment: Net 30'] },
      { label: 'Status', value: 'Signed & Executed' },
      { label: 'Date', value: 'Oct 15, 2024' },
    ],
  },
  'contract-2': {
    title: 'Master Service Agreement',
    items: [
      { label: 'Parties', value: 'VeriTrust & Beta Corp' },
      { label: 'Service Type', value: 'Cloud Infrastructure' },
      { label: 'Contract Value', value: 'USD 500,000' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'contract-3': {
    title: 'NDA Agreement',
    items: [
      { label: 'Parties', value: 'VeriTrust & Partner' },
      { label: 'Confidentiality', value: 'Mutual NDA' },
      { label: 'Duration', value: '3 years' },
      { label: 'Status', value: 'Executed' },
    ],
  },
  'contract-4': {
    title: 'Partnership Agreement',
    items: [
      { label: 'Parties', value: 'VeriTrust & Partner Co.' },
      { label: 'Partnership Type', value: 'Strategic Alliance' },
      { label: 'Term', value: '24 months' },
      { label: 'Status', value: 'In Review' },
    ],
  },
  'contract-5': {
    title: 'Software License',
    items: [
      { label: 'Licensee', value: 'VeriTrust' },
      { label: 'Software', value: 'Enterprise Platform' },
      { label: 'License Type', value: 'Perpetual' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'contract-6': {
    title: 'Consulting Services',
    items: [
      { label: 'Client', value: 'VeriTrust' },
      { label: 'Service', value: 'Compliance Consulting' },
      { label: 'Duration', value: '6 months' },
      { label: 'Status', value: 'Ongoing' },
    ],
  },

  // Signed Questionnaires
  'questionnaire-1': {
    title: 'W8 Form',
    items: [
      { label: 'Entity Type', value: 'Corporation' },
      { label: 'Tax ID', value: 'US-123456789' },
      { label: 'Country', value: 'United States' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  'questionnaire-2': {
    title: 'W9 Form',
    items: [
      { label: 'Entity Type', value: 'LLC' },
      { label: 'Tax ID', value: 'US-987654321' },
      { label: 'Business Name', value: 'Global Finance Ltd.' },
      { label: 'Status', value: 'Verified' },
    ],
  },
  'questionnaire-3': {
    title: 'CRS Self-Certification',
    items: [
      { label: 'Entity', value: 'Innovation Hub Co.' },
      { label: 'Tax Residence', value: 'Singapore' },
      { label: 'TIN', value: 'SG-123456789A' },
      { label: 'Status', value: 'Certified' },
    ],
  },
  'questionnaire-4': {
    title: 'EDD Form',
    items: [
      { label: 'Entity', value: 'Digital Solutions Inc.' },
      { label: 'Risk Level', value: 'Medium' },
      { label: 'KYC Status', value: 'In Review' },
      { label: 'Completion', value: '85%' },
    ],
  },
  'questionnaire-5': {
    title: 'Wolfsberg Questionnaire',
    items: [
      { label: 'Entity', value: 'Asia Pacific Trading' },
      { label: 'AML Risk', value: 'Low' },
      { label: 'Compliance', value: 'Fully Compliant' },
      { label: 'Status', value: 'Approved' },
    ],
  },
  'questionnaire-6': {
    title: 'KYC Questionnaire',
    items: [
      { label: 'Entity', value: 'Equity Partners LLC' },
      { label: 'Verification', value: 'Level 2' },
      { label: 'Documents', value: 'All Verified' },
      { label: 'Status', value: 'Complete' },
    ],
  },

  // Compliance Reports
  'report-1': {
    title: 'Q3 Compliance Report',
    items: [
      { label: 'Period', value: 'Q3 2024' },
      { label: 'Compliance Score', value: '98%' },
      { label: 'Issues Found', value: '2 Minor' },
      { label: 'Status', value: 'In Review' },
    ],
  },
  'report-2': {
    title: 'Financial Projections',
    items: [
      { label: 'Year', value: '2024' },
      { label: 'Revenue Forecast', value: 'USD 10M' },
      { label: 'Growth Rate', value: '25%' },
      { label: 'Status', value: 'Draft' },
    ],
  },
  'report-3': {
    title: 'AML Risk Assessment',
    items: [
      { label: 'Assessment Date', value: 'Oct 12, 2024' },
      { label: 'Risk Level', value: 'Medium' },
      { label: 'Findings', value: '3 Recommendations' },
      { label: 'Status', value: 'Approved' },
    ],
  },
  'report-4': {
    title: 'Due Diligence Report',
    items: [
      { label: 'Period', value: 'Q4 2024' },
      { label: 'Entities Reviewed', value: '15 entities' },
      { label: 'Risk Flags', value: '1 Low Risk' },
      { label: 'Status', value: 'Completed' },
    ],
  },
  'report-5': {
    title: 'Annual Regulatory Report',
    items: [
      { label: 'Year', value: '2024' },
      { label: 'Regulatory Status', value: 'Fully Compliant' },
      { label: 'Filing Date', value: 'Oct 25, 2024' },
      { label: 'Status', value: 'Approved' },
    ],
  },
  'report-6': {
    title: 'Quarterly Audit Report',
    items: [
      { label: 'Period', value: 'Q3 2024' },
      { label: 'Audit Type', value: 'Internal Audit' },
      { label: 'Findings', value: '5 Recommendations' },
      { label: 'Status', value: 'In Review' },
    ],
  },

  // Internal Policies
  'policy-1': {
    title: 'Security Policy',
    items: [
      { label: 'Policy Version', value: 'v3.1' },
      { label: 'Last Updated', value: 'Sep 20, 2024' },
      { label: 'Scope', value: 'All Employees' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'policy-2': {
    title: 'Data Privacy Policy',
    items: [
      { label: 'Policy Version', value: 'v2.0' },
      { label: 'GDPR Compliant', value: 'Yes' },
      { label: 'Last Review', value: 'Sep 25, 2024' },
      { label: 'Status', value: 'Approved' },
    ],
  },
  'policy-3': {
    title: 'Code of Conduct',
    items: [
      { label: 'Policy Type', value: 'Ethics & Conduct' },
      { label: 'Applicable To', value: 'All Staff' },
      { label: 'Effective Date', value: 'Sep 28, 2024' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'policy-4': {
    title: 'Risk Management Policy',
    items: [
      { label: 'Policy Version', value: 'v1.5' },
      { label: 'Risk Framework', value: 'ISO 31000' },
      { label: 'Last Updated', value: 'Oct 8, 2024' },
      { label: 'Status', value: 'In Review' },
    ],
  },
  'policy-5': {
    title: 'Compliance Framework',
    items: [
      { label: 'Framework Type', value: 'Comprehensive' },
      { label: 'Standards', value: ['SOC 2', 'ISO 27001'] },
      { label: 'Last Review', value: 'Oct 12, 2024' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'policy-6': {
    title: 'Information Security',
    items: [
      { label: 'Policy Version', value: 'v2.3' },
      { label: 'Security Level', value: 'High' },
      { label: 'Last Updated', value: 'Oct 22, 2024' },
      { label: 'Status', value: 'Active' },
    ],
  },

  // Auditor Files
  'auditor-1': {
    title: 'Audit Trail Records',
    items: [
      { label: 'Period', value: 'Q3 2024' },
      { label: 'Records Count', value: '1,234 entries' },
      { label: 'Last Updated', value: 'Oct 18, 2024' },
      { label: 'Status', value: 'Complete' },
    ],
  },
  'auditor-2': {
    title: 'Financial Audit Docs',
    items: [
      { label: 'Year', value: '2024' },
      { label: 'Document Type', value: 'Financial Statements' },
      { label: 'Pages', value: '45 pages' },
      { label: 'Status', value: 'Approved' },
    ],
  },
  'auditor-3': {
    title: 'Internal Audit Report',
    items: [
      { label: 'Period', value: 'Q3 2024' },
      { label: 'Audit Scope', value: 'Operations & Compliance' },
      { label: 'Findings', value: '3 Recommendations' },
      { label: 'Status', value: 'In Review' },
    ],
  },
  'auditor-4': {
    title: 'Compliance Audit',
    items: [
      { label: 'Audit Type', value: 'Compliance Checklist' },
      { label: 'Items Checked', value: '28 items' },
      { label: 'Pass Rate', value: '96%' },
      { label: 'Status', value: 'Passed' },
    ],
  },
  'auditor-5': {
    title: 'Audit Evidence Package',
    items: [
      { label: 'Period', value: 'Q3 2024' },
      { label: 'Documents', value: '156 files' },
      { label: 'Total Size', value: '5.2 MB' },
      { label: 'Status', value: 'Complete' },
    ],
  },
  'auditor-6': {
    title: 'External Auditor Review',
    items: [
      { label: 'Auditor', value: 'External Firm' },
      { label: 'Review Date', value: 'Nov 2, 2024' },
      { label: 'Scope', value: 'Full Review' },
      { label: 'Status', value: 'Finalized' },
    ],
  },

  // Internal Licenses
  'license-1': {
    title: 'Financial Services License',
    items: [
      { label: 'License Type', value: 'Financial Services' },
      { label: 'License Number', value: 'FSL-2024-001' },
      { label: 'Valid Until', value: 'Dec 31, 2025' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'license-2': {
    title: 'Money Transmitter License',
    items: [
      { label: 'License Type', value: 'Money Transmitter' },
      { label: 'License Number', value: 'MTL-2024-045' },
      { label: 'Jurisdiction', value: 'Multi-State' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'license-3': {
    title: 'Payment Processing License',
    items: [
      { label: 'License Type', value: 'Payment Processing' },
      { label: 'License Number', value: 'PPL-2024-089' },
      { label: 'Valid Until', value: 'Dec 31, 2026' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'license-4': {
    title: 'Cryptocurrency License',
    items: [
      { label: 'License Type', value: 'Crypto Services' },
      { label: 'License Number', value: 'CRYPTO-SG-2024' },
      { label: 'Jurisdiction', value: 'Singapore' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'license-5': {
    title: 'Banking License',
    items: [
      { label: 'License Type', value: 'Regional Banking' },
      { label: 'License Number', value: 'BL-REG-2024-012' },
      { label: 'Region', value: 'Asia Pacific' },
      { label: 'Status', value: 'Active' },
    ],
  },
  'license-6': {
    title: 'Securities Trading License',
    items: [
      { label: 'License Type', value: 'Securities Trading' },
      { label: 'License Number', value: 'STL-2024-078' },
      { label: 'Last Renewal', value: 'Oct 8, 2024' },
      { label: 'Status', value: 'In Review' },
    ],
  },
};

// 预览内容映射
export const previewContentMap: Record<string, PreviewContent> = {
  // Application Documents
  'app-doc-1': {
    title: 'Certificate of Incorporation',
    subtitle: 'TechCorp Inc. - Official Registration Document',
    sections: [
      {
        title: 'Company Information',
        content: [
          { label: 'Company Name', value: 'TechCorp Inc.' },
          { label: 'Registration Number', value: 'INC-2024-001234' },
          { label: 'Incorporation Date', value: 'November 1, 2024' },
        ],
      },
      {
        title: 'Registration Details',
        content: [
          { label: 'Jurisdiction', value: 'Singapore' },
          { label: 'Business Type', value: 'Private Limited Company' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 2',
  },
  'app-doc-2': {
    title: 'Company Registration Certificate',
    subtitle: 'Global Finance Ltd. - Business Registration',
    sections: [
      {
        title: 'Registration Information',
        content: [
          { label: 'Company Name', value: 'Global Finance Ltd.' },
          { label: 'Registration Number', value: 'REG-2024-005678' },
          { label: 'Registration Date', value: 'November 2, 2024' },
        ],
      },
      {
        title: 'Business Details',
        content: [
          { label: 'Business Type', value: 'Limited Company' },
          { label: 'Principal Activity', value: 'Financial Services' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 1',
  },
  'app-doc-3': {
    title: 'Articles of Association',
    subtitle: 'Innovation Hub Co. - Corporate Constitution',
    sections: [
      {
        title: 'Company Constitution',
        content: [
          { label: 'Company Name', value: 'Innovation Hub Co.' },
          { label: 'Share Capital', value: 'SGD 1,000,000' },
          { label: 'Authorized Shares', value: '1,000,000 shares' },
        ],
      },
      {
        title: 'Governance',
        content: [
          { label: 'Directors', value: '3 Directors' },
          { label: 'Shareholders', value: '2 Shareholders' },
          { label: 'Filing Date', value: 'November 3, 2024' },
        ],
      },
    ],
    footer: 'Page 1 of 8',
  },
  'app-doc-4': {
    title: 'Memorandum of Association',
    subtitle: 'Digital Solutions Inc. - Company Memorandum',
    sections: [
      {
        title: 'Company Memorandum',
        content: [
          { label: 'Company Name', value: 'Digital Solutions Inc.' },
          { label: 'Authorized Capital', value: 'SGD 5,000,000' },
          { label: 'Objects Clause', value: 'Technology Services' },
        ],
      },
      {
        title: 'Registration',
        content: [
          { label: 'Registration Date', value: 'November 4, 2024' },
          { label: 'Registered Office', value: 'Singapore' },
          { label: 'Status', value: 'Registered' },
        ],
      },
    ],
    footer: 'Page 1 of 6',
  },
  'app-doc-5': {
    title: 'Business License',
    subtitle: 'Asia Pacific Trading - Singapore Business License',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'Company Name', value: 'Asia Pacific Trading' },
          { label: 'License Number', value: 'BL-SG-2024-789' },
          { label: 'Issue Date', value: 'November 5, 2024' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'Valid Until', value: 'December 31, 2025' },
          { label: 'Issued By', value: 'Singapore ACRA' },
          { label: 'Business Activity', value: 'Trading & Distribution' },
        ],
      },
    ],
    footer: 'Page 1 of 1',
  },
  'app-doc-6': {
    title: 'Shareholder Register',
    subtitle: 'Equity Partners LLC - Share Ownership Records',
    sections: [
      {
        title: 'Share Information',
        content: [
          { label: 'Company Name', value: 'Equity Partners LLC' },
          { label: 'Total Shares', value: '10,000 shares' },
          { label: 'Share Classes', value: 'Ordinary Shares' },
        ],
      },
      {
        title: 'Shareholders',
        content: [
          { label: 'Individual Shareholders', value: '5 shareholders' },
          { label: 'Corporate Shareholders', value: '2 shareholders' },
          { label: 'Last Updated', value: 'November 6, 2024' },
        ],
      },
    ],
    footer: 'Page 1 of 3',
  },

  // Signed Contracts
  'contract-1': {
    title: 'Vendor Contract',
    subtitle: 'Alpha Inc. - Service Agreement',
    sections: [
      {
        title: 'Contract Details',
        content: [
          { label: 'Parties', value: 'VeriTrust & Alpha Inc.' },
          { label: 'Date', value: 'October 15, 2024' },
          { label: 'Contract Value', value: 'USD 250,000' },
        ],
      },
      {
        title: 'Terms & Conditions',
        content: [
          { label: 'Service period', value: '12 months' },
          { label: 'Payment terms', value: 'Net 30' },
          { label: 'Renewal', value: 'Auto-renewable' },
        ],
      },
      {
        title: 'Signatures',
        content: [
          { label: 'VeriTrust Representative', value: 'John Smith - Signed' },
          { label: 'Alpha Inc. Representative', value: 'Signed & Executed' },
        ],
      },
    ],
    footer: 'Page 1 of 5',
  },
  'contract-2': {
    title: 'Master Service Agreement',
    subtitle: 'Beta Corp - Cloud Infrastructure Services',
    sections: [
      {
        title: 'Agreement Details',
        content: [
          { label: 'Parties', value: 'VeriTrust & Beta Corp' },
          { label: 'Service Type', value: 'Cloud Infrastructure' },
          { label: 'Contract Value', value: 'USD 500,000' },
        ],
      },
      {
        title: 'Service Terms',
        content: [
          { label: 'Service Level', value: '99.9% Uptime SLA' },
          { label: 'Billing', value: 'Monthly' },
          { label: 'Term', value: '24 months' },
        ],
      },
    ],
    footer: 'Page 1 of 12',
  },
  'contract-3': {
    title: 'NDA - Confidential Agreement',
    subtitle: 'Non-Disclosure Agreement',
    sections: [
      {
        title: 'Agreement Details',
        content: [
          { label: 'Parties', value: 'VeriTrust & Partner' },
          { label: 'Agreement Type', value: 'Mutual NDA' },
          { label: 'Effective Date', value: 'October 20, 2024' },
        ],
      },
      {
        title: 'Confidentiality Terms',
        content: [
          { label: 'Duration', value: '3 years' },
          { label: 'Scope', value: 'All Business Information' },
          { label: 'Status', value: 'Executed' },
        ],
      },
    ],
    footer: 'Page 1 of 3',
  },
  'contract-4': {
    title: 'Partnership Agreement',
    subtitle: 'Strategic Partnership - Executed',
    sections: [
      {
        title: 'Partnership Details',
        content: [
          { label: 'Parties', value: 'VeriTrust & Partner Co.' },
          { label: 'Partnership Type', value: 'Strategic Alliance' },
          { label: 'Date', value: 'October 22, 2024' },
        ],
      },
      {
        title: 'Partnership Terms',
        content: [
          { label: 'Term', value: '24 months' },
          { label: 'Scope', value: 'Joint Business Development' },
          { label: 'Status', value: 'In Review' },
        ],
      },
    ],
    footer: 'Page 1 of 8',
  },
  'contract-5': {
    title: 'Software License Agreement',
    subtitle: 'Enterprise Platform - Signed',
    sections: [
      {
        title: 'License Details',
        content: [
          { label: 'Licensee', value: 'VeriTrust' },
          { label: 'Software', value: 'Enterprise Platform' },
          { label: 'License Type', value: 'Perpetual' },
        ],
      },
      {
        title: 'License Terms',
        content: [
          { label: 'Users', value: 'Unlimited' },
          { label: 'Support', value: '24/7 Included' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 6',
  },
  'contract-6': {
    title: 'Consulting Services Contract',
    subtitle: 'Compliance Consulting - Final',
    sections: [
      {
        title: 'Service Details',
        content: [
          { label: 'Client', value: 'VeriTrust' },
          { label: 'Service', value: 'Compliance Consulting' },
          { label: 'Start Date', value: 'October 28, 2024' },
        ],
      },
      {
        title: 'Service Terms',
        content: [
          { label: 'Duration', value: '6 months' },
          { label: 'Rate', value: 'USD 200/hour' },
          { label: 'Status', value: 'Ongoing' },
        ],
      },
    ],
    footer: 'Page 1 of 4',
  },

  // Signed Questionnaires
  'questionnaire-1': {
    title: 'W8 Form - Signed',
    subtitle: 'Tax Certification Form',
    sections: [
      {
        title: 'Entity Information',
        content: [
          { label: 'Entity Type', value: 'Corporation' },
          { label: 'Tax ID', value: 'US-123456789' },
          { label: 'Country', value: 'United States' },
        ],
      },
      {
        title: 'Certification',
        content: [
          { label: 'Status', value: 'Completed' },
          { label: 'Signed Date', value: 'November 5, 2024' },
          { label: 'Valid Until', value: 'December 31, 2025' },
        ],
      },
    ],
    footer: 'Page 1 of 2',
  },
  'questionnaire-2': {
    title: 'W9 Form - Executed',
    subtitle: 'Request for Taxpayer Identification',
    sections: [
      {
        title: 'Taxpayer Information',
        content: [
          { label: 'Entity Type', value: 'LLC' },
          { label: 'Tax ID', value: 'US-987654321' },
          { label: 'Business Name', value: 'Global Finance Ltd.' },
        ],
      },
      {
        title: 'Verification',
        content: [
          { label: 'Status', value: 'Verified' },
          { label: 'Date', value: 'November 6, 2024' },
          { label: 'Certified By', value: 'Tax Authority' },
        ],
      },
    ],
    footer: 'Page 1 of 1',
  },
  'questionnaire-3': {
    title: 'CRS Self-Certification Form',
    subtitle: 'Common Reporting Standard - Signed',
    sections: [
      {
        title: 'Entity Details',
        content: [
          { label: 'Entity', value: 'Innovation Hub Co.' },
          { label: 'Tax Residence', value: 'Singapore' },
          { label: 'TIN', value: 'SG-123456789A' },
        ],
      },
      {
        title: 'Certification',
        content: [
          { label: 'Status', value: 'Certified' },
          { label: 'Date', value: 'November 7, 2024' },
          { label: 'CRS Status', value: 'Compliant' },
        ],
      },
    ],
    footer: 'Page 1 of 3',
  },
  'questionnaire-4': {
    title: 'EDD Form - Completed',
    subtitle: 'Enhanced Due Diligence Questionnaire',
    sections: [
      {
        title: 'Due Diligence',
        content: [
          { label: 'Entity', value: 'Digital Solutions Inc.' },
          { label: 'Risk Level', value: 'Medium' },
          { label: 'KYC Status', value: 'In Review' },
        ],
      },
      {
        title: 'Progress',
        content: [
          { label: 'Completion', value: '85%' },
          { label: 'Required Docs', value: '8 of 10' },
          { label: 'Last Updated', value: 'November 8, 2024' },
        ],
      },
    ],
    footer: 'Page 1 of 5',
  },
  'questionnaire-5': {
    title: 'Wolfsberg Questionnaire',
    subtitle: 'AML Compliance - Signed',
    sections: [
      {
        title: 'AML Assessment',
        content: [
          { label: 'Entity', value: 'Asia Pacific Trading' },
          { label: 'AML Risk', value: 'Low' },
          { label: 'Compliance', value: 'Fully Compliant' },
        ],
      },
      {
        title: 'Approval',
        content: [
          { label: 'Status', value: 'Approved' },
          { label: 'Date', value: 'November 9, 2024' },
          { label: 'Reviewed By', value: 'Compliance Officer' },
        ],
      },
    ],
    footer: 'Page 1 of 4',
  },
  'questionnaire-6': {
    title: 'KYC Questionnaire - Final',
    subtitle: 'Know Your Customer - Completed',
    sections: [
      {
        title: 'KYC Information',
        content: [
          { label: 'Entity', value: 'Equity Partners LLC' },
          { label: 'Verification Level', value: 'Level 2' },
          { label: 'Documents', value: 'All Verified' },
        ],
      },
      {
        title: 'Completion',
        content: [
          { label: 'Status', value: 'Complete' },
          { label: 'Date', value: 'November 10, 2024' },
          { label: 'Next Review', value: 'November 2025' },
        ],
      },
    ],
    footer: 'Page 1 of 6',
  },

  // Compliance Reports
  'report-1': {
    title: 'Q3 Compliance Report',
    subtitle: 'Quarterly Compliance Assessment',
    sections: [
      {
        title: 'Report Summary',
        content: [
          { label: 'Period', value: 'Q3 2024' },
          { label: 'Compliance Score', value: '98%' },
          { label: 'Issues Found', value: '2 Minor' },
        ],
      },
      {
        title: 'Key Findings',
        content: [
          { label: 'Regulatory Compliance', value: 'Fully Compliant' },
          { label: 'Risk Areas', value: 'Data Privacy' },
          { label: 'Status', value: 'In Review' },
        ],
      },
    ],
    footer: 'Page 1 of 15',
  },
  'report-2': {
    title: 'Financial Projections 2024',
    subtitle: 'Annual Financial Forecast',
    sections: [
      {
        title: 'Financial Summary',
        content: [
          { label: 'Year', value: '2024' },
          { label: 'Revenue Forecast', value: 'USD 10M' },
          { label: 'Growth Rate', value: '25%' },
        ],
      },
      {
        title: 'Projections',
        content: [
          { label: 'Q4 Forecast', value: 'USD 2.5M' },
          { label: 'Status', value: 'Draft' },
          { label: 'Last Updated', value: 'October 10, 2024' },
        ],
      },
    ],
    footer: 'Page 1 of 8',
  },
  'report-3': {
    title: 'AML Risk Assessment Report',
    subtitle: 'Anti-Money Laundering Risk Analysis',
    sections: [
      {
        title: 'Assessment Summary',
        content: [
          { label: 'Assessment Date', value: 'October 12, 2024' },
          { label: 'Risk Level', value: 'Medium' },
          { label: 'Findings', value: '3 Recommendations' },
        ],
      },
      {
        title: 'Risk Areas',
        content: [
          { label: 'Customer Risk', value: 'Low to Medium' },
          { label: 'Transaction Risk', value: 'Medium' },
          { label: 'Status', value: 'Approved' },
        ],
      },
    ],
    footer: 'Page 1 of 12',
  },
  'report-4': {
    title: 'Due Diligence Report - Q4',
    subtitle: 'Comprehensive Due Diligence Assessment',
    sections: [
      {
        title: 'Due Diligence Summary',
        content: [
          { label: 'Period', value: 'Q4 2024' },
          { label: 'Entities Reviewed', value: '15 entities' },
          { label: 'Risk Flags', value: '1 Low Risk' },
        ],
      },
      {
        title: 'Review Details',
        content: [
          { label: 'High Risk', value: '0 entities' },
          { label: 'Medium Risk', value: '1 entity' },
          { label: 'Status', value: 'Completed' },
        ],
      },
    ],
    footer: 'Page 1 of 20',
  },
  'report-5': {
    title: 'Annual Regulatory Compliance Report 2024',
    subtitle: 'Full Year Regulatory Compliance Assessment',
    sections: [
      {
        title: 'Regulatory Summary',
        content: [
          { label: 'Year', value: '2024' },
          { label: 'Regulatory Status', value: 'Fully Compliant' },
          { label: 'Filing Date', value: 'October 25, 2024' },
        ],
      },
      {
        title: 'Compliance Areas',
        content: [
          { label: 'GDPR', value: 'Compliant' },
          { label: 'SOC 2', value: 'Compliant' },
          { label: 'Status', value: 'Approved' },
        ],
      },
    ],
    footer: 'Page 1 of 45',
  },
  'report-6': {
    title: 'Quarterly Audit Report Q3 2024',
    subtitle: 'Internal Audit Findings',
    sections: [
      {
        title: 'Audit Summary',
        content: [
          { label: 'Period', value: 'Q3 2024' },
          { label: 'Audit Type', value: 'Internal Audit' },
          { label: 'Findings', value: '5 Recommendations' },
        ],
      },
      {
        title: 'Audit Results',
        content: [
          { label: 'Critical Issues', value: '0' },
          { label: 'High Priority', value: '2' },
          { label: 'Status', value: 'In Review' },
        ],
      },
    ],
    footer: 'Page 1 of 18',
  },

  // Internal Policies
  'policy-1': {
    title: 'Internal Security Policy v3.1',
    subtitle: 'Information Security & Data Protection',
    sections: [
      {
        title: 'Policy Information',
        content: [
          { label: 'Policy Version', value: 'v3.1' },
          { label: 'Last Updated', value: 'September 20, 2024' },
          { label: 'Scope', value: 'All Employees' },
        ],
      },
      {
        title: 'Policy Details',
        content: [
          { label: 'Security Level', value: 'High' },
          { label: 'Compliance', value: 'ISO 27001' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 25',
  },
  'policy-2': {
    title: 'Data Privacy Policy v2.0',
    subtitle: 'GDPR & Data Protection Compliance',
    sections: [
      {
        title: 'Privacy Policy',
        content: [
          { label: 'Policy Version', value: 'v2.0' },
          { label: 'GDPR Compliant', value: 'Yes' },
          { label: 'Last Review', value: 'September 25, 2024' },
        ],
      },
      {
        title: 'Compliance',
        content: [
          { label: 'Data Protection', value: 'Fully Compliant' },
          { label: 'Privacy Rights', value: 'Implemented' },
          { label: 'Status', value: 'Approved' },
        ],
      },
    ],
    footer: 'Page 1 of 18',
  },
  'policy-3': {
    title: 'Code of Conduct Policy',
    subtitle: 'Ethics & Professional Conduct Standards',
    sections: [
      {
        title: 'Policy Information',
        content: [
          { label: 'Policy Type', value: 'Ethics & Conduct' },
          { label: 'Applicable To', value: 'All Staff' },
          { label: 'Effective Date', value: 'September 28, 2024' },
        ],
      },
      {
        title: 'Standards',
        content: [
          { label: 'Ethical Standards', value: 'High' },
          { label: 'Training', value: 'Mandatory' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 12',
  },
  'policy-4': {
    title: 'Risk Management Policy v1.5',
    subtitle: 'Enterprise Risk Management Framework',
    sections: [
      {
        title: 'Policy Information',
        content: [
          { label: 'Policy Version', value: 'v1.5' },
          { label: 'Risk Framework', value: 'ISO 31000' },
          { label: 'Last Updated', value: 'October 8, 2024' },
        ],
      },
      {
        title: 'Risk Management',
        content: [
          { label: 'Risk Categories', value: 'Operational, Financial, Compliance' },
          { label: 'Review Frequency', value: 'Quarterly' },
          { label: 'Status', value: 'In Review' },
        ],
      },
    ],
    footer: 'Page 1 of 22',
  },
  'policy-5': {
    title: 'Compliance Policy Framework',
    subtitle: 'Comprehensive Compliance Management',
    sections: [
      {
        title: 'Framework Information',
        content: [
          { label: 'Framework Type', value: 'Comprehensive' },
          { label: 'Standards', value: 'SOC 2, ISO 27001' },
          { label: 'Last Review', value: 'October 12, 2024' },
        ],
      },
      {
        title: 'Compliance Areas',
        content: [
          { label: 'Security', value: 'Fully Compliant' },
          { label: 'Privacy', value: 'Fully Compliant' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 30',
  },
  'policy-6': {
    title: 'Information Security Procedure v2.3',
    subtitle: 'Security Protocols & Procedures',
    sections: [
      {
        title: 'Procedure Information',
        content: [
          { label: 'Policy Version', value: 'v2.3' },
          { label: 'Security Level', value: 'High' },
          { label: 'Last Updated', value: 'October 22, 2024' },
        ],
      },
      {
        title: 'Security Measures',
        content: [
          { label: 'Encryption', value: 'AES-256' },
          { label: 'Access Control', value: 'Multi-Factor' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 16',
  },

  // Auditor Files
  'auditor-1': {
    title: 'Audit Trail Records Q3 2024',
    subtitle: 'Comprehensive Audit Log Documentation',
    sections: [
      {
        title: 'Audit Trail Summary',
        content: [
          { label: 'Period', value: 'Q3 2024' },
          { label: 'Records Count', value: '1,234 entries' },
          { label: 'Last Updated', value: 'October 18, 2024' },
        ],
      },
      {
        title: 'Audit Details',
        content: [
          { label: 'System Events', value: '856 events' },
          { label: 'User Actions', value: '378 actions' },
          { label: 'Status', value: 'Complete' },
        ],
      },
    ],
    footer: 'Page 1 of 28',
  },
  'auditor-2': {
    title: 'Financial Audit Documentation 2024',
    subtitle: 'Annual Financial Audit Records',
    sections: [
      {
        title: 'Financial Audit',
        content: [
          { label: 'Year', value: '2024' },
          { label: 'Document Type', value: 'Financial Statements' },
          { label: 'Pages', value: '45 pages' },
        ],
      },
      {
        title: 'Audit Details',
        content: [
          { label: 'Auditor', value: 'External Firm' },
          { label: 'Audit Date', value: 'October 25, 2024' },
          { label: 'Status', value: 'Approved' },
        ],
      },
    ],
    footer: 'Page 1 of 45',
  },
  'auditor-3': {
    title: 'Internal Audit Report - Q3 Review',
    subtitle: 'Internal Audit Findings & Recommendations',
    sections: [
      {
        title: 'Audit Summary',
        content: [
          { label: 'Period', value: 'Q3 2024' },
          { label: 'Audit Scope', value: 'Operations & Compliance' },
          { label: 'Findings', value: '3 Recommendations' },
        ],
      },
      {
        title: 'Audit Results',
        content: [
          { label: 'Critical Issues', value: '0' },
          { label: 'High Priority', value: '1' },
          { label: 'Status', value: 'In Review' },
        ],
      },
    ],
    footer: 'Page 1 of 15',
  },
  'auditor-4': {
    title: 'Compliance Audit Checklist',
    subtitle: 'Compliance Verification Checklist',
    sections: [
      {
        title: 'Audit Checklist',
        content: [
          { label: 'Audit Type', value: 'Compliance Checklist' },
          { label: 'Items Checked', value: '28 items' },
          { label: 'Pass Rate', value: '96%' },
        ],
      },
      {
        title: 'Compliance Status',
        content: [
          { label: 'Passed Items', value: '27 items' },
          { label: 'Failed Items', value: '1 item' },
          { label: 'Status', value: 'Passed' },
        ],
      },
    ],
    footer: 'Page 1 of 5',
  },
  'auditor-5': {
    title: 'Audit Evidence Package - Q3 2024',
    subtitle: 'Comprehensive Audit Evidence Collection',
    sections: [
      {
        title: 'Evidence Package',
        content: [
          { label: 'Period', value: 'Q3 2024' },
          { label: 'Documents', value: '156 files' },
          { label: 'Total Size', value: '5.2 MB' },
        ],
      },
      {
        title: 'Package Contents',
        content: [
          { label: 'Financial Records', value: '45 files' },
          { label: 'Compliance Docs', value: '78 files' },
          { label: 'Status', value: 'Complete' },
        ],
      },
    ],
    footer: 'Page 1 of 156',
  },
  'auditor-6': {
    title: 'External Auditor Review Documentation',
    subtitle: 'External Audit Review & Findings',
    sections: [
      {
        title: 'External Audit',
        content: [
          { label: 'Auditor', value: 'External Firm' },
          { label: 'Review Date', value: 'November 2, 2024' },
          { label: 'Scope', value: 'Full Review' },
        ],
      },
      {
        title: 'Review Results',
        content: [
          { label: 'Overall Rating', value: 'Satisfactory' },
          { label: 'Recommendations', value: '2 items' },
          { label: 'Status', value: 'Finalized' },
        ],
      },
    ],
    footer: 'Page 1 of 32',
  },

  // Internal Licenses
  'license-1': {
    title: 'Financial Services License',
    subtitle: 'Regulatory Financial Services Authorization',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'License Type', value: 'Financial Services' },
          { label: 'License Number', value: 'FSL-2024-001' },
          { label: 'Issue Date', value: 'September 10, 2024' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'Valid Until', value: 'December 31, 2025' },
          { label: 'Issued By', value: 'Financial Authority' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 2',
  },
  'license-2': {
    title: 'Money Transmitter License',
    subtitle: 'Multi-State Money Transmission Authorization',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'License Type', value: 'Money Transmitter' },
          { label: 'License Number', value: 'MTL-2024-045' },
          { label: 'Jurisdiction', value: 'Multi-State' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'States Covered', value: '15 states' },
          { label: 'Renewal Date', value: 'September 2025' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 3',
  },
  'license-3': {
    title: 'Payment Processing License',
    subtitle: 'Payment Processing Services Authorization',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'License Type', value: 'Payment Processing' },
          { label: 'License Number', value: 'PPL-2024-089' },
          { label: 'Issue Date', value: 'September 20, 2024' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'Valid Until', value: 'December 31, 2026' },
          { label: 'Processing Volume', value: 'Unlimited' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 2',
  },
  'license-4': {
    title: 'Cryptocurrency License - Singapore',
    subtitle: 'Digital Payment Token Services License',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'License Type', value: 'Crypto Services' },
          { label: 'License Number', value: 'CRYPTO-SG-2024' },
          { label: 'Jurisdiction', value: 'Singapore' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'Issued By', value: 'MAS Singapore' },
          { label: 'Service Type', value: 'DPT Services' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 4',
  },
  'license-5': {
    title: 'Banking License - Regional',
    subtitle: 'Regional Banking Services Authorization',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'License Type', value: 'Regional Banking' },
          { label: 'License Number', value: 'BL-REG-2024-012' },
          { label: 'Region', value: 'Asia Pacific' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'Countries', value: '8 countries' },
          { label: 'Services', value: 'Full Banking' },
          { label: 'Status', value: 'Active' },
        ],
      },
    ],
    footer: 'Page 1 of 5',
  },
  'license-6': {
    title: 'Securities Trading License',
    subtitle: 'Securities Trading Services Authorization',
    sections: [
      {
        title: 'License Information',
        content: [
          { label: 'License Type', value: 'Securities Trading' },
          { label: 'License Number', value: 'STL-2024-078' },
          { label: 'Issue Date', value: 'October 5, 2024' },
        ],
      },
      {
        title: 'License Details',
        content: [
          { label: 'Last Renewal', value: 'October 8, 2024' },
          { label: 'Trading Types', value: 'Equities, Bonds' },
          { label: 'Status', value: 'In Review' },
        ],
      },
    ],
    footer: 'Page 1 of 3',
  },
};

