import { useAuthStore } from '@/store/authStore';

/**
 * 权限检查工具函数
 */

/**
 * 检查用户是否有指定权限
 * @param permission 权限名称
 * @returns 是否有权限
 */
export const hasPermission = (permission: string): boolean => {
  const { user } = useAuthStore.getState();
  if (!user) return false;
  return user.permissions.includes(permission);
};

/**
 * 检查用户是否有指定角色
 * @param role 角色名称
 * @returns 是否有角色
 */
export const hasRole = (role: string): boolean => {
  const { user } = useAuthStore.getState();
  if (!user) return false;
  return user.roles.includes(role);
};

/**
 * 检查用户是否有任一指定权限
 * @param permissions 权限数组
 * @returns 是否有任一权限
 */
export const hasAnyPermission = (permissions: string[]): boolean => {
  const { user } = useAuthStore.getState();
  if (!user) return false;
  return permissions.some(permission => user.permissions.includes(permission));
};

/**
 * 检查用户是否有所有指定权限
 * @param permissions 权限数组
 * @returns 是否有所有权限
 */
export const hasAllPermissions = (permissions: string[]): boolean => {
  const { user } = useAuthStore.getState();
  if (!user) return false;
  return permissions.every(permission => user.permissions.includes(permission));
};

/**
 * 检查用户是否为管理员
 * @returns 是否为管理员
 */
export const isAdmin = (): boolean => {
  return hasRole('admin');
};

/**
 * 权限常量定义
 */
export const PERMISSIONS = {
  // 用户管理权限
  USERS_CREATE: 'users:create',
  USERS_READ: 'users:read',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  
  // 角色管理权限
  ROLES_CREATE: 'roles:create',
  ROLES_READ: 'roles:read',
  ROLES_UPDATE: 'roles:update',
  ROLES_DELETE: 'roles:delete',
  
  // 权限管理权限
  PERMISSIONS_CREATE: 'permissions:create',
  PERMISSIONS_READ: 'permissions:read',
  PERMISSIONS_UPDATE: 'permissions:update',
  PERMISSIONS_DELETE: 'permissions:delete',
} as const;

/**
 * 角色常量定义
 */
export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  MODERATOR: 'moderator',
} as const;
