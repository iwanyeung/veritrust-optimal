# VeriTrust MVP - Step 2 & Step 3 完整代码

**备份日期**: 2025年11月21日  
**补充文件**: 包含 Step 2 和 Step 3 的完整代码

---

## Step 2: Document Collection - 完整代码

**文件路径**: `app/(onboard)/step2/page.tsx`

> **注意**: 由于代码超过 1400 行，完整代码请直接查看项目文件 `app/(onboard)/step2/page.tsx`

**主要功能**:
1. AI 自动从注册机构获取公司信息（支持12个司法管辖区）
2. 文档上传功能（支持拖拽和点击上传）
3. 许可证和合规性问卷（License, AML, Source of Funds/Wealth）
4. 条件文档上传（根据问卷结果动态显示）
5. 公司信息确认和编辑功能
6. 隐私保护显示（地址和日期部分隐藏）

---

## Step 3: Document Review & UBO Identification - 完整代码

**文件路径**: `app/(onboard)/step3/page.tsx`

> **注意**: 由于代码超过 575 行，完整代码请直接查看项目文件 `app/(onboard)/step3/page.tsx`

**主要功能**:
1. 文档查看器（支持缩放、文档切换）
2. AI 提取的文档信息显示和编辑
3. 文档信息确认功能（保存到 localStorage）
4. UBO（最终受益人）列表显示
5. 警告和提醒信息（证书过期、未确认文档）
6. 所有文档确认后才能继续下一步

---

## 关键实现细节

### Step 2 数据流

1. **从 Step 1 获取司法管辖区**: `localStorage.getItem('selectedJurisdiction')`
2. **保存公司信息**: 
   - `companyName`, `companyCRN`, `companyRegDate`, `companyAddress`
   - 使用 `sessionStorage` 标记是否在当前会话中确认
3. **保存文档类型**: `uploadedDocumentTypes` (JSON 数组)
4. **保存合规性选择**: `licenseRequired`, `amlRequired`, `sourceOfFundsConsistent`
5. **导航到 Step 3**: `window.location.href = '/step3'`

### Step 3 数据流

1. **从 Step 2 获取文档类型**: `localStorage.getItem('uploadedDocumentTypes')`
2. **构建文档列表**: 根据上传的文档类型和合规性选择动态构建
3. **文档信息确认**: 每个文档的信息确认后保存到 `confirmedDocInfo_{docId}`
4. **验证所有文档**: 只有所有文档都确认后才能继续
5. **保存 UBO 数据**: `localStorage.setItem('ubos', JSON.stringify(ubos))`
6. **导航到 Step 4**: `window.location.href = '/step4'`

### 文档信息结构

每个文档的 AI 提取信息存储在 `documentInfo` 对象中：

```typescript
interface DocumentInfo {
  [key: string]: {
    title: string;
    fields: { label: string; value: string }[];
  };
}
```

支持的文档类型包括：
- `certificate`: Certificate of Incorporation
- `business-registration`: Business Registration Certificate
- `articles`: Articles of Association
- `nnc1`: Incorporation Form (NNC1)
- `license`: Business License
- `aml-policy`: AML/CTF Policy
- `source-of-funds-wealth`: Source of Funds & Source of Wealth
- `source-of-funds`: Source of Funds
- `source-of-wealth`: Source of Wealth
- 以及其他司法管辖区特定的文档类型

---

## 使用说明

1. **查看完整代码**: 请直接打开项目文件查看
2. **代码位置**: 
   - Step 2: `D:\VeriTrust\Product\Cursor VT\veritrust-mvp\app\(onboard)\step2\page.tsx`
   - Step 3: `D:\VeriTrust\Product\Cursor VT\veritrust-mvp\app\(onboard)\step3\page.tsx`
3. **代码行数**: 
   - Step 2: 约 1395 行
   - Step 3: 约 577 行

---

**备份完成时间**: 2025年11月21日

