import { useCallback, useMemo, type PropsWithChildren } from 'react';

import { queryClient } from '../services/queryClient';
import { APP_QUERY_KEYS } from '../lib/queryKeys';
import { AuthContext, type AuthContextValue } from './authContext';
import { fetchCurrentUser, getCurrentAccessToken, logoutUser } from '@api/auth';
import { useQuery } from '@tanstack/react-query';

let isFirstMount = true;

type AuthProviderProps = PropsWithChildren;
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const { data: currentUser, isLoading } = useQuery({
    queryKey: APP_QUERY_KEYS.auth.me,
    queryFn: async () => {
      isFirstMount = false;
      return fetchCurrentUser();
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled: isFirstMount || !!getCurrentAccessToken(),
  });

  const signOut = useCallback(async () => {
    await logoutUser();
    queryClient.setQueryData(APP_QUERY_KEYS.auth.me, null);
    queryClient.removeQueries({ queryKey: APP_QUERY_KEYS.auth.me });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: Boolean(currentUser),
      isLoading,
      currentUser,
      signOut,
    }),
    [currentUser, isLoading, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
