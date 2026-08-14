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
  onConfirm: (note: string) => void;
}

export default function RejectOrderDialog({ open, submitting, onClose, onConfirm }: Props) {
  const [note, setNote] = useState('');

  function handleClose() {
    setNote('');
    onClose();
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Reject Request</DialogTitle>
      <DialogContent sx={{ pt: 1 }}>
        <TextField
          label="Reason"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          required
          fullWidth
          multiline
          minRows={2}
          autoFocus
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button
          color="error"
          variant="contained"
          disabled={!note.trim() || submitting}
          onClick={() => onConfirm(note.trim())}
        >
          {submitting ? 'Saving…' : 'Reject'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
