import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';

interface Props {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onConfirm: (transactionReference: string, note: string) => void;
}

export default function CompleteOrderDialog({ open, submitting, onClose, onConfirm }: Props) {
  const [transactionReference, setTransactionReference] = useState('');
  const [note, setNote] = useState('');

  function handleClose() {
    setTransactionReference('');
    setNote('');
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Complete Request</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
        <TextField
          label="Transaction Reference"
          value={transactionReference}
          onChange={(e) => setTransactionReference(e.target.value)}
          required
          fullWidth
          autoFocus
        />
        <TextField
          label="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          fullWidth
          multiline
          minRows={2}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!transactionReference.trim() || submitting}
          onClick={() => onConfirm(transactionReference.trim(), note.trim())}
        >
          {submitting ? 'Saving…' : 'Mark Complete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
