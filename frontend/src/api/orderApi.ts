import client from './client';
import type {
  CompleteOrderRequest,
  Order,
  OrderRequest,
  OrderStatus,
  RejectOrderRequest,
} from '../types/order';

export function listOrders(status?: OrderStatus): Promise<Order[]> {
  return client.get('/orders', { params: status ? { status } : {} }).then((res) => res.data);
}

export function getOrder(id: number): Promise<Order> {
  return client.get(`/orders/${id}`).then((res) => res.data);
}

export function createOrder(request: OrderRequest): Promise<Order> {
  return client.post('/orders', request).then((res) => res.data);
}

export function updateOrder(id: number, request: OrderRequest): Promise<Order> {
  return client.put(`/orders/${id}`, request).then((res) => res.data);
}

export function deleteOrder(id: number): Promise<void> {
  return client.delete(`/orders/${id}`).then(() => undefined);
}

export function submitOrder(id: number): Promise<Order> {
  return client.post(`/orders/${id}/submit`).then((res) => res.data);
}

export function completeOrder(id: number, request: CompleteOrderRequest): Promise<Order> {
  return client.post(`/orders/${id}/complete`, request).then((res) => res.data);
}

export function rejectOrder(id: number, request: RejectOrderRequest): Promise<Order> {
  return client.post(`/orders/${id}/reject`, request).then((res) => res.data);
}
