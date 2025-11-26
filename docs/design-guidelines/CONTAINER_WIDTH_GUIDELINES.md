# 容器宽度规范指南

本文档定义了 VeriTrust MVP 项目中所有页面的容器宽度规范，确保文字排版正常显示，避免文字竖向排列问题。

## 容器宽度规则

### 1. 单列表单页面（如 Onboarding Flow 步骤页面）
- **最大宽度**: `672px` (max-w-2xl)
- **使用场景**: step1, step3-step9 等单列表单页面
- **实现方式**: 
  ```tsx
  <div className="w-full" style={{ maxWidth: '672px' }}>
    <Card>...</Card>
  </div>
  ```

### 2. 多列内容页面（如 Document Collection）
- **最大宽度**: `1024px` (max-w-5xl)
- **使用场景**: step2 等需要更多横向空间的内容页面
- **实现方式**:
  ```tsx
  <div className="w-full" style={{ maxWidth: '1024px', margin: '0 auto' }}>
    <Card>...</Card>
  </div>
  ```

### 3. 主页/仪表板页面
- **最大宽度**: `896px` (max-w-4xl)
- **使用场景**: 主页、仪表板等
- **实现方式**:
  ```tsx
  <div className="w-full" style={{ maxWidth: '896px' }}>
    ...
  </div>
  ```

### 4. 模态框
- **HelpModal**: `768px` (max-w-3xl), 最小宽度 `400px`
- **NotificationsModal**: `576px` (max-w-xl), 最小宽度 `400px`
- **SecurityModal**: `576px` (max-w-xl), 最小宽度 `400px`

## 关键 CSS 规则

### 所有容器必须包含：
```tsx
style={{ 
  width: '100%',
  maxWidth: '...px',  // 根据页面类型选择
  minWidth: '0',      // 关键：允许 flex 子元素收缩
  boxSizing: 'border-box'
}}
```

### 所有文本容器必须包含：
```tsx
style={{ 
  width: '100%',
  minWidth: '0'  // 关键：允许文字正常换行
}}
```

### Card 组件默认样式：
```tsx
style={{ 
  minWidth: '0', 
  width: '100%',
  maxWidth: '100%',
  boxSizing: 'border-box'
}}
```

## 开发检查清单

在开发新页面时，请确保：

- [ ] 外层容器设置了正确的 `maxWidth`
- [ ] 所有文本容器（`<p>`, `<div>` 等）都设置了 `width: '100%'` 和 `minWidth: '0'`
- [ ] Card 组件使用了默认样式（已自动应用）
- [ ] 所有 flex 容器中的文本元素都设置了 `minWidth: '0'`
- [ ] 测试文字是否正常横向显示，每行显示多个单词

## 常见问题

### 问题：文字竖向排列，每行只有一个单词
**原因**: 容器宽度太窄或缺少 `minWidth: '0'`
**解决**: 
1. 检查容器是否设置了正确的 `maxWidth`
2. 为所有文本容器添加 `style={{ width: '100%', minWidth: '0' }}`

### 问题：文字溢出容器
**原因**: 缺少 `boxSizing: 'border-box'`
**解决**: 为容器添加 `boxSizing: 'border-box'`

## 参考文件

- `app/(onboard)/step1/page.tsx` - 单列表单页面示例
- `app/(onboard)/step2/page.tsx` - 多列内容页面示例
- `app/page.tsx` - 主页示例
- `components/shared/Card.tsx` - Card 组件实现

