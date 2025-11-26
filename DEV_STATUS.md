# VeriTrust MVP - 开发状态文档

**最后更新**: 2025-11-21  
**当前进度**: Onboarding Flow Step 1-3 完成

---

## 项目概述

- **项目名称**: VeriTrust MVP
- **目标**: 轻量化 MVP，展示核心功能交互，用于投资人和潜在客户演示
- **技术栈**: Next.js 14+ (App Router), React 18+, Tailwind CSS, Headless UI
- **设计理念**: AI-first（自动填充 + 用户确认）

---

## 已完成功能

### ✅ Step 1: Jurisdiction Selection
- AI 司法管辖区检测（默认 Hong Kong）
- 手动选择下拉菜单（12个司法管辖区）
- 进度条显示（11%）
- 数据保存到 localStorage

### ✅ Step 2: Document Collection
- AI 自动从注册机构获取公司信息（12个司法管辖区支持）
- 文档上传（拖拽 + 点击，支持 PDF/图片）
- 许可证和合规性问卷（License, AML, Source of Funds/Wealth）
- 条件文档上传（根据问卷动态显示）
- 公司信息确认和编辑
- 隐私保护显示

### ✅ Step 3: Document Review & UBO Identification
- 文档查看器（缩放、文档切换）
- AI 提取信息显示和编辑
- 文档信息确认功能
- UBO 列表显示
- 警告提醒（证书过期、未确认文档）
- 所有文档确认后才能继续

### ✅ 共享组件
- Navigation（导航栏 + 3个模态框）
- Card, Button
- HelpModal, NotificationsModal, SecurityModal

### ✅ 布局和样式
- Root Layout（Inter 字体 + Material Symbols）
- Onboard Layout（包含 Navigation）
- Home Page（3个产品入口）
- globals.css（设计系统）

---

## 关键设计决策

### 容器宽度规范
- **Step 1**: `672px` (max-w-2xl)
- **Step 2**: `1024px` (max-w-5xl)
- **Step 3**: `1280px` (max-w-7xl)
- **主页**: `896px` (max-w-4xl)
- **模态框**: `400px-768px`

### 文本排版修复
- 所有容器: `width: '100%', minWidth: '0', boxSizing: 'border-box'`
- 所有文本元素: `width: '100%', minWidth: '0'`
- 避免文字竖向排列问题

### 数据存储
- `localStorage`: 持久化数据（jurisdiction, documents, company info, UBOs）
- `sessionStorage`: 会话状态（companyConfirmedInSession）

---

## 文件结构

```
veritrust-mvp/
├── app/
│   ├── layout.tsx                    # Root layout
│   ├── page.tsx                      # Home page
│   ├── globals.css                   # 全局样式
│   └── (onboard)/
│       ├── layout.tsx                # Onboard layout
│       ├── step1/page.tsx            # ✅ Step 1
│       ├── step2/page.tsx            # ✅ Step 2
│       └── step3/page.tsx            # ✅ Step 3
└── components/
    └── shared/
        ├── Card.tsx                  # ✅
        ├── Button.tsx                 # ✅
        ├── Navigation.tsx             # ✅
        ├── HelpModal.tsx              # ✅
        ├── NotificationsModal.tsx     # ✅
        └── SecurityModal.tsx          # ✅
```

---

## 下一步开发计划

### 🔄 待开发步骤
- **Step 4**: Interactive Ownership Structure
- **Step 5**: Business Profile Collection
- **Step 6**: UBO Document Upload & Liveness Invite
- **Step 7**: AI Due Diligence Questionnaire
- **Step 8**: Signatory Role Assignment & KYC
- **Step 9**: Onboarding Complete

### 📋 其他模块
- Compliance Dashboard（7个功能模块）
- TrustNet Hub（6个功能模块）
- AI 功能集成（OCR, LLM）

---

## 重要配置

### 设计系统颜色
```css
--color-primary: #00FF85
--color-background-dark: #0A0F1F
--color-card-dark: #10172B
--color-text-primary: #E0E0E0
--color-text-secondary: #A0A0A0
```

### 支持的司法管辖区
Hong Kong, Singapore, United Kingdom, United States, Australia, Canada, Germany, France, Japan, China, British Virgin Islands, Cayman Islands

---

## 已知问题和解决方案

### ✅ 已解决
1. **文字竖向排列**: 通过 `minWidth: '0'` 和正确的容器宽度解决
2. **默认司法管辖区**: 设置为 Hong Kong
3. **路由冲突**: 删除重复的 page.tsx 文件

### 📝 注意事项
- 所有文本容器必须设置 `minWidth: '0'` 避免文字排版问题
- 使用 `localStorage` 和 `sessionStorage` 进行状态管理
- 遵循容器宽度规范确保布局一致

---

## 快速参考

### 导航路由
- `/` - Home page
- `/step1` - Jurisdiction Selection
- `/step2` - Document Collection
- `/step3` - Document Review & UBO Identification

### 关键数据键（localStorage）
- `selectedJurisdiction`
- `uploadedDocuments`, `uploadedDocumentTypes`
- `companyName`, `companyCRN`, `companyRegDate`, `companyAddress`
- `licenseRequired`, `amlRequired`, `sourceOfFundsConsistent`
- `ubos`
- `confirmedDocInfo_{docId}`

---

**开发状态**: 进行中  
**当前阶段**: Onboarding Flow Step 1-3 完成，准备开发 Step 4

