# 文件预览交互设计规范

## 概述

本文档定义了 VeriTrust 产品中文件预览功能的统一交互设计规范。所有涉及文件上传和预览的功能都必须遵循此规范，以确保用户体验的一致性。

**适用范围**: 所有产品模块（Onboarding Flow、Compliance Dashboard、TrustNet Hub）

**最后更新**: 2024年

---

## 1. 文件列表中的文件名交互效果

### 1.1 基本样式

当文件上传成功后，在文件清单中显示的文件名必须具有以下交互效果：

```tsx
<span 
  className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
  onClick={() => viewFile(file)}
>
  {fileName}
</span>
```

### 1.2 样式类说明

- **`text-sm`**: 字体大小为 14px
- **`text-text-primary`**: 默认文字颜色为 `#E0E0E0`
- **`truncate`**: 文本过长时显示省略号
- **`cursor-pointer`**: 鼠标悬停时显示手型指针
- **`hover:text-primary`**: 悬停时文字颜色变为 Primary 色（`#00FF85`）
- **`hover:underline`**: 悬停时显示下划线
- **`transition-colors`**: 颜色变化有平滑过渡效果（默认 200ms）

### 1.3 交互行为

1. **默认状态**: 
   - 文件名显示为 `text-text-primary` 颜色
   - 无下划线
   - 鼠标指针为默认箭头

2. **悬停状态**:
   - 文件名颜色变为 Primary 色（`#00FF85`）
   - 显示下划线
   - 鼠标指针变为手型（`cursor-pointer`）
   - 颜色变化有平滑过渡动画

3. **点击行为**:
   - 点击文件名打开文件预览模态框
   - 必须调用 `viewFile(file)` 函数

### 1.4 实现示例

```tsx
// ✅ 正确实现
{isUploaded && uploadedFile && (
  <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
    <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
      <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
        description
      </span>
      <span 
        className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
        onClick={() => viewFile(uploadedFile)}
      >
        {uploadedFile.name}
      </span>
      <span className="text-xs text-text-secondary whitespace-nowrap">
        ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
      </span>
    </div>
    <button
      onClick={(e) => {
        e.stopPropagation();
        removeFile(docType);
      }}
      className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
    >
      <span className="material-symbols-outlined">close</span>
    </button>
  </div>
)}

// ❌ 错误实现 - 整个容器有 hover 效果
<div 
  className="flex items-center gap-3 flex-1 cursor-pointer hover:opacity-80"
  onClick={() => viewFile(uploadedFile)}
>
  <span className="text-sm text-text-primary truncate">{uploadedFile.name}</span>
</div>
```

---

## 2. 文件预览模态框设计

### 2.1 模态框结构

文件预览模态框必须包含以下部分：

1. **遮罩层**: 半透明黑色背景，点击可关闭
2. **模态框容器**: 居中显示，最大宽度 5xl，最大高度 90vh
3. **头部区域**: 显示文件名、文件大小、关闭按钮
4. **预览内容区域**: 根据文件类型显示不同的预览方式

### 2.2 模态框样式

```tsx
{showFilePreview && previewFile && (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
    <div className="bg-card-dark rounded-lg border border-border-dark max-w-5xl w-full max-h-[90vh] flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-border-dark">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="material-symbols-outlined text-text-secondary">description</span>
          <h3 className="text-lg font-semibold text-text-primary truncate">{previewFile.name}</h3>
          <span className="text-xs text-text-secondary whitespace-nowrap">
            ({(previewFile.size / 1024 / 1024).toFixed(2)} MB)
          </span>
        </div>
        <button
          onClick={() => {
            setShowFilePreview(false);
            setPreviewFile(null);
          }}
          className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0 ml-4"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>
      </div>
      
      {/* 预览内容 */}
      <div className="flex-1 overflow-auto p-4">
        {/* 根据文件类型显示不同预览 */}
      </div>
    </div>
  </div>
)}
```

### 2.3 预览内容类型

#### 2.3.1 图片文件预览

```tsx
{previewFile.type.startsWith('image/') ? (
  <div className="flex items-center justify-center min-h-[400px]">
    <img 
      src={URL.createObjectURL(previewFile)} 
      alt={previewFile.name}
      className="max-w-full max-h-[70vh] object-contain"
    />
  </div>
) : ...}
```

**要求**:
- 图片居中显示
- 最大高度为 70vh，保持宽高比
- 使用 `object-contain` 确保完整显示

#### 2.3.2 PDF 文件预览

```tsx
{previewFile.type === 'application/pdf' ? (
  <div className="w-full h-full min-h-[600px]">
    <iframe
      src={URL.createObjectURL(previewFile)}
      className="w-full h-full min-h-[600px] border-0 rounded-lg"
      title={previewFile.name}
    />
  </div>
) : ...}
```

**要求**:
- 使用 iframe 嵌入 PDF
- 最小高度 600px
- 无边框，圆角 8px

#### 2.3.3 其他文件类型

```tsx
{/* 其他文件类型 - 显示下载选项 */}
<div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
  <span className="material-symbols-outlined text-6xl text-text-secondary">description</span>
  <p className="text-text-secondary">Preview not available for this file type</p>
  <a
    href={URL.createObjectURL(previewFile)}
    download={previewFile.name}
    className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
  >
    Download File
  </a>
</div>
```

**要求**:
- 显示文件图标
- 提示预览不可用
- 提供下载按钮（Primary 色）

---

## 3. 状态管理

### 3.1 必需的状态变量

```tsx
const [showFilePreview, setShowFilePreview] = useState<boolean>(false);
const [previewFile, setPreviewFile] = useState<File | null>(null);
```

### 3.2 查看文件函数

```tsx
const viewFile = (file: File) => {
  setPreviewFile(file);
  setShowFilePreview(true);
};
```

### 3.3 关闭预览函数

```tsx
const closePreview = () => {
  setShowFilePreview(false);
  setPreviewFile(null);
};
```

---

## 4. 文件大小显示格式

### 4.1 格式要求

文件大小必须显示为 MB 单位，保留 2 位小数：

```tsx
<span className="text-xs text-text-secondary whitespace-nowrap">
  ({(file.size / 1024 / 1024).toFixed(2)} MB)
</span>
```

### 4.2 显示位置

- 文件列表中：显示在文件名右侧
- 预览模态框头部：显示在文件名右侧

---

## 5. 文件图标

### 5.1 图标使用

所有文件显示必须使用 Material Symbols 的 `description` 图标：

```tsx
<span className="material-symbols-outlined text-text-secondary flex-shrink-0">
  description
</span>
```

### 5.2 图标样式

- 颜色: `text-text-secondary` (`#A0A0A0`)
- 大小: 默认大小（24px）
- 位置: 文件名左侧，间距 `gap-3` (12px)

---

## 6. 完整实现示例

### 6.1 文件列表项完整代码

```tsx
{isUploaded && uploadedFile && (
  <div className="flex items-center justify-between p-3 rounded-lg bg-card-dark border border-border-dark">
    <div className="flex items-center gap-3 flex-1" style={{ minWidth: '0' }}>
      <span className="material-symbols-outlined text-text-secondary flex-shrink-0">
        description
      </span>
      <span 
        className="text-sm text-text-primary truncate cursor-pointer hover:text-primary hover:underline transition-colors"
        onClick={() => viewFile(uploadedFile)}
      >
        {uploadedFile.name}
      </span>
      <span className="text-xs text-text-secondary whitespace-nowrap">
        ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
      </span>
    </div>
    <button
      onClick={(e) => {
        e.stopPropagation();
        removeFile(docType);
      }}
      className="text-text-secondary hover:text-alert transition-colors flex-shrink-0"
    >
      <span className="material-symbols-outlined">close</span>
    </button>
  </div>
)}
```

### 6.2 文件预览模态框完整代码

```tsx
{showFilePreview && previewFile && (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
    <div className="bg-card-dark rounded-lg border border-border-dark max-w-5xl w-full max-h-[90vh] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border-dark">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="material-symbols-outlined text-text-secondary">description</span>
          <h3 className="text-lg font-semibold text-text-primary truncate">{previewFile.name}</h3>
          <span className="text-xs text-text-secondary whitespace-nowrap">
            ({(previewFile.size / 1024 / 1024).toFixed(2)} MB)
          </span>
        </div>
        <button
          onClick={() => {
            setShowFilePreview(false);
            setPreviewFile(null);
          }}
          className="text-text-secondary hover:text-text-primary transition-colors flex-shrink-0 ml-4"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>
      </div>
      
      {/* Preview Content */}
      <div className="flex-1 overflow-auto p-4">
        {previewFile.type.startsWith('image/') ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <img 
              src={URL.createObjectURL(previewFile)} 
              alt={previewFile.name}
              className="max-w-full max-h-[70vh] object-contain"
            />
          </div>
        ) : previewFile.type === 'application/pdf' ? (
          <div className="w-full h-full min-h-[600px]">
            <iframe
              src={URL.createObjectURL(previewFile)}
              className="w-full h-full min-h-[600px] border-0 rounded-lg"
              title={previewFile.name}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <span className="material-symbols-outlined text-6xl text-text-secondary">description</span>
            <p className="text-text-secondary">Preview not available for this file type</p>
            <a
              href={URL.createObjectURL(previewFile)}
              download={previewFile.name}
              className="px-4 py-2 rounded-lg bg-primary text-background-dark hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              Download File
            </a>
          </div>
        )}
      </div>
    </div>
  </div>
)}
```

---

## 7. 禁止事项

### ❌ 禁止的做法

1. **禁止在整个容器上添加 hover 效果**
   ```tsx
   // ❌ 错误
   <div className="cursor-pointer hover:opacity-80" onClick={...}>
     <span>{fileName}</span>
   </div>
   ```

2. **禁止文件名没有交互效果**
   ```tsx
   // ❌ 错误
   <span className="text-sm text-text-primary truncate">{fileName}</span>
   ```

3. **禁止使用不同的颜色或样式**
   ```tsx
   // ❌ 错误 - 使用了不同的颜色
   <span className="hover:text-blue-500">{fileName}</span>
   ```

4. **禁止缺少过渡动画**
   ```tsx
   // ❌ 错误 - 缺少 transition-colors
   <span className="hover:text-primary">{fileName}</span>
   ```

---

## 8. 检查清单

在实现文件预览功能时，请确保：

- [ ] 文件名使用 `cursor-pointer hover:text-primary hover:underline transition-colors` 样式
- [ ] 点击文件名打开预览模态框
- [ ] 预览模态框有遮罩层和关闭按钮
- [ ] 支持图片、PDF 和其他文件类型的预览
- [ ] 文件大小显示为 MB 格式，保留 2 位小数
- [ ] 使用 Material Symbols 的 `description` 图标
- [ ] 所有交互都有平滑的过渡动画
- [ ] 关闭按钮使用 `e.stopPropagation()` 防止触发文件名点击

---

## 9. 相关文件

- **实现参考**: 
  - `app/(onboard)/step2/page.tsx` (第 1256-1278 行)
  - `app/(onboard)/step3/page.tsx` (第 1432-1456 行)
- **设计系统**: `veritrust.cursorrules`
- **其他设计规范**: `docs/design-guidelines/`

---

## 10. 更新记录

- **2024年**: 初始版本创建
  - 定义了文件名交互效果规范
  - 定义了文件预览模态框规范
  - 提供了完整实现示例

---

**维护者**: VeriTrust 产品团队  
**审核状态**: 已审核  
**生效日期**: 立即生效

