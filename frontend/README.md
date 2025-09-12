# 权限管理系统前端

基于 React + TypeScript + Ant Design 构建的现代化权限管理系统前端应用。

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 配置环境变量

```bash
cp env.example .env
```

编辑 `.env` 文件：

```env
REACT_APP_API_URL=http://localhost:3000
REACT_APP_TITLE=权限管理系统
REACT_APP_VERSION=1.0.0
```

### 启动开发服务器

```bash
npm start
```

应用将在 http://localhost:3000 启动

## 📁 项目结构

```
src/
├── components/        # 通用组件
│   ├── Layout.tsx     # 布局组件
│   ├── ProtectedRoute.tsx # 路由保护
│   └── PermissionWrapper.tsx # 权限控制
├── pages/             # 页面组件
│   ├── Login.tsx      # 登录页面
│   ├── Register.tsx   # 注册页面
│   ├── Dashboard.tsx  # 仪表板
│   └── Users.tsx      # 用户管理
├── hooks/             # 自定义Hooks
│   ├── useAuth.ts     # 认证相关Hooks
│   └── useUsers.ts    # 用户管理Hooks
├── services/          # API服务
│   └── api.ts         # API客户端
├── store/             # 状态管理
│   ├── authStore.ts   # 认证状态
│   └── userStore.ts   # 用户状态
├── types/             # 类型定义
│   ├── auth.ts        # 认证类型
│   └── common.ts      # 通用类型
├── utils/             # 工具函数
│   └── permissions.ts # 权限工具
├── App.tsx            # 主应用组件
├── index.tsx          # 应用入口
└── index.css          # 全局样式
```

## 🛠️ 可用脚本

### 开发

```bash
npm start              # 启动开发服务器
npm run build          # 构建生产版本
npm run test           # 运行测试
npm run eject          # 弹出配置（不可逆）
```

### 代码质量

```bash
npm run lint           # 代码检查
npm run lint:fix       # 自动修复代码问题
npm run type-check     # TypeScript类型检查
```

## 🎨 技术栈

- **React 18** - 用户界面库
- **TypeScript** - 类型安全
- **Ant Design** - UI组件库
- **React Router** - 路由管理
- **Zustand** - 状态管理
- **React Query** - 数据获取和缓存
- **React Hook Form** - 表单处理
- **Axios** - HTTP客户端

## 🔐 权限控制

### 组件权限控制

```tsx
import PermissionWrapper from '@/components/PermissionWrapper';

// 基于权限显示组件
<PermissionWrapper permission="users:create">
  <Button type="primary">创建用户</Button>
</PermissionWrapper>

// 基于角色显示组件
<PermissionWrapper role="admin">
  <Button type="primary">管理员功能</Button>
</PermissionWrapper>

// 多权限检查
<PermissionWrapper 
  permissions={['users:create', 'users:update']} 
  requireAll={false}
>
  <Button type="primary">用户操作</Button>
</PermissionWrapper>
```

### 权限工具函数

```tsx
import { hasPermission, hasRole, isAdmin } from '@/utils/permissions';

// 检查权限
if (hasPermission('users:create')) {
  // 有权限
}

// 检查角色
if (hasRole('admin')) {
  // 是管理员
}

// 检查是否为管理员
if (isAdmin()) {
  // 是管理员
}
```

## 📊 状态管理

### 认证状态

```tsx
import { useAuthStore } from '@/store/authStore';

const { user, isAuthenticated, login, logout } = useAuthStore();
```

### 用户数据

```tsx
import { useUserStore } from '@/store/userStore';

const { users, setUsers, addUser, updateUser, removeUser } = useUserStore();
```

## 🔌 API集成

### 使用React Query Hooks

```tsx
import { useUsers, useCreateUser } from '@/hooks/useUsers';

const { data: users, isLoading, error } = useUsers();
const createUserMutation = useCreateUser();

const handleCreate = async (userData) => {
  await createUserMutation.mutateAsync(userData);
};
```

### 直接API调用

```tsx
import { apiService } from '@/services/api';

const handleLogin = async (loginData) => {
  try {
    const response = await apiService.login(loginData);
    // 处理响应
  } catch (error) {
    // 处理错误
  }
};
```

## 🎯 功能特性

### 认证功能
- ✅ 用户登录/注册
- ✅ JWT Token管理
- ✅ 自动登录
- ✅ 权限验证

### 用户管理
- ✅ 用户列表展示
- ✅ 用户创建/编辑/删除
- ✅ 用户状态管理
- ✅ 分页和搜索

### 权限控制
- ✅ 组件级权限控制
- ✅ 路由保护
- ✅ 动态菜单
- ✅ 权限检查工具

### UI/UX
- ✅ 响应式设计
- ✅ 现代化界面
- ✅ 主题定制
- ✅ 国际化支持

## 🔧 开发指南

### 添加新页面

1. 在 `src/pages/` 创建页面组件
2. 在 `src/App.tsx` 添加路由
3. 在 `src/components/Layout.tsx` 添加菜单项

### 添加新API

1. 在 `src/services/api.ts` 添加API方法
2. 在 `src/hooks/` 创建对应的Hook
3. 在组件中使用Hook

### 权限控制

1. 使用 `PermissionWrapper` 组件包装需要权限控制的内容
2. 使用权限工具函数进行条件判断
3. 在路由配置中添加权限检查

## 🚀 部署

### 构建生产版本

```bash
npm run build
```

### 环境变量配置

生产环境需要配置以下环境变量：

```env
REACT_APP_API_URL=https://your-api-domain.com
REACT_APP_TITLE=权限管理系统
GENERATE_SOURCEMAP=false
```

### Docker部署

```dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 📝 注意事项

1. **环境变量**: 所有环境变量必须以 `REACT_APP_` 开头
2. **API地址**: 确保后端API服务正在运行
3. **权限配置**: 权限名称必须与后端保持一致
4. **类型安全**: 使用TypeScript确保类型安全
5. **错误处理**: 所有API调用都应该有错误处理

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 📄 许可证

本项目采用MIT许可证。
