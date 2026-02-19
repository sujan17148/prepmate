import type { AuthToken, AuthUser } from '@api/auth';
import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';

export type AuthContextValue = {
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  currentUser: AuthUser | null;
  signOut: () => void;
  setAuthTokens: (tokens: AuthToken | null) => void;
  setCurrentUser: Dispatch<SetStateAction<AuthUser | null>>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
