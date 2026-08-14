import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Toolbar,
  Typography,
} from '@mui/material';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AppShell() {
  const { auth, logout } = useAuth();
  const location = useLocation();

  const isOrdersActive =
    location.pathname === '/orders' ||
    (/^\/orders\/\d+$/.test(location.pathname));
  const isNewRequestActive = location.pathname === '/orders/new' || location.pathname.endsWith('/edit');
  const isProfileActive = location.pathname === '/profile';
  const isChangePasswordActive = location.pathname === '/change-password';

  function navButtonSx(active: boolean) {
    return {
      bgcolor: active ? 'rgba(255,255,255,0.9)' : 'transparent',
      color: active ? 'primary.main' : 'inherit',
      fontWeight: active ? 700 : 400,
      '&:hover': {
        bgcolor: active ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.15)',
      },
    };
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="static" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component={RouterLink} to="/orders"
            sx={{ color: 'inherit', textDecoration: 'none', flexGrow: 1 }}>
            Office Inventory
          </Typography>
          <Button color="inherit" component={RouterLink} to="/orders" sx={navButtonSx(isOrdersActive)}>
            Orders
          </Button>
          {auth?.role === 'CREATOR' && (
            <Button color="inherit" component={RouterLink} to="/orders/new" sx={navButtonSx(isNewRequestActive)}>
              New Request
            </Button>
          )}
          <Button color="inherit" component={RouterLink} to="/profile" sx={navButtonSx(isProfileActive)}>
            Profile
          </Button>
          <Button color="inherit" component={RouterLink} to="/change-password" sx={navButtonSx(isChangePasswordActive)}>
            Change Password
          </Button>
          {auth && (
            <Chip
              label={`${auth.fullName} · ${auth.role}`}
              size="small"
              sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: 'inherit' }}
            />
          )}
          <Button color="inherit" variant="outlined" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ py: 4, flexGrow: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
