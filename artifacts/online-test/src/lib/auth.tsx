import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@workspace/api-client-react/src/generated/api.schemas';
import { useGetMe } from '@workspace/api-client-react';
import { useLocation } from 'wouter';

interface AuthContextType {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!) : null
  );

  const { data: fetchedUser, isLoading, error } = useGetMe({
    query: { enabled: !!token, retry: false }
  });

  useEffect(() => {
    if (fetchedUser) {
      setUser(fetchedUser);
      localStorage.setItem('user', JSON.stringify(fetchedUser));
    } else if (error) {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }, [fetchedUser, error]);

  useEffect(() => {
    const originalFetch = window.fetch;
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      
      if (url.startsWith('/api')) {
        const currentToken = localStorage.getItem('token');
        if (currentToken) {
          init = init || {};
          init.headers = {
            ...init.headers,
            'Authorization': `Bearer ${currentToken}`
          };
        }
      }
      
      const response = await originalFetch(input, init);
      
      if (response.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          setLocation('/login');
        }
      }
      return response;
    };
    
    return () => {
      window.fetch = originalFetch;
    };
  }, [setLocation]);

  const setAuth = (newUser: User, newToken: string) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setLocation('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, setAuth, logout: handleLogout, isLoading: !!token && isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
