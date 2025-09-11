# 权限管理系统 (RBAC)

基于 NestJS + TypeORM + PostgreSQL 构建的企业级权限管理系统，采用 RBAC (Role-Based Access Control) 模型，提供完整的用户认证和权限管理功能。

## 🚀 功能特性

### 核心功能
- ✅ **JWT 身份认证** - 安全的用户认证机制
- ✅ **基于角色的权限控制 (RBAC)** - 灵活的权限管理模型
- ✅ **细粒度权限管理** - 支持资源级别的权限控制
- ✅ **密码加密存储** - 使用 bcrypt 进行密码加密
- ✅ **用户管理** - 完整的用户 CRUD 操作
- ✅ **角色管理** - 动态角色分配和管理
- ✅ **权限管理** - 灵活的权限配置系统

### 技术特性
- ✅ **NestJS 11.x** - 现代化的 Node.js 企业级框架
- ✅ **TypeScript** - 类型安全的 JavaScript 超集
- ✅ **TypeORM** - 强大的对象关系映射
- ✅ **PostgreSQL** - 可靠的关系型数据库
- ✅ **Swagger API 文档** - 自动生成的交互式 API 文档
- ✅ **数据验证** - 基于 class-validator 的请求验证
- ✅ **全局异常处理** - 统一的错误处理机制
- ✅ **健康检查** - 服务状态监控
- ✅ **环境配置** - 灵活的配置管理
- ✅ **类型安全** - 生产级 TypeScript 类型定义
- ✅ **代码规范** - ESLint + Prettier 代码质量保证

## 📋 环境要求

- **Node.js** >= 18.0.0
- **PostgreSQL** >= 12.0
- **npm** >= 8.0.0 或 **yarn** >= 1.22.0

## 🛠️ 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd web-document
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制环境变量示例文件：

```bash
cp env.example .env
```

编辑 `.env` 文件，配置数据库和JWT密钥：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=nestjs_db

# JWT配置
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# 应用配置
NODE_ENV=development
PORT=3000
```

### 4. 数据库初始化

确保PostgreSQL服务正在运行，然后执行初始化脚本：

```bash
# 创建数据库
createdb -U postgres nestjs_db

# 执行初始化脚本
psql -U postgres -d nestjs_db -f database/init.sql
```

### 5. 启动应用

```bash
# 开发模式（推荐）
npm run start:dev

# 生产模式
npm run build
npm run start:prod
```

### 6. 访问应用

- **API服务**: http://localhost:3000
- **API文档**: http://localhost:3000/api
- **健康检查**: http://localhost:3000/health

## 🔐 权限模型

系统采用 RBAC (Role-Based Access Control) 权限模型：

```
用户 (User) ←→ 角色 (Role) ←→ 权限 (Permission)
```

### 默认角色
- **admin**: 系统管理员，拥有所有权限
- **user**: 普通用户，基础权限
- **moderator**: 版主，部分管理权限

### 权限格式
权限采用 `资源:操作` 格式：
- `users:create` - 创建用户
- `users:read` - 查看用户
- `users:update` - 更新用户
- `users:delete` - 删除用户

## 🗄️ 数据库表结构

### 1. 用户表 (users)
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_active ON users(is_active);
```

### 2. 角色表 (roles)
```sql
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_roles_name ON roles(name);
```

### 3. 权限表 (permissions)
```sql
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_permissions_resource ON permissions(resource);
CREATE INDEX idx_permissions_action ON permissions(action);
```

### 4. 用户角色关联表 (user_roles)
```sql
CREATE TABLE user_roles (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

-- 创建索引
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);
```

### 5. 角色权限关联表 (role_permissions)
```sql
CREATE TABLE role_permissions (
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    permission_id INTEGER REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 创建索引
CREATE INDEX idx_role_permissions_role_id ON role_permissions(role_id);
CREATE INDEX idx_role_permissions_permission_id ON role_permissions(permission_id);
```

### 6. 用户权限视图 (user_permissions_view)
```sql
CREATE VIEW user_permissions_view AS
SELECT 
    u.id as user_id,
    u.email,
    u.name as user_name,
    r.name as role_name,
    p.name as permission_name,
    p.resource,
    p.action
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
LEFT JOIN role_permissions rp ON r.id = rp.role_id
LEFT JOIN permissions p ON rp.permission_id = p.id
WHERE u.is_active = true AND r.is_active = true AND p.is_active = true;
```

### 7. 触发器函数
```sql
-- 自动更新 updated_at 字段的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表创建 updated_at 触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roles_updated_at BEFORE UPDATE ON roles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_permissions_updated_at BEFORE UPDATE ON permissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 8. 存储过程
```sql
-- 检查用户权限
CREATE OR REPLACE FUNCTION check_user_permission(
    user_email VARCHAR(255),
    required_permission VARCHAR(100)
) RETURNS BOOLEAN AS $$
DECLARE
    has_permission BOOLEAN := FALSE;
BEGIN
    SELECT EXISTS(
        SELECT 1
        FROM user_permissions_view
        WHERE email = user_email 
        AND permission_name = required_permission
    ) INTO has_permission;
    
    RETURN has_permission;
END;
$$ LANGUAGE plpgsql;

-- 获取用户所有权限
CREATE OR REPLACE FUNCTION get_user_permissions(user_email VARCHAR(255))
RETURNS TABLE(permission_name VARCHAR(100), resource VARCHAR(100), action VARCHAR(50)) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT upv.permission_name, upv.resource, upv.action
    FROM user_permissions_view upv
    WHERE upv.email = user_email
    ORDER BY upv.resource, upv.action;
END;
$$ LANGUAGE plpgsql;
```

### 9. 默认数据
```sql
-- 插入默认权限
INSERT INTO permissions (name, description, resource, action) VALUES
('users:create', '创建用户', 'users', 'create'),
('users:read', '查看用户', 'users', 'read'),
('users:update', '更新用户', 'users', 'update'),
('users:delete', '删除用户', 'users', 'delete'),
('roles:create', '创建角色', 'roles', 'create'),
('roles:read', '查看角色', 'roles', 'read'),
('roles:update', '更新角色', 'roles', 'update'),
('roles:delete', '删除角色', 'roles', 'delete'),
('permissions:create', '创建权限', 'permissions', 'create'),
('permissions:read', '查看权限', 'permissions', 'read'),
('permissions:update', '更新权限', 'permissions', 'update'),
('permissions:delete', '删除权限', 'permissions', 'delete')
ON CONFLICT (name) DO NOTHING;

-- 插入默认角色
INSERT INTO roles (name, description) VALUES
('admin', '系统管理员，拥有所有权限'),
('user', '普通用户，基础权限'),
('moderator', '版主，部分管理权限')
ON CONFLICT (name) DO NOTHING;

-- 为管理员角色分配所有权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'admin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 为普通用户角色分配基础权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'user' AND p.name IN ('users:read')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 为版主角色分配部分权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'moderator' AND p.name IN ('users:read', 'users:update')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- 创建默认管理员用户 (密码: admin123)
INSERT INTO users (email, name, password) VALUES
('admin@example.com', '系统管理员', '$2b$10$rQZ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8KjJ8K')
ON CONFLICT (email) DO NOTHING;

-- 为默认管理员分配管理员角色
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.email = 'admin@example.com' AND r.name = 'admin'
ON CONFLICT (user_id, role_id) DO NOTHING;
```

## 📚 API 接口

### 认证接口

#### 用户注册
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "用户名",
  "password": "password123",
  "phone": "13800138000"
}
```

#### 用户登录
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应示例:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "用户名",
    "roles": [
      {
        "id": 1,
        "name": "user",
        "permissions": [
          {
            "id": 1,
            "name": "users:read",
            "resource": "users",
            "action": "read"
          }
        ]
      }
    ]
  }
}
```

#### 获取用户信息
```http
GET /auth/profile
Authorization: Bearer <access_token>
```

#### 获取用户权限
```http
GET /auth/permissions
Authorization: Bearer <access_token>
```

### 用户管理接口

#### 获取所有用户
```http
GET /users
Authorization: Bearer <access_token>
```

#### 根据ID获取用户
```http
GET /users/{id}
Authorization: Bearer <access_token>
```

#### 创建用户
```http
POST /users
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "name": "新用户",
  "password": "password123",
  "phone": "13800138000"
}
```

#### 更新用户
```http
PATCH /users/{id}
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "name": "更新后的用户名",
  "phone": "13900139000"
}
```

#### 删除用户
```http
DELETE /users/{id}
Authorization: Bearer <access_token>
```

### 其他接口

#### 健康检查
```http
GET /health
```

#### API文档
```http
GET /api
```

## 🏗️ 项目结构

```
src/
├── auth/                    # 认证模块
│   ├── decorators/         # 装饰器
│   │   ├── current-user.decorator.ts
│   │   ├── permissions.decorator.ts
│   │   └── public.decorator.ts
│   ├── dto/               # 数据传输对象
│   │   ├── login.dto.ts
│   │   └── register.dto.ts
│   ├── guards/            # 守卫
│   │   ├── jwt-auth.guard.ts
│   │   └── permissions.guard.ts
│   ├── strategies/        # JWT策略
│   │   └── jwt.strategy.ts
│   ├── auth.controller.ts # 认证控制器
│   ├── auth.service.ts    # 认证服务
│   └── auth.module.ts     # 认证模块
├── entities/              # 实体类
│   ├── user.entity.ts     # 用户实体
│   ├── role.entity.ts     # 角色实体
│   └── permission.entity.ts # 权限实体
├── types/                 # 类型定义
│   ├── auth.types.ts      # 认证相关类型
│   └── common.types.ts    # 通用类型
├── users/                 # 用户管理模块
│   ├── dto/              # 数据传输对象
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── health/               # 健康检查模块
│   └── health.controller.ts
├── filters/              # 异常过滤器
│   └── http-exception.filter.ts
├── app.module.ts         # 主应用模块
├── app.controller.ts     # 主控制器
├── app.service.ts        # 主服务
└── main.ts              # 应用入口
```

## 🧪 测试权限功能

### 1. 注册用户

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "测试用户",
    "password": "password123"
  }'
```

### 2. 用户登录

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

保存返回的 `access_token`，用于后续API调用。

### 3. 访问受保护的接口

```bash
# 获取用户列表（需要users:read权限）
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# 获取当前用户信息
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🔧 开发说明

### 权限装饰器使用

#### 1. 公开接口
```typescript
@Public()
@Get('public-endpoint')
getPublicData() {
  return { message: '这是公开接口' };
}
```

#### 2. 需要认证的接口
```typescript
@UseGuards(JwtAuthGuard)
@Get('protected-endpoint')
getProtectedData() {
  return { message: '这是受保护的接口' };
}
```

#### 3. 需要特定权限的接口
```typescript
@RequirePermissions('users:create')
@Post('users')
createUser(@Body() createUserDto: CreateUserDto) {
  return this.usersService.create(createUserDto);
}
```

#### 4. 获取当前用户信息
```typescript
@Get('profile')
getProfile(@CurrentUser() user: any) {
  return user;
}
```

### 数据库说明

- 项目使用TypeORM的同步模式，在开发环境下会自动创建和更新数据库表结构
- 所有实体文件应放在 `src/entities/` 目录下
- 每个功能模块应包含controller、service和module文件
- 数据库初始化脚本位于 `database/init.sql`

## 🚀 部署指南

### Docker 部署

创建 `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist

EXPOSE 3000

CMD ["node", "dist/main"]
```

创建 `docker-compose.yml`:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - DB_PASSWORD=password
    depends_on:
      - postgres

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=nestjs_db
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  postgres_data:
```

### 生产环境配置

```env
NODE_ENV=production
JWT_SECRET=your-production-secret-key
DB_HOST=your-production-db-host
DB_PASSWORD=your-production-db-password
```

## 🔒 安全建议

1. **密码安全**
   - 使用强密码策略
   - 定期更换密码
   - 启用密码复杂度检查

2. **Token 安全**
   - 使用安全的 JWT Secret
   - 设置合理的过期时间
   - 实现 Token 刷新机制

3. **权限最小化**
   - 遵循最小权限原则
   - 定期审查用户权限
   - 及时回收不需要的权限

4. **数据保护**
   - 敏感数据加密存储
   - 实施数据访问审计
   - 定期备份数据

## 🐛 常见问题

### 1. 数据库连接失败
- 确保PostgreSQL服务正在运行
- 检查数据库连接参数
- 确认数据库用户权限

### 2. JWT Token 无效
- 检查 JWT_SECRET 配置
- 确认 Token 格式正确
- 验证 Token 是否过期

### 3. 权限验证失败
- 确认用户已分配角色
- 检查角色是否包含所需权限
- 验证权限名称是否正确

### 4. 依赖安装失败
- 确保Node.js版本 >= 18
- 清除npm缓存: `npm cache clean --force`
- 删除node_modules重新安装

## 📝 脚本命令

```bash
# 开发
npm run start:dev          # 开发模式启动
npm run start:debug        # 调试模式启动

# 构建
npm run build              # 构建项目
npm run start:prod         # 生产模式启动

# 代码质量
npm run lint               # 代码检查
npm run format             # 代码格式化

# 测试
npm run test               # 单元测试
npm run test:watch         # 监听模式测试
npm run test:cov           # 测试覆盖率
npm run test:e2e           # 端到端测试
```

## 🗄️ 知识库管理系统数据库设计

### 数据库表结构

本项目包含完整的知识库管理系统数据库设计，采用PostgreSQL数据库，遵循规范化设计原则。

#### 核心表结构

1. **知识库文件表 (knowledge_file)**
   - 支持文件夹和在线文档两种类型
   - 采用树形结构设计，支持无限层级
   - 包含审核状态管理和权限控制

2. **知识库章节表 (knowledge_chapter)**
   - 支持富文本内容和编辑器块数据
   - 支持章节的层级结构
   - 集成向量数据库支持

3. **变更记录表 (knowledge_change_record)**
   - 完整的变更历史记录
   - 支持审核流程管理
   - 记录详细的前后对比数据

4. **权限管理表**
   - `knowledge_file_role`: 文件角色权限表
   - `knowledge_file_manager`: 文件用户权限表
   - `knowledge_tag_role`: 角色标签绑定表

#### 数据库特性

- **枚举类型**: 使用PostgreSQL枚举类型保证数据一致性
- **外键约束**: 完整的外键关系保证数据完整性
- **检查约束**: 业务规则约束防止无效数据
- **索引优化**: 针对常用查询场景的索引设计
- **全文搜索**: 支持中文全文搜索功能
- **触发器**: 自动更新时间戳字段
- **视图**: 复杂查询的视图封装
- **存储过程**: 权限检查和数据查询的存储过程

#### 使用说明

```bash
# 执行数据库初始化脚本
psql -U postgres -d your_database -f database/knowledge_base_schema.sql

# 或者分步执行
psql -U postgres -d your_database -f database/init.sql
psql -U postgres -d your_database -f database/knowledge_base_schema.sql
```

### 数据库与代码层职责分工

本项目遵循明确的数据库与代码层职责分工原则：

#### 数据库层面实现
- ✅ 数据完整性约束（外键、检查约束、唯一约束）
- ✅ 基础索引和查询优化
- ✅ 枚举类型定义
- ✅ 触发器（自动更新时间戳）
- ✅ 复杂查询视图
- ✅ 性能优化存储过程

#### 代码层面实现
- ✅ 复杂业务逻辑（文件移动、权限检查等）
- ✅ 数据验证和转换
- ✅ 异常处理和错误管理
- ✅ 外部服务集成（通知、日志等）
- ✅ 缓存管理
- ✅ 权限控制逻辑

详细的分工说明请查看：[数据库与代码层职责分工文档](docs/数据库与代码层职责分工文档.md)

## 🔒 类型安全与代码质量

### TypeScript 类型安全
本项目采用生产级 TypeScript 类型定义，确保代码的类型安全：

#### 1. **认证相关类型**
```typescript
// 用户认证信息
interface AuthenticatedUser {
  userId: number;
  email: string;
  name?: string;
  roles: string[];
  permissions: string[];
}

// JWT 载荷
interface JwtPayload {
  sub: number;
  email: string;
  roles: string[];
  permissions: string[];
}
```

#### 2. **API 响应类型**
```typescript
// 登录响应
interface LoginResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    name: string;
    roles: UserRole[];
  };
}

// 错误响应
interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string;
}
```

#### 3. **通用类型**
```typescript
// 分页查询
interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

// API 响应基础类型
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}
```

### 代码质量保证

#### 1. **ESLint 配置**
- 使用 `@typescript-eslint` 规则
- 严格的类型检查
- 代码风格统一

#### 2. **Prettier 格式化**
- 自动代码格式化
- 统一的代码风格
- 提高代码可读性

#### 3. **类型安全原则**
- 避免使用 `any` 类型
- 明确的接口定义
- 严格的类型检查
- 运行时类型验证

### 生产环境最佳实践

#### 1. **类型定义原则**
- 所有 API 接口都有明确的返回类型
- 所有函数参数都有类型注解
- 避免隐式 `any` 类型
- 使用联合类型和字面量类型

#### 2. **错误处理**
- 统一的错误响应格式
- 类型安全的异常处理
- 详细的错误信息

#### 3. **代码组织**
- 类型定义集中管理
- 模块化的类型导入
- 清晰的接口分离

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目。

## 📞 支持

如有问题或建议，请查看：
1. 项目文档: `docs/权限管理系统文档.md`
2. 数据库设计文档: `docs/数据库与代码层职责分工文档.md`
3. API文档: http://localhost:3000/api
4. 数据库脚本: 
   - `database/init.sql` - 权限管理系统初始化脚本
   - `database/knowledge_base_schema.sql` - 知识库管理系统数据库脚本

---

**项目版本**: v1.0  
**最后更新**: 2024年  
**维护团队**: 开发团队