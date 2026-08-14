export type OrderStatus = 'DRAFT' | 'SUBMITTED' | 'COMPLETED' | 'REJECTED';

export interface OrderItem {
  itemId: number;
  itemName: string;
  unit: string;
  quantity: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  neededByDate: string;
  createdAt: string;
  submittedAt: string | null;
  resolvedAt: string | null;
  creatorId: number;
  creatorUsername: string;
  creatorFullName: string;
  resolvedByUsername: string | null;
  transactionReference: string | null;
  resolutionNote: string | null;
  items: OrderItem[];
}

export interface OrderItemRequest {
  itemId: number;
  quantity: number;
}

export interface OrderRequest {
  neededByDate: string;
  items: OrderItemRequest[];
}

export interface CompleteOrderRequest {
  transactionReference: string;
  note?: string;
}

export interface RejectOrderRequest {
  note: string;
}
