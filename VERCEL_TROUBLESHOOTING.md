# Vercel 部署故障排除指南 - Serverless Function 名称错误

## 错误信息

```
Error: A Serverless Function has an invalid name: "'Product/Cursor-VT/veritrust-mvp/___next_launcher.cjs'". 
They must be less than 128 characters long and must not contain any space.
```

## 问题原因

这个错误表明 Vercel 仍然在函数名称中使用了包含空格的完整路径，说明 **Root Directory 设置没有生效**。

## 解决方案（按优先级）

### 方案 1: 验证并重新设置 Root Directory（推荐）

#### 步骤 1: 检查当前 Root Directory 设置

1. 登录 Vercel Dashboard
2. 进入项目 `veri-trust-mvp`
3. 点击 **Settings** > **General**
4. 查看 **Root Directory** 字段

**如果显示为空或显示其他路径**：
- 点击 **Edit**
- 输入：`Product/Cursor-VT/veritrust-mvp`
- 点击 **Save**
- **重要**: 保存后等待几秒钟，确保设置已保存

#### 步骤 2: 验证设置已生效

在 **Settings > General** 页面，确认：
- ✅ **Root Directory** 显示为：`Product/Cursor-VT/veritrust-mvp`
- ✅ **Framework Preset** 显示为：`Next.js`
- ✅ **Build Command** 显示为：`npm run build`（而不是 `cd 'Product/Cursor-VT/veritrust-mvp' && npm run build`）
- ✅ **Output Directory** 显示为：`.next`（而不是 `Product/Cursor-VT/veritrust-mvp/.next`）

**如果 Build Command 仍然包含 `cd` 命令**，说明 Root Directory 没有生效。

#### 步骤 3: 清除部署缓存并重新部署

1. 进入 **Deployments** 页面
2. 找到所有失败的部署
3. 点击每个部署右侧的 **...** 菜单
4. 选择 **Delete**（可选，但建议）
5. 点击 **Redeploy** 或等待自动部署触发

#### 步骤 4: 检查 Build Logs

部署后，查看 Build Logs，应该看到：
- ✅ 工作目录是 `Product/Cursor-VT/veritrust-mvp`
- ✅ 命令直接在项目目录执行（没有 `cd` 命令）
- ✅ 函数名称不包含完整路径（例如：`___next_launcher.cjs` 而不是 `'Product/Cursor-VT/veritrust-mvp/___next_launcher.cjs'`）

### 方案 2: 重新连接 Git 仓库

如果方案 1 不起作用，可能是 Git 连接问题：

1. 进入 **Settings** > **Git**
2. 点击 **Disconnect**（断开连接）
3. 等待几秒钟
4. 点击 **Connect Git Repository**
5. 重新连接 GitHub 仓库：`iwanyeung/VeriTrust-MVP`
6. 选择分支：`main`
7. **在配置页面**，确保：
   - **Root Directory** 设置为：`Product/Cursor-VT/veritrust-mvp`
   - **Framework Preset** 选择：`Next.js`（或自动检测）
8. 点击 **Deploy**

### 方案 3: 使用 Vercel CLI 部署（临时方案）

如果 Dashboard 设置仍然有问题，可以使用 Vercel CLI：

```bash
# 安装 Vercel CLI
npm i -g vercel

# 进入项目目录
cd "Product/Cursor-VT/veritrust-mvp"

# 登录 Vercel
vercel login

# 部署（会提示设置）
vercel --prod
```

在 CLI 提示时：
- **Set up and deploy?** → Yes
- **Which scope?** → 选择你的账号
- **Link to existing project?** → Yes，选择 `veri-trust-mvp`
- **What's your project's root directory?** → 输入：`Product/Cursor-VT/veritrust-mvp`
- **Want to override the settings?** → Yes
- **Which settings would you like to override?** → 选择 Root Directory

### 方案 4: 检查项目设置中的路径格式

有时路径中的空格可能导致问题。尝试：

1. 在 Vercel Dashboard 中
2. 进入 **Settings** > **General**
3. 编辑 **Root Directory**
4. 尝试以下格式（如果第一种不起作用）：
   - `Product/Cursor-VT/veritrust-mvp`（原始格式）
   - `Product/Cursor%20VT/veritrust-mvp`（URL 编码空格）
   - `Product/Cursor\ VT/veritrust-mvp`（转义空格）

**注意**: 通常第一种格式应该可以工作，但如果不行，可以尝试其他格式。

## 验证 Root Directory 是否生效

### 方法 1: 检查 Build Logs

成功的 Build Logs 应该显示：
```
Running "npm install"...
> Installing dependencies...
> Found package.json in Product/Cursor-VT/veritrust-mvp
```

而不是：
```
Running "cd 'Product/Cursor-VT/veritrust-mvp' && npm install"...
```

### 方法 2: 检查函数名称

在 Build Logs 中搜索 `___next_launcher`，应该看到：
- ✅ `___next_launcher.cjs`（正确）
- ❌ `'Product/Cursor-VT/veritrust-mvp/___next_launcher.cjs'`（错误）

### 方法 3: 检查 Settings 页面

在 **Settings > General** 中：
- ✅ **Build Command** 应该是：`npm run build`
- ❌ **Build Command** 不应该是：`cd 'Product/Cursor-VT/veritrust-mvp' && npm run build`

## 常见问题

### Q: 我已经设置了 Root Directory，为什么还是出错？

**A**: 可能的原因：
1. 设置没有正确保存（刷新页面检查）
2. 部署使用了旧的配置（删除旧部署并重新部署）
3. Git 连接问题（重新连接仓库）

### Q: 我可以使用 vercel.json 设置 Root Directory 吗？

**A**: 不可以。`rootDirectory` 不是 `vercel.json` 的有效字段。Root Directory 必须在 Vercel Dashboard 中设置。

### Q: 路径中的空格会导致问题吗？

**A**: 理论上不应该，因为 Root Directory 应该处理这个问题。但如果 Root Directory 没有生效，空格就会导致函数名称错误。

### Q: 我应该删除 vercel.json 吗？

**A**: 不需要。`vercel.json` 中的 `framework: "nextjs"` 配置是正确的，应该保留。

## 最终检查清单

在重新部署前，确保：

- [ ] Root Directory 在 Dashboard 中显示为：`Product/Cursor-VT/veritrust-mvp`
- [ ] Build Command 显示为：`npm run build`（不包含 `cd` 命令）
- [ ] Output Directory 显示为：`.next`（不包含完整路径）
- [ ] Framework Preset 显示为：`Next.js`
- [ ] Git 仓库已正确连接
- [ ] 代码已推送到 `main` 分支
- [ ] 已删除所有失败的部署（可选）

## 如果所有方案都失败

如果以上所有方案都不起作用，可能需要：

1. **联系 Vercel 支持**
   - 在 Vercel Dashboard 中点击 **Help** > **Contact Support**
   - 提供错误信息和项目详情

2. **考虑重构项目结构**（最后手段）
   - 将项目移动到没有空格的路径
   - 例如：`product/veritrust-mvp`
   - 但这需要修改 Git 仓库结构

---

**最后更新**: 2025-11-26

