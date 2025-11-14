import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api-client';
import { Role, User } from '../types/domain';
import { tokenStorage } from '../utils/token-storage';

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  signupClient: (payload: SignupPayload) => Promise<void>;
  signupLawyer: (payload: SignupPayload & { jurisdiction?: string; registrationId?: string }) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

interface SignupPayload {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(tokenStorage.getAccessToken());
  const [refreshToken, setRefreshToken] = useState<string | null>(tokenStorage.getRefreshToken());

  useEffect(() => {
    if (accessToken) {
      api
        .get('/auth/me', {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        .then((response) => {
          setUser(response.data.user);
        })
        .catch(() => {
          logout();
        });
    }
  }, []);

  useEffect(() => {
    tokenStorage.setAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    tokenStorage.setRefreshToken(refreshToken);
  }, [refreshToken]);

  const login = async (payload: { email: string; password: string }) => {
    const response = await api.post('/auth/login', payload);
    setAuthData(response.data);
    redirectAfterAuth(response.data.user.role);
  };

  const signupClient = async (payload: SignupPayload) => {
    await api.post('/auth/signup/client', payload);
    await login({ email: payload.email, password: payload.password });
  };

  const signupLawyer = async (payload: SignupPayload & { jurisdiction?: string; registrationId?: string }) => {
    await api.post('/auth/signup/lawyer', payload, {
      headers: { 'Content-Type': 'application/json' }
    });
    await login({ email: payload.email, password: payload.password });
  };

  const logout = () => {
    const refresh = tokenStorage.getRefreshToken();
    if (refresh) {
      api.post('/auth/logout', { refreshToken: refresh }).catch(() => undefined);
    }
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    tokenStorage.clear();
    navigate('/');
  };

  const setAuthData = (data: { accessToken: string; refreshToken: string; user: User }) => {
    setUser(data.user);
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
  };

  const redirectAfterAuth = (role: Role) => {
    if (role === Role.CLIENT) {
      navigate('/client/dashboard', { replace: true });
    } else if (role === Role.LAWYER) {
      navigate('/lawyer/marketplace', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user && accessToken),
      login,
      logout,
      signupClient,
      signupLawyer,
      setUser
    }),
    [user, accessToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthStore = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthStore must be used inside AuthProvider');
  }
  return ctx;
};


