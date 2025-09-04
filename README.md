# NestJS + TypeORM + PostgreSQL 项目

这是一个功能完整的NestJS项目，集成了TypeORM和PostgreSQL数据库，包含企业级开发所需的基础功能。

## 功能特性

- ✅ **NestJS框架** - 现代化的Node.js框架
- ✅ **TypeORM ORM** - 强大的对象关系映射
- ✅ **PostgreSQL数据库** - 可靠的关系型数据库
- ✅ **环境变量配置** - 灵活的配置管理
- ✅ **数据验证** - 基于class-validator的请求验证
- ✅ **API文档** - 自动生成的Swagger文档
- ✅ **异常处理** - 全局异常过滤器
- ✅ **健康检查** - 服务状态监控
- ✅ **用户管理模块** - 完整的CRUD操作示例

## 环境要求

- Node.js (v16+)
- PostgreSQL数据库
- npm 或 yarn

## 安装和运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置数据库

创建PostgreSQL数据库：

```sql
CREATE DATABASE nestjs_db;
```

### 3. 配置环境变量

创建 `.env` 文件：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=nestjs_db

# 应用配置
PORT=3000
NODE_ENV=development
```

### 4. 运行应用

```bash
# 开发模式
npm run start:dev

# 生产模式
npm run start:prod
```

## API 接口

### 健康检查
- `GET /health` - 服务健康状态检查

### 用户管理
- `GET /users` - 获取所有用户
- `GET /users/:id` - 获取单个用户
- `POST /users` - 创建用户
- `PATCH /users/:id` - 更新用户
- `DELETE /users/:id` - 删除用户

### API文档
- `GET /api` - Swagger API文档界面

### 创建用户示例

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "用户名",
    "phone": "13800138000"
  }'
```

## 项目结构

```
src/
├── entities/          # 数据库实体
│   └── user.entity.ts
├── users/            # 用户模块
│   ├── dto/          # 数据传输对象
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── health/           # 健康检查模块
│   └── health.controller.ts
├── filters/          # 异常过滤器
│   └── http-exception.filter.ts
├── app.module.ts     # 主应用模块
├── app.controller.ts # 主控制器
├── app.service.ts    # 主服务
└── main.ts          # 应用入口
```

## 开发说明

- 项目使用TypeORM的同步模式，在开发环境下会自动创建和更新数据库表结构
- 所有实体文件应放在 `src/entities/` 目录下
- 每个功能模块应包含controller、service和module文件