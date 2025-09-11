/**
 * 通用类型定义
 * 生产级类型安全定义
 */

/**
 * 分页查询参数
 */
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * 分页响应类型
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * API 响应基础类型
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

/**
 * 数据库实体基础类型
 */
export interface BaseEntity {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 软删除实体类型
 */
export interface SoftDeleteEntity extends BaseEntity {
  isDeleted: boolean;
  deletedAt?: Date;
}

/**
 * 审核状态枚举
 */
export enum AuditStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

/**
 * 文件类型枚举
 */
export enum FileType {
  FOLDER = 'folder',
  DOCUMENT = 'document',
}

/**
 * 知识库类型枚举
 */
export enum KnowledgeType {
  FILE = 'file',
  CHAPTER = 'chapter',
}

/**
 * 权限操作类型
 */
export enum PermissionAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
}

/**
 * 资源类型枚举
 */
export enum ResourceType {
  USERS = 'users',
  ROLES = 'roles',
  PERMISSIONS = 'permissions',
  KNOWLEDGE_FILES = 'knowledge_files',
  KNOWLEDGE_CHAPTERS = 'knowledge_chapters',
}
