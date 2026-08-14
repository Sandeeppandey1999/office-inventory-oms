import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { Order } from '../../types/order';
import { formatDate } from '../../utils/format';
import OrderStatusChip from './OrderStatusChip';

export default function OrderTable({ orders }: { orders: Order[] }) {
  const navigate = useNavigate();

  if (orders.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">No requests to show.</Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Needed By</TableCell>
            <TableCell>Items</TableCell>
            <TableCell>Creator</TableCell>
            <TableCell>Created</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow
              key={order.id}
              hover
              onClick={() => navigate(`/orders/${order.id}`)}
              sx={{ cursor: 'pointer' }}
            >
              <TableCell>#{order.id}</TableCell>
              <TableCell>
                <OrderStatusChip status={order.status} />
              </TableCell>
              <TableCell>{formatDate(order.neededByDate)}</TableCell>
              <TableCell>{order.items.length} item{order.items.length === 1 ? '' : 's'}</TableCell>
              <TableCell>{order.creatorFullName}</TableCell>
              <TableCell>{formatDate(order.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
