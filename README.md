# 忙活 (Manghuo) 📝

> 记录每天的忙碌，复盘成长

一个简洁的个人生产力应用，帮助你记录每日工作状态、追踪忙碌程度和心情变化，通过定期复盘实现持续成长。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)
![pnpm](https://img.shields.io/badge/pnpm-8+-orange.svg)

## ✨ 功能特性

- 📅 **每日打卡** - 记录工作内容、忙碌程度 (1-10 分) 和心情状态
- 📊 **统计仪表盘** - 可视化展示打卡天数、平均忙碌度、心情分布
- 📈 **历史记录** - 查看过往记录，追踪成长轨迹
- 🔗 **一键分享** - 生成分享链接，展示最近 7 天记录
- 🔐 **用户系统** - 完整的注册/登录和权限管理
- 👨‍💼 **管理后台** - 用户和记录管理功能

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 8
- PostgreSQL >= 14

### 1. 克隆项目

```bash
git clone https://github.com/YOUR_USERNAME/manghuo.git
cd manghuo
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置数据库

```bash
# 创建数据库用户和数据库
psql -U postgres -f setup-db.sql

# 推送 schema 到数据库
pnpm db:push
```

### 4. 配置环境变量

复制 `apps/api/.env.example` 到 `apps/api/.env`：

```bash
cp apps/api/.env.example apps/api/.env
```

编辑 `.env` 文件：

```env
PORT=3001
DATABASE_URL="postgresql://manghuo:manghuo123@localhost:5432/manghuo?schema=public"
JWT_SECRET="your-secret-key-change-in-production"
REDIS_URL="redis://localhost:6379"
```

### 5. 启动开发服务器

```bash
# 同时启动前后端
pnpm dev

# 或分别启动
cd apps/api && pnpm dev  # API: http://localhost:3001
cd apps/web && pnpm dev  # Web: http://localhost:3000
```

### 6. 访问应用

打开浏览器访问：http://localhost:3000

## 📁 项目结构

```
manghuo/
├── apps/
│   ├── api/              # Express.js 后端
│   │   ├── src/
│   │   │   ├── routes/   # API 路由
│   │   │   └── index.ts  # 入口文件
│   │   └── .env          # 环境变量
│   └── web/              # Next.js 前端
│       ├── app/          # 页面组件
│       ├── components/   # 可复用组件
│       └── lib/          # 工具函数
├── packages/
│   └── database/         # Prisma 数据库包
│       ├── prisma/
│       │   └── schema.prisma
│       └── src/
├── setup-db.sql          # 数据库初始化脚本
├── turbo.json            # Turborepo 配置
├── pnpm-workspace.yaml   # pnpm 工作区配置
└── README.md
```

## 🔌 API 端点

### 认证
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户 |
| PUT | `/api/auth/profile` | 更新用户资料 |
| GET | `/api/auth/share-token` | 获取分享令牌 |
| POST | `/api/auth/regenerate-share-token` | 重新生成分享令牌 |

### 记录
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/checkin` | 打卡/更新今日记录 |
| POST | `/api/finish` | 完成今日工作 |
| GET | `/api/today` | 获取今日记录 |
| GET | `/api/history` | 获取历史记录 |
| GET | `/api/stats` | 获取统计数据 |

### 分享
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/share/:token` | 通过分享链接获取记录 |

### 管理
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/api/admin/login` | 管理员登录 |
| GET | `/api/admin/dashboard` | 管理仪表盘 |
| GET | `/api/admin/users` | 用户列表 |
| GET | `/api/admin/records` | 记录列表 |

## 🛠️ 开发

### 数据库操作

```bash
# 推送 schema 变更
pnpm db:push

# 生成 Prisma 客户端
pnpm db:generate

# 打开 Prisma Studio
pnpm db:studio

# 创建迁移
pnpm db:migrate
```

### 构建生产版本

```bash
pnpm build
```

### 代码规范

```bash
pnpm lint
```

## 📦 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | Next.js 15, React 19, Tailwind CSS, Chart.js |
| **后端** | Express.js, TypeScript, JWT, bcrypt |
| **数据库** | PostgreSQL, Prisma ORM |
| **工具** | Turborepo, pnpm, tsx |

## 🔒 安全建议

生产环境部署时：

1. 修改 `JWT_SECRET` 为强随机字符串
2. 使用环境变量管理敏感信息
3. 启用 HTTPS
4. 配置数据库连接池和防火墙规则
5. 定期备份数据库

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**忙活** - 让每一天的忙碌都有迹可循 🌟
