# Vercel 部署指南

## 当前配置

- **项目路径**: `Product/Cursor-VT/veritrust-mvp`
- **框架**: Next.js 16.0.3
- **构建命令**: `npm run build` (自动检测)
- **输出目录**: `.next` (自动检测)

## 必须在 Vercel Dashboard 中完成的配置

### ⚠️ 关键步骤：设置 Root Directory

1. **登录 Vercel Dashboard**
   - 访问 https://vercel.com
   - 登录你的账号

2. **进入项目设置**
   - 打开项目 `veri-trust-mvp`
   - 点击 **Settings**

3. **设置 Root Directory**（必需）
   - 在 **General** 部分找到 **Root Directory**
   - 点击 **Edit**
   - 输入：`Product/Cursor-VT/veritrust-mvp`
   - 点击 **Save**

   ⚠️ **重要**: 如果不设置 Root Directory，Vercel 会在仓库根目录查找 `package.json`，导致 404 错误。

4. **验证 Git 连接**
   - 在 **Settings > Git** 中
   - 确保已连接到 GitHub 仓库：`iwanyeung/VeriTrust-MVP`
   - 确保分支设置为：`main`
   - 如果显示错误，点击 **Change Source** 重新连接

5. **检查构建设置**
   - 在 **Settings > General** 中
   - **Framework Preset**: 应显示 `Next.js`（自动检测）
   - **Build Command**: 应显示 `npm run build`（自动检测）
   - **Output Directory**: 应显示 `.next`（自动检测）
   - **Install Command**: 应显示 `npm install`（自动检测）

## 部署流程

### 自动部署
- 每次推送到 `main` 分支，Vercel 会自动触发部署
- 确保 Root Directory 已正确设置

### 手动部署
1. 进入 **Deployments** 页面
2. 点击 **Redeploy**
3. 选择 **Production** 环境
4. 点击 **Redeploy**

## 验证部署

部署成功后，访问你的域名：
- 默认域名：`veri-trust-mvp.vercel.app`
- 或自定义域名

应该能看到：
- ✅ 主页（Welcome to VeriTrust）
- ✅ 可以访问 `/step1` 到 `/step9`（Onboard 产品）
- ✅ 可以访问 `/compliance`（Compliance Dashboard）
- ✅ 可以访问 `/compliance/documents`（Documents Management）
- ✅ 可以访问 `/compliance/team-roles`（Team Roles Management）
- ✅ 可以访问 `/compliance/database`（Compliance Database）
- ✅ 可以访问 `/compliance/workflow`（Workflow Builder）
- ✅ 可以访问 `/compliance/applicants`（Applicants Management）
- ✅ 可以访问 `/compliance/e-signature`（e-Signature）
- ✅ 不再出现 404 错误

## 常见问题排查

### 问题 1: 404 NOT_FOUND
**原因**: Root Directory 未设置或设置错误
**解决**: 
1. 在 Vercel Dashboard 中设置 Root Directory 为 `Product/Cursor-VT/veritrust-mvp`
2. 保存后重新部署

### 问题 2: Serverless Function 名称包含空格错误
**错误信息**: `A Serverless Function has an invalid name: "'Product/Cursor-VT/veritrust-mvp/___next_launcher.cjs'". They must be less than 128 characters long and must not contain any space.`

**原因**: Root Directory 未正确设置，导致 Vercel 在函数名称中使用了包含空格的完整路径

**解决**: 
1. **必须在 Vercel Dashboard 中设置 Root Directory**
   - 进入 Settings > General
   - 找到 Root Directory
   - 设置为：`Product/Cursor-VT/veritrust-mvp`
   - 点击 Save
2. **删除旧的部署并重新部署**
   - 进入 Deployments 页面
   - 删除所有失败的部署
   - 触发新的部署（会自动触发或手动 Redeploy）
3. **验证设置**
   - 确保 Root Directory 显示为：`Product/Cursor-VT/veritrust-mvp`
   - 确保 Framework Preset 显示为：`Next.js`
   - 确保 Build Command 显示为：`npm run build`

**重要**: Root Directory 必须在 Dashboard 中设置，不能只在 vercel.json 中配置。设置后，函数名称将是相对于 Root Directory 的，不会包含完整路径和空格。

### 问题 2: 找不到 package.json
**原因**: Root Directory 路径不正确
**解决**: 
1. 检查路径中的空格是否正确
2. 确认路径拼写：`Product/Cursor-VT/veritrust-mvp`
3. 重新部署

### 问题 3: 构建失败
**原因**: 依赖安装失败或构建错误
**解决**: 
1. 查看 Build Logs 中的具体错误
2. 检查 `package.json` 中的依赖是否正确
3. 确保 Node.js 版本兼容（Next.js 16 需要 Node.js 18+）

### 问题 4: 路由不工作
**原因**: 输出目录配置错误
**解决**: 
1. 确认 Root Directory 已设置
2. 确认 `vercel.json` 中 `framework: "nextjs"` 已设置
3. Vercel 会自动识别 Next.js 的输出目录

## 当前 vercel.json 配置

```json
{
  "framework": "nextjs",
  "outputDirectory": ".next"
}
```

**注意**: 
- `outputDirectory` 是相对于 Root Directory 的路径
- 如果 Root Directory 设置为 `Product/Cursor-VT/veritrust-mvp`，输出目录就是该目录下的 `.next` 文件夹

## 检查清单

部署前确保：
- [ ] Root Directory 在 Vercel Dashboard 中已设置为 `Product/Cursor-VT/veritrust-mvp`
- [ ] Git 仓库已正确连接
- [ ] 代码已推送到 `main` 分支
- [ ] `vercel.json` 已提交到仓库
- [ ] 本地构建测试成功（`npm run build`）

部署后检查：
- [ ] Build Logs 显示构建成功
- [ ] 没有 404 错误
- [ ] 主页可以正常访问
- [ ] Onboard 产品路由（/step1 到 /step9）可以正常访问
- [ ] Compliance 产品主页（/compliance）可以正常访问
- [ ] Compliance 子路由可以正常访问：
  - [ ] /compliance/documents
  - [ ] /compliance/team-roles
  - [ ] /compliance/database
  - [ ] /compliance/workflow
  - [ ] /compliance/applicants
  - [ ] /compliance/e-signature

## Compliance 产品访问

部署成功后，Compliance 产品可通过以下路由访问：

### 主要路由
- **Compliance Dashboard**: `domain.com/compliance`
- **Documents Management**: `domain.com/compliance/documents`
- **Team Roles Management**: `domain.com/compliance/team-roles`
- **Compliance Database**: `domain.com/compliance/database`
- **Workflow Builder**: `domain.com/compliance/workflow`
- **Applicants Management**: `domain.com/compliance/applicants`
- **e-Signature**: `domain.com/compliance/e-signature`

### 功能特性
- ✅ 完整的响应式设计，支持 14 寸笔记本屏幕
- ✅ 可拖拽调整的侧边栏（Documents 页面）
- ✅ 组织架构图可视化
- ✅ 文档管理和 AI OCR 提取
- ✅ 团队角色和权限管理
- ✅ 活动日志和排序功能

---

**最后更新**: 2025-12-02

