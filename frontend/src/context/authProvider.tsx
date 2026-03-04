import { useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { queryClient } from '../services/queryClient';
import { APP_QUERY_KEYS } from '../lib/queryKeys';
import { toast } from 'sonner';
import { AuthContext, type AuthContextValue } from './authContext';
import {
  fetchCurrentUser,
  logoutUser,
  refreshAccessToken,
  setCurrentAccessToken,
  type AuthToken,
  type AuthUser,
} from '@api/auth';

type AuthProviderProps = PropsWithChildren;
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const hasInitializeRef = useRef(false);

  const signOut = useCallback(async () => {
    await logoutUser();
    setAccessToken(null);
    setCurrentUser(null);
    setCurrentAccessToken(null);
    queryClient.removeQueries({ queryKey: APP_QUERY_KEYS.root, exact: false });
  }, []);

  const setAuthTokens = useCallback((tokens: AuthToken | null) => {
    if (!tokens) {
      setAccessToken(null);
      setCurrentUser(null);
      setCurrentAccessToken(null);
      return;
    }
    setAccessToken(tokens.accessToken);
    setCurrentAccessToken(tokens.accessToken);
  }, []);

  //load tokens on initial load
  useEffect(() => {
    if (hasInitializeRef.current) return;

    const initAuth = async () => {
      try {
        const tokens = await refreshAccessToken();
        if (tokens?.accessToken) {
          setCurrentAccessToken(tokens.accessToken);
          setAuthTokens(tokens);
          const currentUser = await fetchCurrentUser();
          setCurrentUser(currentUser);
        } else {
          await signOut();
        }
      } catch {
        await signOut();
      } finally {
        setIsLoading(false);
        hasInitializeRef.current = true;
      }
    };
    initAuth();
  }, [setAuthTokens, signOut]);

  //periodic token refresh
  useEffect(() => {
    if (!hasInitializeRef.current || !accessToken) return;
    const interval = setInterval(
      async () => {
        try {
          const tokens = await refreshAccessToken();
          if (tokens?.accessToken) {
            setAuthTokens(tokens);
          } else {
            toast.error('Session expired, signing out');
            await signOut();
          }
        } catch {
          toast.error('Periodic token refresh failed');
          await signOut();
        }
      },
      14 * 60 * 1000,
    );

    return () => clearInterval(interval);
  }, [setAuthTokens, signOut, accessToken]);

  // Keep access token synced with API
  useEffect(() => {
    if (accessToken) setCurrentAccessToken(accessToken);
  }, [accessToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      isAuthenticated: Boolean(accessToken && currentUser),
      isLoading,
      currentUser,
      signOut,
      setAuthTokens,
      setCurrentUser,
    }),
    [accessToken, currentUser, isLoading, signOut, setAuthTokens],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
