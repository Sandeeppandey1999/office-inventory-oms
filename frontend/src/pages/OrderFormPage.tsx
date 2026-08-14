import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs, { type Dayjs } from 'dayjs';
import * as orderApi from '../api/orderApi';
import * as itemApi from '../api/itemApi';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import OrderItemsEditor, { type ItemRow } from '../components/orders/OrderItemsEditor';

export default function OrderFormPage() {
  const { id } = useParams();
  const orderId = id ? Number(id) : undefined;
  const isEditing = orderId !== undefined;
  const navigate = useNavigate();
  const { auth } = useAuth();
  const queryClient = useQueryClient();

  const [neededByDate, setNeededByDate] = useState<Dayjs | null>(dayjs().add(7, 'day'));
  const [rows, setRows] = useState<ItemRow[]>([{ itemId: '', quantity: 1 }]);
  const [formError, setFormError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(!isEditing);

  const { data: catalog } = useQuery({ queryKey: ['items'], queryFn: itemApi.listItems });

  const { data: existingOrder } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderApi.getOrder(orderId as number),
    enabled: isEditing,
  });

  useEffect(() => {
    if (!existingOrder || hydrated) return;

    if (existingOrder.status !== 'DRAFT' || existingOrder.creatorUsername !== auth?.username) {
      navigate(`/orders/${existingOrder.id}`, { replace: true });
      return;
    }

    setNeededByDate(dayjs(existingOrder.neededByDate));
    setRows(existingOrder.items.map((item) => ({ itemId: item.itemId, quantity: item.quantity })));
    setHydrated(true);
  }, [existingOrder, hydrated, auth, navigate]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const request = {
        neededByDate: (neededByDate as Dayjs).format('YYYY-MM-DD'),
        items: rows
          .filter((row): row is { itemId: number; quantity: number } => row.itemId !== '')
          .map((row) => ({ itemId: row.itemId, quantity: row.quantity })),
      };
      return isEditing ? orderApi.updateOrder(orderId as number, request) : orderApi.createOrder(request);
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', order.id] });
      navigate(`/orders/${order.id}`);
    },
    onError: (err) => setFormError(getErrorMessage(err, 'Could not save draft')),
  });

  const validRows = rows.filter((r) => r.itemId !== '');
  const canSave = neededByDate !== null && validRows.length > 0;

  if (isEditing && !hydrated) {
    return <Typography color="text.secondary">Loading…</Typography>;
  }

  return (
    <Box sx={{ maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Typography variant="h5">{isEditing ? `Edit Draft #${orderId}` : 'New Request'}</Typography>

      <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {formError && <Alert severity="error">{formError}</Alert>}

        <DatePicker
          label="Needed by"
          value={neededByDate}
          onChange={(value) => setNeededByDate(value)}
          slotProps={{ textField: { size: 'small' } }}
        />

        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Items
          </Typography>
          <OrderItemsEditor rows={rows} catalog={catalog ?? []} onChange={setRows} />
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            disabled={!canSave || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? 'Saving…' : 'Save Draft'}
          </Button>
          <Button variant="text" onClick={() => navigate(-1)}>
            Cancel
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
