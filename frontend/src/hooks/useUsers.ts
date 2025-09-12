import { useMutation, useQuery, useQueryClient } from 'react-query';
import { message } from 'antd';
import { apiService } from '@/services/api';
import { useUserStore } from '@/store/userStore';
import { User } from '@/types/auth';

/**
 * 用户管理相关React Query hooks
 */

// 获取所有用户
export const useUsers = () => {
  const { setUsers, setLoading } = useUserStore();

  return useQuery<User[]>(
    ['users'],
    async () => {
      setLoading(true);
      const users = await apiService.getUsers();
      setUsers(users);
      return users;
    },
    {
      onError: (error: any) => {
        message.error(error.response?.data?.message || '获取用户列表失败');
      },
      onSettled: () => {
        setLoading(false);
      },
    }
  );
};

// 获取单个用户
export const useUser = (id: number) => {
  return useQuery<User>(
    ['user', id],
    () => apiService.getUserById(id),
    {
      enabled: !!id,
      onError: (error: any) => {
        message.error(error.response?.data?.message || '获取用户信息失败');
      },
    }
  );
};

// 创建用户
export const useCreateUser = () => {
  const { addUser } = useUserStore();
  const queryClient = useQueryClient();

  return useMutation(
    async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
      const user = await apiService.createUser(userData);
      return user;
    },
    {
      onSuccess: (user) => {
        addUser(user);
        queryClient.invalidateQueries(['users']);
        message.success('用户创建成功');
      },
      onError: (error: any) => {
        message.error(error.response?.data?.message || '创建用户失败');
      },
    }
  );
};

// 更新用户
export const useUpdateUser = () => {
  const { updateUser } = useUserStore();
  const queryClient = useQueryClient();

  return useMutation(
    async ({ id, userData }: { id: number; userData: Partial<User> }) => {
      const user = await apiService.updateUser(id, userData);
      return { id, user };
    },
    {
      onSuccess: ({ id, user }) => {
        updateUser(id, user);
        queryClient.invalidateQueries(['users']);
        queryClient.invalidateQueries(['user', id]);
        message.success('用户更新成功');
      },
      onError: (error: any) => {
        message.error(error.response?.data?.message || '更新用户失败');
      },
    }
  );
};

// 删除用户
export const useDeleteUser = () => {
  const { removeUser } = useUserStore();
  const queryClient = useQueryClient();

  return useMutation(
    async (id: number) => {
      await apiService.deleteUser(id);
      return id;
    },
    {
      onSuccess: (id) => {
        removeUser(id);
        queryClient.invalidateQueries(['users']);
        message.success('用户删除成功');
      },
      onError: (error: any) => {
        message.error(error.response?.data?.message || '删除用户失败');
      },
    }
  );
};
