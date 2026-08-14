import client from './client';
import type { Item } from '../types/item';

export function listItems(): Promise<Item[]> {
  return client.get('/items').then((res) => res.data);
}
