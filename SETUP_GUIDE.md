# VeriTrust MVP - Mac 设置指南

## ✅ 设置完成！

所有设置步骤已完成，项目已准备就绪！

## 当前设置状态

✅ **Node.js 已安装** (v24.11.1)
✅ **npm 已安装** (11.6.2)
✅ **项目依赖已安装** (421 packages)
✅ **Git 已配置**（行尾符设置为 input）
✅ **Windows 脚本已移动到** `_windows_scripts_backup/` 目录
✅ **开发服务器已验证** - 可以正常运行

## 快速开始

### 启动开发服务器

```bash
cd "/Users/iwan/Desktop/VeriTrust MVP/Product/Cursor-VT/veritrust-mvp"
npm run dev
```

项目将在 **http://localhost:3000** 启动

### 其他可用命令

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 运行代码检查
npm run lint
```

## 已完成的设置

- ✅ Node.js v24.11.1 和 npm 11.6.2 已安装
- ✅ 项目依赖已安装（421 个包，0 个漏洞）
- ✅ Git 仓库已存在（分支：1-Onboard-Juristiction-select）
- ✅ Git 行尾符已配置为 `input`（Mac/Linux 兼容）
- ✅ Windows 特定脚本已移动到备份目录
- ✅ 开发服务器已验证可以正常运行

## 项目信息

- **项目类型**: Next.js 16 + TypeScript + React 19
- **当前状态**: Step 1-3 已完成，Step 4-9 待开发
- **主要目录**: `/Users/iwan/Desktop/VeriTrust MVP/Product/Cursor-VT/veritrust-mvp`

## 常见问题

### 端口 3000 被占用

```bash
# 查看占用端口的进程
lsof -i :3000

# 使用其他端口启动
npm run dev -- -p 3001
```

### 依赖安装失败

```bash
# 清除缓存后重新安装
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### 权限问题

如果遇到权限错误，可能需要使用 sudo（不推荐）或修复 npm 权限：

```bash
# 修复 npm 权限
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc
```

