/**
 * 认证相关类型定义
 * 生产级类型安全定义
 */

/**
 * JWT Payload 类型
 */
export interface JwtPayload {
  sub: number; // 用户ID
  email: string;
  roles: string[];
  permissions: string[];
  iat?: number; // 签发时间
  exp?: number; // 过期时间
}

/**
 * 认证用户类型
 */
export interface AuthenticatedUser {
  userId: number;
  email: string;
  name?: string;
  roles: string[];
  permissions: string[];
}

/**
 * 用户角色信息
 */
export interface UserRole {
  id: number;
  name: string;
  description?: string;
  permissions: UserPermission[];
}

/**
 * 用户权限信息
 */
export interface UserPermission {
  id: number;
  name: string;
  resource: string;
  action: string;
  description?: string;
}

/**
 * 登录响应类型
 */
export interface LoginResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    name: string;
    roles: UserRole[];
  };
}

/**
 * 用户信息响应类型
 */
export interface UserProfileResponse {
  id: number;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
}

/**
 * 权限响应类型
 */
export interface PermissionsResponse {
  permissions: string[];
}

/**
 * 请求上下文类型
 */
export interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}

/**
 * 错误响应类型
 */
export interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string;
  error?: string;
}
