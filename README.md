# EnjoyWork - 办公室休息空间 🎉

一个现代化的办公室社交应用，让同事们在工作之余放松身心，增进交流。

## ✨ 功能特性

### 🍵 茶水间（Water Cooler）
- **实时聊天**: 基于 Socket.IO 的实时消息系统
- **消息持久化**: SQLite 数据库存储历史消息
- **在线状态**: 查看谁在线，实时更新用户列表
- **打字指示器**: 显示其他用户正在输入
- **表情包支持**: 丰富的表情选择器
- **文件分享**: 支持图片和文件上传分享
- **美观界面**: 使用 Framer Motion 动画和渐变设计
- **用户头像**: 支持自定义头像和 fallback 显示

### 🎮 游戏厅（Arcade）
- **你画我猜**: 经典绘画猜词游戏（即将推出）
- **更多游戏**: 持续添加中...

## 🛠️ 技术栈

- **前端框架**: Next.js 14 (App Router)
- **UI 库**: React 18
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **动画**: Framer Motion
- **实时通信**: Socket.IO
- **状态管理**: Zustand
- **图标**: Lucide React
- **容器化**: Docker

## 📦 项目结构

```
EnjoyWork/
├── src/
│   ├── app/                    # Next.js 应用路由
│   │   ├── page.tsx           # 首页
│   │   ├── water-cooler/      # 茶水间页面
│   │   └── arcade/            # 游戏厅页面
│   ├── components/
│   │   └── ui/                # UI 基础组件
│   │       ├── button.tsx
│   │       ├── input.tsx
│   │       ├── card.tsx
│   │       ├── avatar.tsx
│   │       └── badge.tsx
│   ├── features/
│   │   ├── water-cooler/      # 茶水间功能模块
│   │   │   ├── components/    # 聊天组件
│   │   │   ├── hooks/         # Socket.IO hooks
│   │   │   └── store/         # Zustand 状态管理
│   │   └── arcade/            # 游戏功能模块
│   └── lib/
│       ├── socket.ts          # Socket.IO 客户端配置
│       └── utils.ts           # 工具函数
├── server.js                  # 自定义 Next.js 服务器 + Socket.IO
├── docker-compose.yml         # Docker 配置
└── package.json

```

## 🚀 快速开始

### 使用 Docker（推荐）

#### 开发模式

适合本地开发，支持热重载和实时调试：

1. **启动开发服务器**
   ```bash
   docker-compose up web-dev
   ```

2. **后台运行**
   ```bash
   docker-compose up -d web-dev
   ```

3. **查看日志**
   ```bash
   docker-compose logs -f web-dev
   ```

4. **停止服务**
   ```bash
   docker-compose down
   ```

#### 生产模式

适合生产环境部署，使用优化的构建：

1. **构建并启动生产服务器**
   ```bash
   docker-compose up --build web-prod
   ```

2. **后台运行**
   ```bash
   docker-compose up -d --build web-prod
   ```

3. **查看日志**
   ```bash
   docker-compose logs -f web-prod
   ```

4. **停止服务**
   ```bash
   docker-compose down
   ```

#### 常用 Docker 命令

- **重新构建镜像**
  ```bash
  docker-compose build web-prod
  ```

- **进入容器**
  ```bash
  # 开发环境
  docker exec -it enjoywork-dev sh
  
  # 生产环境
  docker exec -it enjoywork-prod sh
  ```

- **查看容器状态**
  ```bash
  docker-compose ps
  ```

- **清理所有容器和镜像**
  ```bash
  docker-compose down -v --rmi all
  ```

#### 访问应用

无论使用哪种模式，都可以通过以下地址访问：
- 应用主页: [http://localhost:3000](http://localhost:3000)
- 茶水间: [http://localhost:3000/water-cooler](http://localhost:3000/water-cooler)
- 游戏厅: [http://localhost:3000/arcade](http://localhost:3000/arcade)

## 📖 使用指南

### 茶水间

1. 点击首页的"茶水间"卡片
2. 输入你的昵称
3. 点击"加入聊天"
4. 开始与同事们实时交流！

### 游戏厅

1. 点击首页的"游戏厅"卡片
2. 选择想玩的游戏（目前正在开发中）

## 🎨 设计特色

- **渐变色彩**: 使用现代化的渐变色方案
- **流畅动画**: Framer Motion 提供的丝滑动画效果
- **响应式设计**: 完美适配各种屏幕尺寸
- **暗色模式**: 支持亮色/暗色主题切换
- **微交互**: 丰富的 hover 效果和过渡动画

## 🔧 开发进度

根据 [Implementation Plan](.agent/workflows/implementation-plan.md)：

- ✅ 项目初始化
- ✅ UI 基础组件
- ✅ Water Cooler 聊天功能
- ✅ Socket.IO 实时通信
- ✅ 用户状态管理
- ⏳ Arcade 游戏功能（进行中）
- ⏳ 性能优化
- ✅ 部署配置

## 📝 待办事项

- [x] 添加消息持久化
- [ ] 实现你画我猜游戏
- [ ] 添加更多小游戏
- [ ] 优化移动端体验
- [ ] 添加用户认证
- [ ] 实现房间/频道功能
- [x] 添加表情包支持
- [x] 文件分享功能

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🔧 本地开发（不推荐）

> **⚠️ 警告**: 本地开发需要手动配置环境变量，且不保证与生产环境一致。**强烈推荐使用 Docker 进行开发**。

如果确实需要本地开发，请按以下步骤操作：

1. **设置环境变量**
   
   Windows (PowerShell):
   ```powershell
   $env:HOSTNAME="localhost"
   $env:PORT="3000"
   ```
   
   Linux/Mac:
   ```bash
   export HOSTNAME=localhost
   export PORT=3000
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   ```

4. **访问应用**
   打开浏览器访问 [http://localhost:3000](http://localhost:3000)

---

**享受工作，享受生活！** 🎉
