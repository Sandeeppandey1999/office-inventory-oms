import { useState } from 'react';
import { Alert, Box, MenuItem, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import * as orderApi from '../api/orderApi';
import { getErrorMessage } from '../api/client';
import type { OrderStatus } from '../types/order';
import OrderTable from '../components/orders/OrderTable';

const STATUS_OPTIONS: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function OrdersListPage() {
  const [status, setStatus] = useState<OrderStatus | ''>('');

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['orders', status],
    queryFn: () => orderApi.listOrders(status || undefined),
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5">Requests</Typography>
        <TextField
          select
          size="small"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus | '')}
          sx={{ width: 180 }}
        >
          {STATUS_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {isError && <Alert severity="error">{getErrorMessage(error, 'Failed to load requests')}</Alert>}
      {isLoading && <Typography color="text.secondary">Loading…</Typography>}
      {data && <OrderTable orders={data} />}
    </Box>
  );
}
