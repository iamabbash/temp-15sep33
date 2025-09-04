import { createContext, FunctionComponent, h } from 'preact';
import { useRef } from 'preact/hooks';
import { Toast } from 'primereact/toast';

interface ToastContextType {
  current: Toast | null;
}

export const ToastContext = createContext<ToastContextType | null>(null);

// Creating a Consumer explicitly for class components
export const ToastConsumer = ToastContext.Consumer;

export const ToastProvider: FunctionComponent = ({ children }) => {
  const toastRef = useRef<Toast>(null);

  return (
    <ToastContext.Provider value={toastRef}>
      <Toast ref={toastRef} />
      {children}
    </ToastContext.Provider>
  );
};