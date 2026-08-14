import { useCallback, useState } from 'react';

export type SnackbarSeverity = 'success' | 'error';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
}

export function useSnackbar() {
  const [state, setState] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });

  const showError = useCallback((message: string) => setState({ open: true, message, severity: 'error' }), []);
  const showSuccess = useCallback((message: string) => setState({ open: true, message, severity: 'success' }), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  return { snackbarState: state, showError, showSuccess, close };
}
