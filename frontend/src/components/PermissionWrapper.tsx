import React from 'react';
import { hasPermission, hasRole, hasAnyPermission, hasAllPermissions } from '@/utils/permissions';

interface PermissionWrapperProps {
  children: React.ReactNode;
  permission?: string;
  role?: string;
  permissions?: string[];
  roles?: string[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
}

/**
 * 权限控制包装组件
 * 根据用户权限和角色控制子组件的显示
 */
export const PermissionWrapper: React.FC<PermissionWrapperProps> = ({
  children,
  permission,
  role,
  permissions,
  roles,
  requireAll = false,
  fallback = null,
}) => {
  let hasAccess = true;

  // 检查单个权限
  if (permission) {
    hasAccess = hasPermission(permission);
  }

  // 检查单个角色
  if (role) {
    hasAccess = hasAccess && hasRole(role);
  }

  // 检查多个权限
  if (permissions && permissions.length > 0) {
    if (requireAll) {
      hasAccess = hasAccess && hasAllPermissions(permissions);
    } else {
      hasAccess = hasAccess && hasAnyPermission(permissions);
    }
  }

  // 检查多个角色
  if (roles && roles.length > 0) {
    const hasAnyRole = roles.some(roleName => hasRole(roleName));
    hasAccess = hasAccess && hasAnyRole;
  }

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};

export default PermissionWrapper;
