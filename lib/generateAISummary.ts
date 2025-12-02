import { CorporateApplicantDetails } from './types';

export function generateAISummary(applicant: CorporateApplicantDetails): string {
  const { databaseChecks, materialReview, reviewComments, aiRecommendation, riskLevel, riskScore } = applicant;
  
  let summary = '';
  
  // 开头总结
  summary += `This compliance review report for ${applicant.companyName} (${applicant.companyId}) `;
  summary += `presents a comprehensive assessment combining AI-powered material review, database screening, `;
  summary += `and manual review processes. `;
  
  // 材料审核结果
  if (materialReview) {
    summary += `Material review indicates ${materialReview.documentsVerified} of ${materialReview.documentsTotal} `;
    summary += `documents have been verified, with a ${materialReview.completeness.toLowerCase()} documentation status. `;
    if (materialReview.issues && materialReview.issues.length > 0) {
      summary += `Issues identified during review: ${materialReview.issues.join('; ')}. `;
    }
  }
  
  // 数据库检查结果
  if (databaseChecks) {
    const checks = [];
    if (databaseChecks.sanctionsCheck.status === 'Clear') {
      checks.push('sanctions screening returned no matches');
    } else {
      checks.push(`sanctions screening identified matches: ${databaseChecks.sanctionsCheck.details || 'details not available'}`);
    }
    
    if (databaseChecks.adverseMediaCheck.status === 'Clear') {
      checks.push('adverse media screening returned no matches');
    } else {
      checks.push(`adverse media screening identified concerns: ${databaseChecks.adverseMediaCheck.details || 'details not available'}`);
    }
    
    if (databaseChecks.pepCheck.status === 'Clear') {
      checks.push('PEP screening returned no matches');
    } else {
      checks.push(`PEP screening identified: ${databaseChecks.pepCheck.details || 'details not available'}`);
    }
    
    summary += `Database screening results: ${checks.join('; ')}. `;
  }
  
  // AI 推荐
  if (aiRecommendation) {
    summary += `AI analysis recommends ${aiRecommendation.action} with ${Math.round(aiRecommendation.confidence * 100)}% confidence. `;
  }
  
  // 人工审核意见
  if (reviewComments) {
    summary += `Manual review by ${reviewComments.reviewer} on ${reviewComments.reviewDate} resulted in a `;
    summary += `${reviewComments.decision.toLowerCase()} decision. `;
    summary += `Reviewer comments: ${reviewComments.comments} `;
  }
  
  // 风险评估
  summary += `Overall risk assessment: ${riskLevel} risk level with a risk score of ${riskScore}. `;
  
  // 综合结论
  if (applicant.status === 'Approved') {
    summary += `Based on the comprehensive review of materials, database screening, and manual assessment, `;
    summary += `this application has been approved and meets all compliance requirements.`;
  } else if (applicant.status === 'Rejected') {
    summary += `Based on the comprehensive review, this application has been rejected due to compliance `;
    summary += `concerns identified through material review, database screening, or manual assessment.`;
  }
  
  return summary;
}

