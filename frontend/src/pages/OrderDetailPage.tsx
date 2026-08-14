import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import * as orderApi from '../api/orderApi';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatDateTime } from '../utils/format';
import OrderStatusChip from '../components/orders/OrderStatusChip';
import CompleteOrderDialog from '../components/orders/CompleteOrderDialog';
import RejectOrderDialog from '../components/orders/RejectOrderDialog';
import AppSnackbar from '../components/common/AppSnackbar';
import { useSnackbar } from '../hooks/useSnackbar';

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">{value ?? '—'}</Typography>
    </Box>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const navigate = useNavigate();
  const { auth } = useAuth();
  const queryClient = useQueryClient();
  const { snackbarState, showError, showSuccess, close } = useSnackbar();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);

  const { data: order, isLoading, isError, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderApi.getOrder(orderId),
  });

  const submitMutation = useMutation({
    mutationFn: () => orderApi.submitOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (err) => showError(getErrorMessage(err, 'Could not submit request')),
  });

  const deleteMutation = useMutation({
    mutationFn: () => orderApi.deleteOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      navigate('/orders', { replace: true });
    },
    onError: (err) => {
      setDeleteOpen(false);
      showError(getErrorMessage(err, 'Could not delete draft'));
    },
  });

  const completeMutation = useMutation({
    mutationFn: (payload: { transactionReference: string; note: string }) =>
      orderApi.completeOrder(orderId, {
        transactionReference: payload.transactionReference,
        note: payload.note || undefined,
      }),
    onSuccess: () => {
      setCompleteOpen(false);
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      showSuccess('Request marked as complete');
    },
    onError: (err) => showError(getErrorMessage(err, 'Could not complete request')),
  });

  const rejectMutation = useMutation({
    mutationFn: (note: string) => orderApi.rejectOrder(orderId, { note }),
    onSuccess: () => {
      setRejectOpen(false);
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      showSuccess('Request rejected');
    },
    onError: (err) => showError(getErrorMessage(err, 'Could not reject request')),
  });

  if (isLoading) return <Typography color="text.secondary">Loading…</Typography>;
  if (isError || !order) {
    return <Alert severity="error">{getErrorMessage(error, 'Request not found')}</Alert>;
  }

  const isOwnerDraft = auth?.role === 'CREATOR' && auth.username === order.creatorUsername && order.status === 'DRAFT';
  const canAction = auth?.role === 'PURCHASER' && order.status === 'SUBMITTED';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, maxWidth: 900 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="h5">Request #{order.id}</Typography>
        <OrderStatusChip status={order.status} />
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          <Field label="Creator" value={order.creatorFullName} />
          <Field label="Needed By" value={formatDate(order.neededByDate)} />
          <Field label="Created" value={formatDateTime(order.createdAt)} />
          <Field label="Submitted" value={formatDateTime(order.submittedAt)} />
          {order.resolvedAt && (
            <>
              <Field label="Resolved" value={formatDateTime(order.resolvedAt)} />
              <Field label="Resolved By" value={order.resolvedByUsername} />
              <Field label="Transaction Reference" value={order.transactionReference} />
              <Field label="Note" value={order.resolutionNote} />
            </>
          )}
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Items
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell>Unit</TableCell>
              <TableCell align="right">Quantity</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.itemId}>
                <TableCell>{item.itemName}</TableCell>
                <TableCell>{item.unit}</TableCell>
                <TableCell align="right">{item.quantity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      {isOwnerDraft && (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate(`/orders/${order.id}/edit`)}>
            Edit
          </Button>
          <Button variant="outlined" color="error" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
          <Button
            variant="contained"
            onClick={() => submitMutation.mutate()}
            disabled={submitMutation.isPending || order.items.length === 0}
          >
            {submitMutation.isPending ? 'Submitting…' : 'Submit Request'}
          </Button>
        </Box>
      )}

      {canAction && (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" color="error" onClick={() => setRejectOpen(true)}>
            Reject
          </Button>
          <Button variant="contained" onClick={() => setCompleteOpen(true)}>
            Mark Complete
          </Button>
        </Box>
      )}

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete draft?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently delete draft request #{order.id}. This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button color="error" onClick={() => deleteMutation.mutate()} disabled={deleteMutation.isPending}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <CompleteOrderDialog
        open={completeOpen}
        submitting={completeMutation.isPending}
        onClose={() => setCompleteOpen(false)}
        onConfirm={(transactionReference, note) => completeMutation.mutate({ transactionReference, note })}
      />

      <RejectOrderDialog
        open={rejectOpen}
        submitting={rejectMutation.isPending}
        onClose={() => setRejectOpen(false)}
        onConfirm={(note) => rejectMutation.mutate(note)}
      />

      <AppSnackbar {...snackbarState} onClose={close} />
    </Box>
  );
}
