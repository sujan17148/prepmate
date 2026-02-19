import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/authProvider';
import { Toaster } from 'sonner';
import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../services/queryClient';

type ProviderProps = {
  children: ReactNode;
};
export const Provider = ({ children }: ProviderProps) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BrowserRouter>
        <Toaster />
        {children}
      </BrowserRouter>
    </AuthProvider>
  </QueryClientProvider>
);
