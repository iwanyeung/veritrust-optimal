# VeriTrust 模态框设计规范 (Modal Design Guidelines)

## 概述

本规范定义了 VeriTrust 产品中所有模态框（Modal/Dialog）的设计标准，包括布局、尺寸、间距、响应式行为等，确保所有模态框都有一致的用户体验，避免尺寸失调和内容挤压问题。

**适用范围**: 所有产品模块（Onboarding Flow、Compliance Dashboard、TrustNet Hub）

---

## 核心原则

### 1. 防止内容挤压 (Prevent Content Squashing)
- ✅ 所有容器必须设置 `minWidth: '0'`
- ✅ 文字容器使用 `truncate` 或允许换行
- ✅ 使用 `flex-shrink-0` 固定关键元素

### 2. 横向优先布局 (Horizontal-First Layout)
- ✅ 内容尽可能横向排列
- ✅ 避免不必要的纵向堆叠
- ✅ 使用充足的横向间距 (`gap-4` 或更大)

### 3. 适当的容器宽度 (Appropriate Container Width)
- ✅ 根据内容选择合适的宽度
- ✅ 宽度足够显示所有内容而不溢出
- ✅ 使用Tailwind的max-w-*类

---

## 标准模态框结构

### 基础HTML结构

```tsx
{/* 遮罩层 */}
<div 
  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
  onClick={handleCloseModal}
>
  {/* 模态框容器 */}
  <div 
    className="bg-card-dark border border-border-dark rounded-xl shadow-2xl max-w-[SIZE] w-full max-h-[80vh] overflow-hidden flex flex-col"
    onClick={(e) => e.stopPropagation()}
  >
    {/* 头部 */}
    <div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
      <div className="flex-1" style={{ minWidth: '0' }}>
        <h3 className="text-lg font-bold text-text-primary mb-1" style={{ minWidth: '0' }}>
          Modal Title
        </h3>
        <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
          Subtitle or description
        </p>
      </div>
      <button
        onClick={handleCloseModal}
        className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
      >
        <span className="material-symbols-outlined">close</span>
      </button>
    </div>
    
    {/* 内容区域 */}
    <div className="flex-1 overflow-auto p-6">
      {/* 内容 */}
    </div>
    
    {/* 底部（可选） */}
    <div className="flex items-center justify-end gap-3 p-6 border-t border-border-dark">
      {/* 操作按钮 */}
    </div>
  </div>
</div>
```

---

## 模态框尺寸规范

### 宽度选择指南

| 用途 | 宽度类 | 实际宽度 | 适用场景 |
|------|--------|---------|---------|
| **小型** | `max-w-md` | 448px | 确认对话框、简单表单 |
| **中型** | `max-w-lg` | 512px | 单列表单、通知列表 |
| **中大型** | `max-w-2xl` | 672px | 详情查看、文档列表 |
| **大型** | `max-w-3xl` | 768px | 多列表单、角色选择 |
| **超大型** | `max-w-4xl` | 896px | 文件预览、复杂表格 |
| **全屏型** | `max-w-6xl` | 1152px | PDF查看器、大型编辑器 |

### 高度规范

```tsx
// 标准高度：最大80vh，支持滚动
max-h-[80vh]

// 大内容：最大90vh
max-h-[90vh]

// 固定高度（少用）
h-[600px]
```

---

## 头部设计规范

### 标准头部布局

```tsx
<div className="flex items-center justify-between gap-6 p-6 border-b border-border-dark">
  {/* 左侧：标题区域 */}
  <div className="flex-1" style={{ minWidth: '0' }}>
    <h3 className="text-lg font-bold text-text-primary mb-1" style={{ minWidth: '0' }}>
      Modal Title
    </h3>
    <p className="text-sm text-text-secondary truncate" style={{ minWidth: '0' }}>
      Subtitle text that might be long
    </p>
  </div>
  
  {/* 右侧：关闭按钮 */}
  <button
    onClick={handleClose}
    className="flex-shrink-0 text-text-secondary hover:text-text-primary transition-colors p-1"
  >
    <span className="material-symbols-outlined">close</span>
  </button>
</div>
```

### 头部设计要点

1. **必须使用 `gap-6`** (24px间距)
   - 防止标题和关闭按钮挤在一起

2. **标题容器必须设置**:
   ```tsx
   className="flex-1"
   style={{ minWidth: '0' }}
   ```

3. **副标题必须设置**:
   ```tsx
   className="truncate"
   style={{ minWidth: '0' }}
   ```

4. **关闭按钮必须设置**:
   ```tsx
   className="flex-shrink-0 p-1"
   ```

---

## 内容区域设计规范

### 列表项横向布局

#### ❌ 错误示例（会被挤压成竖向）

```tsx
<div className="flex items-center justify-between p-4">
  <div className="flex-1">
    <div className="flex items-center gap-3">
      <span>Icon</span>
      <h4>Title</h4>
    </div>
    <p>Description</p>
  </div>
  <div>
    <button>Action</button>
  </div>
</div>
```

#### ✅ 正确示例（完全横向布局）

```tsx
<div 
  className="flex items-center justify-between gap-4 p-4"
  style={{ minWidth: '0' }}
>
  {/* 左侧：内容区域 */}
  <div className="flex items-center gap-4 flex-1" style={{ minWidth: '0' }}>
    {/* 图标 - 固定不缩小 */}
    <div className="w-10 h-10 flex-shrink-0">
      <span className="material-symbols-outlined">icon</span>
    </div>
    
    {/* 标题 - 固定宽度 */}
    <div className="w-48 flex-shrink-0">
      <h4 className="font-semibold text-sm truncate">Title</h4>
    </div>
    
    {/* 描述 - 自适应 */}
    <div className="flex-1" style={{ minWidth: '0' }}>
      <p className="text-xs text-text-secondary truncate">Description text</p>
    </div>
  </div>
  
  {/* 右侧：操作按钮 */}
  <div className="flex items-center gap-3 flex-shrink-0">
    <button className="whitespace-nowrap">Action</button>
  </div>
</div>
```

### 关键CSS属性

```tsx
// 主容器
style={{ minWidth: '0' }}           // 必须！允许内容收缩
className="flex items-center"       // 横向对齐

// 图标/固定元素
className="flex-shrink-0"          // 防止被压缩

// 文字容器
style={{ minWidth: '0' }}           // 必须！
className="truncate"                // 文字过长显示省略号

// 按钮
className="whitespace-nowrap"      // 文字不换行
className="flex-shrink-0"          // 防止被压缩
```

---

## 常见模态框类型

### 1. 确认对话框 (Confirmation Dialog)

```tsx
// 尺寸：max-w-md (448px)
<div className="max-w-md w-full">
  <div className="flex items-center justify-between gap-6 p-6 border-b">
    <h3>Confirm Action</h3>
    <button>×</button>
  </div>
  <div className="p-6">
    <p>Are you sure you want to proceed?</p>
  </div>
  <div className="flex justify-end gap-3 p-6 border-t">
    <button>Cancel</button>
    <button>Confirm</button>
  </div>
</div>
```

### 2. 表单模态框 (Form Modal)

```tsx
// 尺寸：max-w-2xl (672px)
<div className="max-w-2xl w-full">
  <div className="flex items-center justify-between gap-6 p-6 border-b">
    <div className="flex-1" style={{ minWidth: '0' }}>
      <h3 style={{ minWidth: '0' }}>Form Title</h3>
    </div>
    <button className="flex-shrink-0">×</button>
  </div>
  <div className="p-6">
    {/* 表单内容 */}
  </div>
  <div className="flex justify-end gap-3 p-6 border-t">
    <button>Cancel</button>
    <button>Submit</button>
  </div>
</div>
```

### 3. 选择器模态框 (Selector Modal)

```tsx
// 尺寸：max-w-4xl (896px) - 角色选择等
<div className="max-w-4xl w-full">
  <div className="flex items-center justify-between gap-6 p-6 border-b">
    <div className="flex-1" style={{ minWidth: '0' }}>
      <h3 style={{ minWidth: '0' }}>Select Role</h3>
      <p className="truncate" style={{ minWidth: '0' }}>Current: Director</p>
    </div>
    <button className="flex-shrink-0">×</button>
  </div>
  
  <div className="p-6">
    <div className="grid grid-cols-1 gap-3">
      {items.map(item => (
        <button
          key={item.id}
          className="flex items-center justify-between gap-4 p-4 w-full"
          style={{ minWidth: '0' }}
        >
          {/* 横向布局内容 */}
        </button>
      ))}
    </div>
  </div>
</div>
```

### 4. 文档查看器 (Document Viewer)

```tsx
// 尺寸：max-w-4xl 或 max-w-6xl
<div className="max-w-4xl w-full max-h-[90vh]">
  <div className="flex items-center justify-between gap-6 p-6 border-b">
    <div className="flex-1" style={{ minWidth: '0' }}>
      <h3 className="truncate" style={{ minWidth: '0' }}>Document Name</h3>
      <p className="truncate" style={{ minWidth: '0' }}>Signatory: John Doe</p>
    </div>
    <button className="flex-shrink-0">×</button>
  </div>
  
  <div className="flex-1 overflow-auto p-6">
    <iframe src="/document.pdf" className="w-full h-full min-h-[500px]" />
  </div>
  
  <div className="flex justify-between p-6 border-t">
    <button>Download</button>
    <button>Send</button>
  </div>
</div>
```

---

## 响应式设计

### 移动端适配

```tsx
// 外层容器添加padding
<div className="fixed inset-0 ... flex items-center justify-center p-4">
  {/* p-4 确保模态框边缘有16px间距 */}
  
  <div className="max-w-4xl w-full">
    {/* 移动端会自动收缩到屏幕宽度减去32px */}
  </div>
</div>
```

### 高度处理

```tsx
// 标准：最大80vh，内容区滚动
<div className="max-h-[80vh] overflow-hidden flex flex-col">
  <div className="flex-shrink-0">Header</div>
  <div className="flex-1 overflow-auto">Content</div>
  <div className="flex-shrink-0">Footer</div>
</div>
```

---

## 颜色和样式规范

### 背景和边框

```tsx
// 遮罩层
className="bg-black/50 backdrop-blur-sm"

// 模态框容器
className="bg-card-dark border border-border-dark"

// 头部和底部分隔线
className="border-b border-border-dark"
className="border-t border-border-dark"
```

### 圆角和阴影

```tsx
// 模态框
className="rounded-xl shadow-2xl"

// 内部卡片/按钮
className="rounded-lg"
```

### 内边距

```tsx
// 头部和底部
className="p-6"

// 内容区域
className="p-6"

// 小型模态框
className="p-4"
```

---

## 交互行为规范

### 关闭模态框

```tsx
// 1. 点击遮罩层关闭
<div onClick={handleClose}>
  <div onClick={(e) => e.stopPropagation()}>
    {/* 模态框内容 */}
  </div>
</div>

// 2. 点击关闭按钮
<button onClick={handleClose}>×</button>

// 3. ESC键关闭（可选）
useEffect(() => {
  const handleEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') handleClose();
  };
  window.addEventListener('keydown', handleEsc);
  return () => window.removeEventListener('keydown', handleEsc);
}, []);
```

### 动画效果（可选）

```tsx
// Framer Motion示例
<motion.div
  initial={{ opacity: 0, scale: 0.95 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.95 }}
  transition={{ duration: 0.2 }}
>
  {/* 模态框内容 */}
</motion.div>
```

---

## 常见问题和解决方案

### 问题1: 文字被挤压成竖向排列

**原因**: 
- 没有设置 `minWidth: '0'`
- 父容器宽度不足

**解决方案**:
```tsx
// ❌ 错误
<div className="flex-1">
  <h4>Long Title Text</h4>
</div>

// ✅ 正确
<div className="flex-1" style={{ minWidth: '0' }}>
  <h4 className="truncate" style={{ minWidth: '0' }}>
    Long Title Text
  </h4>
</div>
```

### 问题2: 按钮被压缩变形

**原因**:
- 没有设置 `flex-shrink-0`
- 没有设置 `whitespace-nowrap`

**解决方案**:
```tsx
// ❌ 错误
<button>Action Button</button>

// ✅ 正确
<button className="flex-shrink-0 whitespace-nowrap">
  Action Button
</button>
```

### 问题3: 标题和关闭按钮挤在一起

**原因**:
- 间距不足（gap太小）

**解决方案**:
```tsx
// ❌ 错误
<div className="flex justify-between p-6">

// ✅ 正确
<div className="flex items-center justify-between gap-6 p-6">
```

### 问题4: 模态框内容溢出

**原因**:
- 模态框宽度不够
- 内容没有设置overflow

**解决方案**:
```tsx
// 1. 增加模态框宽度
className="max-w-3xl"  →  className="max-w-4xl"

// 2. 内容区域设置滚动
<div className="flex-1 overflow-auto p-6">
  {/* 内容 */}
</div>
```

---

## 检查清单 (Checklist)

在创建模态框时，请确保：

### 基础结构
- [ ] 遮罩层使用 `fixed inset-0 bg-black/50 backdrop-blur-sm z-50`
- [ ] 模态框容器使用 `max-w-[SIZE] w-full`
- [ ] 模态框容器使用 `flex flex-col`
- [ ] 点击遮罩层可关闭（使用 `stopPropagation`）

### 头部
- [ ] 使用 `gap-6` 分隔标题和关闭按钮
- [ ] 标题容器设置 `flex-1` 和 `minWidth: '0'`
- [ ] 副标题设置 `truncate` 和 `minWidth: '0'`
- [ ] 关闭按钮设置 `flex-shrink-0`

### 内容区域
- [ ] 列表项使用横向布局
- [ ] 所有容器设置 `minWidth: '0'`
- [ ] 图标和按钮设置 `flex-shrink-0`
- [ ] 文字设置 `truncate` 或允许换行
- [ ] 内容可滚动（`overflow-auto`）

### 样式
- [ ] 使用正确的颜色变量
- [ ] 圆角 `rounded-xl` (模态框) / `rounded-lg` (内部元素)
- [ ] 阴影 `shadow-2xl`
- [ ] 边框 `border border-border-dark`

### 交互
- [ ] 关闭按钮功能正常
- [ ] 点击外部可关闭
- [ ] ESC键关闭（可选）
- [ ] 按钮有hover效果

---

## 禁止事项

### ❌ 严格禁止

1. **不要省略 `minWidth: '0'`**
   - 这是防止内容挤压的关键

2. **不要在模态框内使用固定宽度的绝对值**
   ```tsx
   // ❌ 错误
   <div style={{ width: '600px' }}>
   
   // ✅ 正确
   <div className="flex-1" style={{ minWidth: '0' }}>
   ```

3. **不要使用过小的gap值**
   ```tsx
   // ❌ 错误
   gap-2  // 8px太小
   
   // ✅ 正确
   gap-4  // 16px
   gap-6  // 24px（推荐用于头部）
   ```

4. **不要忽略flex-shrink-0**
   - 所有固定元素（图标、按钮）都必须设置

5. **不要使用过窄的模态框**
   - 最小使用 `max-w-md` (448px)
   - 有列表内容的使用 `max-w-3xl` (768px) 或更大

---

## 示例参考

### 实际应用示例

| 页面/功能 | 模态框类型 | 宽度 | 参考文件 |
|-----------|-----------|------|---------|
| Step 8 - KYC邀请 | 确认对话框 | max-w-md | step8/page.tsx |
| Step 8 - 文档预览 | 文档查看器 | max-w-4xl | step8/page.tsx |
| Step 8 - 全部文档 | 列表查看 | max-w-4xl | step8/page.tsx |
| Step 8 - 角色选择 | 选择器 | max-w-4xl | step8/page.tsx |

---

## 更新日志

- **v1.0** (2025-11-26): 初始版本，基于Step 8开发经验总结
  - 定义基础模态框结构
  - 规范头部、内容、底部布局
  - 解决常见尺寸失调问题
  - 提供完整示例和检查清单

---

**维护者**: VeriTrust产品团队  
**适用范围**: 所有VeriTrust产品模块  
**优先级**: 🔴 高优先级 - 必须严格遵守

