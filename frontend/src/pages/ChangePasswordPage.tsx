import { useState, type FormEvent } from 'react';
import { Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import * as authApi from '../api/authApi';
import { getErrorMessage } from '../api/client';
import AppSnackbar from '../components/common/AppSnackbar';
import { useSnackbar } from '../hooks/useSnackbar';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { snackbarState, showError, showSuccess, close } = useSnackbar();

  const mutation = useMutation({
    mutationFn: () => authApi.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      showSuccess('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err) => showError(getErrorMessage(err, 'Could not change password')),
  });

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const canSubmit = currentPassword.length > 0 && newPassword.length >= 6 && newPassword === confirmPassword;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    mutation.mutate();
  }

  return (
    <Box sx={{ maxWidth: 420 }}>
      <Typography variant="h5" gutterBottom>
        Change Password
      </Typography>
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            helperText="At least 6 characters"
            required
            fullWidth
          />
          <TextField
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={mismatch}
            helperText={mismatch ? 'Passwords do not match' : ' '}
            required
            fullWidth
          />
          <Button type="submit" variant="contained" disabled={!canSubmit || mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Change Password'}
          </Button>
        </Box>
      </Paper>
      <AppSnackbar {...snackbarState} onClose={close} />
    </Box>
  );
}
