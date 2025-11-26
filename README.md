# VeriTrust MVP

VeriTrust 产品 MVP 版本，包含 Onboarding Flow、Compliance Dashboard 和 TrustNet Hub 三大核心模块。

## 📊 项目状态

- ✅ **Step 1-3**: Onboarding Flow 前三个步骤已完成
- 🚧 **Step 4-9**: 待开发
- 🚧 **Compliance Dashboard**: 待开发
- 🚧 **TrustNet Hub**: 待开发

## 🛠️ 技术栈

- **框架**: Next.js 16.0.3 (App Router)
- **UI**: Tailwind CSS 4
- **组件库**: Headless UI
- **动画**: Framer Motion
- **类型**: TypeScript 5
- **包管理**: npm

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

访问 http://localhost:3000 查看应用

## 📁 项目结构

```
veritrust-mvp/
├── app/                    # Next.js App Router
│   ├── (onboard)/         # Onboarding Flow 路由组
│   ├── (compliance)/       # Compliance Dashboard 路由组
│   └── (trustnet)/        # TrustNet Hub 路由组
├── components/            # React 组件
│   ├── shared/           # 共享组件
│   ├── onboard/          # Onboarding 专用组件
│   ├── compliance/       # Compliance 专用组件
│   └── trustnet/         # TrustNet 专用组件
├── lib/                  # 工具库
│   ├── ai/              # AI 功能封装
│   ├── mock/            # Mock 数据
│   └── utils/           # 工具函数
└── docs/                # 开发文档
    ├── development-logs/    # 开发日志
    ├── conversation-records/ # 对话记录
    └── design-guidelines/   # 设计规范
```

## 📚 开发文档

- [开发状态](./docs/DEV_STATUS.md) - 当前开发进度和状态
- [快速开始指南](./docs/QUICK_START.md) - 快速上手指南
- [容器宽度规范](./docs/design-guidelines/CONTAINER_WIDTH_GUIDELINES.md) - 布局规范
- [开发日志](./docs/development-logs/) - 详细开发记录
- [对话记录](./docs/conversation-records/) - 开发对话摘要
- [分支信息](./docs/BRANCH_INFO.md) - 分支结构和策略

## 🎨 设计系统

项目遵循 VeriTrust 设计系统规范，详见：
- `.cursor/rules/veritrust.mdc`
- `.cursor/rules/top-navigation-bar.mdc`

## 🌿 分支策略

- `main`: 稳定版本，用于演示
- `develop`: 开发主分支
- `feature/*`: 功能开发分支
- `demo/*`: 演示场景分支

## 📝 开发规范

### 容器宽度
- 单列表单: `672px` (max-w-2xl)
- 多列内容: `1024px` (max-w-5xl)
- 两列布局: `1280px` (max-w-7xl)

### 文本容器
所有文本容器必须包含：
```tsx
style={{ width: '100%', minWidth: '0' }}
```

## 🔗 相关链接

- **GitHub 仓库**: https://github.com/iwanyeung/VeriTrust-MVP
- **设计规范**: 见 `.cursor/rules/` 目录

## 📄 许可证

私有项目 - VeriTrust

---

**最后更新**: 2025-11-21
