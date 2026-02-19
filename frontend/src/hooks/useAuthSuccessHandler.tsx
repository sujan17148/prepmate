import { useAuthContext } from '@/context/authContext';
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const useAuthSuccessHandler = () => {
  const { isAuthenticated } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (!isAuthenticated) return;
    const targetPath = location.state?.from?.pathname || '/dashboard';

    navigate(targetPath, { replace: true });
  }, [isAuthenticated, navigate, location]);
};
