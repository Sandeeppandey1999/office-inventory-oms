import { Chip } from '@mui/material';
import type { OrderStatus } from '../../types/order';

const COLORS: Record<OrderStatus, 'default' | 'info' | 'success' | 'error'> = {
  DRAFT: 'default',
  SUBMITTED: 'info',
  COMPLETED: 'success',
  REJECTED: 'error',
};

export default function OrderStatusChip({ status }: { status: OrderStatus }) {
  return <Chip label={status} color={COLORS[status]} size="small" />;
}
