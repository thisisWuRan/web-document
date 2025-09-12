import { useMutation, useQuery, useQueryClient } from 'react-query';
import { message } from 'antd';
import { apiService } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { LoginRequest, RegisterRequest, UserProfileResponse } from '@/types/auth';

/**
 * 认证相关React Query hooks
 */

// 登录
export const useLogin = () => {
  const { login, setLoading } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation(
    async (loginData: LoginRequest) => {
      setLoading(true);
      const response = await apiService.login(loginData);
      return response;
    },
    {
      onSuccess: (data) => {
        // 将用户信息存储到状态中
        const userInfo = {
          userId: data.user.id,
          email: data.user.email,
          name: data.user.name,
          roles: data.user.roles.map(role => role.name),
          permissions: data.user.roles.flatMap(role => 
            role.permissions.map(permission => permission.name)
          ),
        };
        
        login(userInfo, data.access_token);
        message.success('登录成功');
        queryClient.invalidateQueries(['user', 'profile']);
      },
      onError: (error: any) => {
        message.error(error.response?.data?.message || '登录失败');
      },
      onSettled: () => {
        setLoading(false);
      },
    }
  );
};

// 注册
export const useRegister = () => {
  return useMutation(
    async (registerData: RegisterRequest) => {
      const response = await apiService.register(registerData);
      return response;
    },
    {
      onSuccess: () => {
        message.success('注册成功，请登录');
      },
      onError: (error: any) => {
        message.error(error.response?.data?.message || '注册失败');
      },
    }
  );
};

// 获取用户信息
export const useUserProfile = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery<UserProfileResponse>(
    ['user', 'profile'],
    () => apiService.getProfile(),
    {
      enabled: isAuthenticated,
      retry: false,
      onError: (error: any) => {
        if (error.response?.status === 401) {
          useAuthStore.getState().logout();
        }
      },
    }
  );
};

// 获取用户权限
export const useUserPermissions = () => {
  const { isAuthenticated } = useAuthStore();

  return useQuery(
    ['user', 'permissions'],
    () => apiService.getPermissions(),
    {
      enabled: isAuthenticated,
      retry: false,
    }
  );
};

// 登出
export const useLogout = () => {
  const { logout } = useAuthStore();
  const queryClient = useQueryClient();

  return useMutation(
    async () => {
      // 这里可以调用登出API（如果有的话）
      logout();
    },
    {
      onSuccess: () => {
        queryClient.clear();
        message.success('已退出登录');
      },
    }
  );
};
