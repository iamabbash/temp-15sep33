import { useContext, useCallback } from 'preact/hooks';
import { ToastContext } from '../ToastContext';

const summaryObject: { [key: string]: string } = {
  success: "Success",
  info: "Info",
  warn: "Warning",
  error: "Error"
};

export const useToast = () => {
  const toastRef = useContext(ToastContext);

  const showToast = useCallback((message: string, severity: 'success' | 'info' | 'warn' | 'error') => {
    if (!toastRef?.current) return;
    toastRef.current.show({ severity, summary: summaryObject[severity], detail: message, life: 5000 });
  }, [toastRef]);

  return showToast;
};