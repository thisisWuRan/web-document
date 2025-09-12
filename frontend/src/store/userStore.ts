import { create } from 'zustand';
import { User } from '@/types/auth';

interface UserState {
  users: User[];
  currentUser: User | null;
  isLoading: boolean;
  setUsers: (users: User[]) => void;
  setCurrentUser: (user: User | null) => void;
  addUser: (user: User) => void;
  updateUser: (id: number, user: Partial<User>) => void;
  removeUser: (id: number) => void;
  setLoading: (loading: boolean) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  currentUser: null,
  isLoading: false,

  setUsers: (users: User[]) => {
    set({ users });
  },

  setCurrentUser: (user: User | null) => {
    set({ currentUser: user });
  },

  addUser: (user: User) => {
    const { users } = get();
    set({ users: [...users, user] });
  },

  updateUser: (id: number, userData: Partial<User>) => {
    const { users } = get();
    const updatedUsers = users.map((user) =>
      user.id === id ? { ...user, ...userData } : user
    );
    set({ users: updatedUsers });
  },

  removeUser: (id: number) => {
    const { users } = get();
    const filteredUsers = users.filter((user) => user.id !== id);
    set({ users: filteredUsers });
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading });
  },
}));
