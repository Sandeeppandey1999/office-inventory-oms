import client from './client';
import type { StoredAuth } from './authStorage';

export function login(username: string, password: string): Promise<StoredAuth> {
  return client.post('/auth/login', { username, password }).then((res) => res.data);
}

export function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  return client
    .post('/auth/change-password', { currentPassword, newPassword })
    .then(() => undefined);
}
