import { CorporateApplicantDetails } from './types';
import { generateAISummary } from './generateAISummary';

// 动态导入 jsPDF（仅在客户端使用）
let jsPDF: any = null;

if (typeof window !== 'undefined') {
  import('jspdf').then((module) => {
    jsPDF = module.default;
  });
}

export async function exportApplicantReport(applicant: CorporateApplicantDetails) {
  // 动态导入 jsPDF
  const { default: jsPDF } = await import('jspdf');
  
  const doc = new jsPDF();
  
  // 生成 AI 总结
  const aiSummary = applicant.aiSummary?.summary || generateAISummary(applicant);
  
  // 标题
  doc.setFontSize(20);
  doc.text('Compliance Review Report', 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
  doc.setTextColor(0, 0, 0);
  
  let yPosition = 45;
  
  // AI 综合总结部分
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Executive Summary', 20, yPosition);
  yPosition += 8;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  
  // 添加背景框
  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(20, yPosition - 5, 170, 50, 3, 3, 'FD');
  
  // 分割文本以适应页面宽度
  const summaryLines = doc.splitTextToSize(aiSummary, 165);
  doc.text(summaryLines, 25, yPosition);
  yPosition += summaryLines.length * 5 + 15;
  
  // 关键发现
  if (applicant.aiSummary?.keyFindings && applicant.aiSummary.keyFindings.length > 0) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Key Findings:', 20, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    applicant.aiSummary.keyFindings.forEach((finding) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      const findingLines = doc.splitTextToSize(`• ${finding}`, 165);
      doc.text(findingLines, 25, yPosition);
      yPosition += findingLines.length * 5 + 2;
    });
    yPosition += 5;
  }
  
  // 推荐结论
  if (applicant.aiSummary?.recommendation) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Recommendation:', 20, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    const recLines = doc.splitTextToSize(applicant.aiSummary.recommendation, 165);
    doc.text(recLines, 25, yPosition);
    yPosition += recLines.length * 5 + 10;
  }
  
  // 分隔线
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosition, 190, yPosition);
  yPosition += 10;
  
  // 数据库检查结果摘要
  if (applicant.databaseChecks) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Database Screening Results', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Sanctions Check: ${applicant.databaseChecks.sanctionsCheck.status}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Adverse Media Check: ${applicant.databaseChecks.adverseMediaCheck.status}`, 20, yPosition);
    yPosition += 7;
    doc.text(`PEP Check: ${applicant.databaseChecks.pepCheck.status}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Last Checked: ${new Date(applicant.databaseChecks.lastChecked).toLocaleString()}`, 20, yPosition);
    yPosition += 10;
  }
  
  // 材料审核结果摘要
  if (applicant.materialReview) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Material Review Summary', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Documents Verified: ${applicant.materialReview.documentsVerified} / ${applicant.materialReview.documentsTotal}`,
      20,
      yPosition
    );
    yPosition += 7;
    doc.text(`Completeness: ${applicant.materialReview.completeness}`, 20, yPosition);
    yPosition += 10;
  }
  
  // 公司基本信息
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Company Information', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Company Name: ${applicant.companyName}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Company ID: ${applicant.companyId}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Registration Number: ${applicant.registrationNumber}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Jurisdiction: ${applicant.jurisdiction}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Status: ${applicant.status}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Risk Level: ${applicant.riskLevel} (Score: ${applicant.riskScore})`, 20, yPosition);
  yPosition += 10;
  
  // 审核意见
  if (applicant.reviewComments) {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Review Comments', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Reviewer: ${applicant.reviewComments.reviewer}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Review Date: ${applicant.reviewComments.reviewDate}`, 20, yPosition);
    yPosition += 7;
    doc.text(`Decision: ${applicant.reviewComments.decision}`, 20, yPosition);
    yPosition += 7;
    
    const comments = doc.splitTextToSize(
      `Comments: ${applicant.reviewComments.comments}`,
      170
    );
    doc.text(comments, 20, yPosition);
    yPosition += comments.length * 5 + 10;
  }
  
  // 股东信息
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 20;
  }
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Shareholders', 20, yPosition);
  yPosition += 10;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  applicant.shareholders.forEach((shareholder, index) => {
    if (yPosition > 270) {
      doc.addPage();
      yPosition = 20;
    }
    doc.text(
      `${index + 1}. ${shareholder.name} - ${shareholder.percentage}% (${shareholder.kycStatus})`,
      20,
      yPosition
    );
    yPosition += 7;
  });
  
  // 保存文件
  const fileName = `${applicant.companyName.replace(/[^a-z0-9]/gi, '_')}_Report_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}

