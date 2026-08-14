import client from './client';
import type { UserProfile } from '../types/user';

export function getMe(): Promise<UserProfile> {
  return client.get('/users/me').then((res) => res.data);
}
