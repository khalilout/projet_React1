import { createContext, useContext, useState, useEffect } from 'react';
import { mockApi } from '../services/mockApi';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    const token = localStorage.getItem('api_token');

    // If we have a cached user but no token (old mock session), force re-login
    if (storedUser && !token) {
      localStorage.removeItem('currentUser');
    }

    const boot = async () => {
      try {
        if (token) {
          const me = await mockApi.me();
          setUser(me);
          localStorage.setItem('currentUser', JSON.stringify(me));
          return;
        }

        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch {
        localStorage.removeItem('api_token');
        localStorage.removeItem('currentUser');
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    boot();
  }, []);

  const login = async (username, password) => {
    const loggedUser = await mockApi.login(username, password);
    setUser(loggedUser);
    localStorage.setItem('currentUser', JSON.stringify(loggedUser));
  };

  const register = async (username, fullName, password) => {
    const newUser = await mockApi.register(username, fullName, password);
    setUser(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    try {
      await mockApi.logout();
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
