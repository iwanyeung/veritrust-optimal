# VeriTrust MVP - 快速开始指南

## 当前状态
✅ Step 1-3 已完成 | 🔄 Step 4-9 待开发

## 核心文件位置

### 页面组件
- `app/(onboard)/step1/page.tsx` - 司法管辖区选择
- `app/(onboard)/step2/page.tsx` - 文档收集
- `app/(onboard)/step3/page.tsx` - 文档审查和UBO识别

### 共享组件
- `components/shared/Card.tsx`
- `components/shared/Button.tsx`
- `components/shared/Navigation.tsx`

### 样式
- `app/globals.css` - 设计系统

## 开发规范

### 容器宽度
- 单列表单: `672px` (max-w-2xl)
- 多列内容: `1024px` (max-w-5xl)
- 两列布局: `1280px` (max-w-7xl)

### 文本容器必须包含
```tsx
style={{ width: '100%', minWidth: '0' }}
```

### 数据流
Step 1 → Step 2 → Step 3 → Step 4 (待开发)

数据通过 `localStorage` 传递：
- `selectedJurisdiction` (Step 1 → Step 2)
- `uploadedDocumentTypes`, `companyName`, etc. (Step 2 → Step 3)
- `ubos`, `confirmedDocInfo_*` (Step 3 → Step 4)

## 下一步
开发 Step 4: Interactive Ownership Structure

参考文件: `1 Onboard/4. interactive_ownership_structure.html`

