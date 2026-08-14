import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { auth } = useAuth();
  if (!auth) return null;

  const initials = auth.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <Box sx={{ maxWidth: 420 }}>
      <Typography variant="h5" gutterBottom>
        My Profile
      </Typography>
      <Paper sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <Avatar sx={{ width: 72, height: 72, bgcolor: 'primary.main', fontSize: 28 }}>{initials}</Avatar>
        <Typography variant="h6">{auth.fullName}</Typography>
        <Typography color="text.secondary">@{auth.username}</Typography>
        <Chip label={auth.role} color="primary" variant="outlined" />
      </Paper>
    </Box>
  );
}
