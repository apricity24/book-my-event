import { api } from './client';
import type { AuthResponse, User } from './types';

export const register = (body: { name: string; email: string; password: string }) =>
  api<AuthResponse>('/auth/register', { method: 'POST', body });

export const login = (body: { email: string; password: string }) =>
  api<AuthResponse>('/auth/login', { method: 'POST', body });

export const fetchCurrentUser = () => api<{ user: User }>('/auth/me').then((r) => r.user);
