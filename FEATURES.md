# 新功能说明文档

## 📋 概述

本次更新为 EnjoyWork 茶水间添加了三个重要功能：
1. **消息持久化** - 使用 SQLite 数据库存储聊天历史
2. **表情包支持** - 丰富的表情选择器
3. **文件分享** - 支持图片和文件上传分享

---

## 🗄️ 消息持久化

### 功能说明
- 使用 SQLite 数据库存储所有聊天消息
- 用户加入聊天室时自动加载最近 100 条历史消息
- 支持文本、图片和文件类型消息的存储
- 数据持久化到 Docker 卷，容器重启后数据不丢失

### 技术实现
- **数据库**: better-sqlite3
- **存储位置**: `data/enjoywork.db`
- **表结构**: 
  - id (主键)
  - userId, username
  - content (消息内容)
  - type (消息类型: text/image/file)
  - fileUrl, fileName, fileSize (文件相关)
  - timestamp (时间戳)
  - avatar (用户头像)

### 使用方式
无需额外配置，系统会自动：
1. 在首次启动时创建数据库
2. 保存所有发送的消息
3. 在用户加入时加载历史消息

---

## 😊 表情包支持

### 功能说明
- 集成 emoji-picker-react 表情选择器
- 点击笑脸按钮打开表情面板
- 支持搜索和分类浏览表情
- 点击表情自动插入到输入框

### 技术实现
- **库**: emoji-picker-react v4.5.16
- **动态加载**: 使用 Next.js dynamic import 避免 SSR 问题
- **位置**: 消息输入框左侧第一个按钮

### 使用方式
1. 点击输入框左侧的笑脸图标 😊
2. 在弹出的表情选择器中选择表情
3. 表情会自动添加到输入框中
4. 继续输入或直接发送

---

## 📎 文件分享功能

### 功能说明
- 支持上传图片和文件
- 图片自动预览显示
- 文件显示为可下载卡片
- 文件大小限制: 10MB
- 支持的文件类型:
  - 图片: jpg, jpeg, png, gif
  - 文档: pdf, doc, docx, txt, zip

### 技术实现
- **上传处理**: multer
- **存储位置**: `public/uploads/`
- **API 端点**: `/api/upload`
- **文件命名**: 时间戳 + 随机数 + 原文件名

### 使用方式
1. 点击输入框左侧的回形针图标 📎
2. 选择要上传的文件
3. 等待上传完成（会显示上传状态）
4. 文件消息自动发送到聊天室

### 消息显示
- **图片消息**: 显示为缩略图（264x192px），可点击查看原图
- **文件消息**: 显示文件图标、文件名、文件大小和下载按钮

---

## 🐳 Docker 配置更新

### 数据持久化卷
在 `docker-compose.yml` 中添加了两个数据卷：

```yaml
volumes:
  enjoywork-data:      # 数据库文件
  enjoywork-uploads:   # 上传的文件
```

### 卷挂载
```yaml
volumes:
  - enjoywork-data:/app/data
  - enjoywork-uploads:/app/public/uploads
```

这确保了即使容器重启或重建，数据也不会丢失。

---

## 📝 代码变更摘要

### 新增文件
- `lib/database.js` - 数据库操作模块

### 修改文件
1. `package.json` - 添加依赖包
2. `server.js` - 添加文件上传路由和消息持久化
3. `docker-compose.yml` - 添加数据卷配置
4. `src/features/water-cooler/store/chat-store.ts` - 扩展消息接口
5. `src/features/water-cooler/hooks/use-socket.ts` - 添加文件上传和历史消息
6. `src/features/water-cooler/components/message-input.tsx` - 添加表情和文件按钮
7. `src/features/water-cooler/components/message-item.tsx` - 支持文件消息渲染
8. `.gitignore` - 忽略数据库和上传文件
9. `README.md` - 更新功能说明

---

## 🚀 部署和测试

### 重新部署
```bash
# 停止现有容器
docker-compose down

# 重新构建并启动（开发模式）
docker-compose up --build web-dev

# 或生产模式
docker-compose up --build web-prod
```

### 测试步骤
1. **测试消息持久化**:
   - 发送几条消息
   - 刷新页面或重新加入聊天室
   - 验证历史消息是否正确加载

2. **测试表情包**:
   - 点击笑脸按钮
   - 选择表情
   - 发送包含表情的消息

3. **测试文件上传**:
   - 点击回形针按钮
   - 上传一张图片，验证预览显示
   - 上传一个文件，验证下载功能

---

## ⚠️ 注意事项

1. **文件大小限制**: 默认 10MB，可在 `server.js` 中修改
2. **文件类型限制**: 仅支持配置的文件类型，可在 `server.js` 中扩展
3. **数据库清理**: 默认保留最近 1000 条消息，可调用 `messageOps.cleanup()` 清理
4. **表情选择器**: 首次加载可能稍慢，因为需要动态导入组件

---

## 🔧 配置选项

### 修改文件大小限制
在 `server.js` 中：
```javascript
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 20 * 1024 * 1024, // 改为 20MB
    },
    // ...
});
```

### 修改历史消息数量
在 `server.js` 中：
```javascript
const historyMessages = messageOps.getRecent(200); // 改为 200 条
```

### 添加支持的文件类型
在 `server.js` 中：
```javascript
const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|zip|mp4|avi/;
```

---

## 📊 数据库管理

### 查看数据库
```bash
# 进入容器
docker exec -it enjoywork-dev sh

# 安装 sqlite3（如需要）
apk add sqlite

# 查看数据库
sqlite3 data/enjoywork.db
```

### 常用 SQL 命令
```sql
-- 查看所有消息
SELECT * FROM messages ORDER BY timestamp DESC LIMIT 10;

-- 查看消息统计
SELECT COUNT(*) FROM messages;

-- 清空所有消息
DELETE FROM messages;
```

---

## 🎉 总结

本次更新大幅提升了茶水间的用户体验：
- ✅ 消息不再丢失，支持历史记录查看
- ✅ 表情让聊天更生动有趣
- ✅ 文件分享让协作更便捷

所有功能都已集成到现有系统中，无需额外配置即可使用！
