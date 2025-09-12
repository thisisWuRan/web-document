import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { message } from 'antd';
import { LoginRequest, LoginResponse, RegisterRequest, UserProfileResponse, PermissionsResponse, User, ApiResponse } from '@/types/auth';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // 请求拦截器
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token过期或无效，清除本地存储并跳转到登录页
          localStorage.removeItem('access_token');
          localStorage.removeItem('user_info');
          window.location.href = '/login';
        } else if (error.response?.status >= 500) {
          message.error('服务器内部错误，请稍后重试');
        } else if (error.response?.data?.message) {
          message.error(error.response.data.message);
        } else {
          message.error('请求失败，请检查网络连接');
        }
        return Promise.reject(error);
      }
    );
  }

  // 认证相关API
  async login(loginData: LoginRequest): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/auth/login', loginData);
    return response.data;
  }

  async register(registerData: RegisterRequest): Promise<ApiResponse> {
    const response = await this.api.post<ApiResponse>('/auth/register', registerData);
    return response.data;
  }

  async getProfile(): Promise<UserProfileResponse> {
    const response = await this.api.get<UserProfileResponse>('/auth/profile');
    return response.data;
  }

  async getPermissions(): Promise<PermissionsResponse> {
    const response = await this.api.get<PermissionsResponse>('/auth/permissions');
    return response.data;
  }

  // 用户管理API
  async getUsers(): Promise<User[]> {
    const response = await this.api.get<User[]>('/users');
    return response.data;
  }

  async getUserById(id: number): Promise<User> {
    const response = await this.api.get<User>(`/users/${id}`);
    return response.data;
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const response = await this.api.post<User>('/users', userData);
    return response.data;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    const response = await this.api.patch<User>(`/users/${id}`, userData);
    return response.data;
  }

  async deleteUser(id: number): Promise<void> {
    await this.api.delete(`/users/${id}`);
  }

  // 健康检查
  async healthCheck(): Promise<any> {
    const response = await this.api.get('/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
