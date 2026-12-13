import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/Api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('sc_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem('sc_user');
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('sc_token');

    if (!token) {
      setAuthLoading(false);
      return () => { active = false; };
    }

    api.get('/api/v1/users/me')
      .then((res) => {
        if (!active) return;
        const profile = res.data?.data ?? res.data;
        if (profile && typeof profile === 'object') {
          localStorage.setItem('sc_user', JSON.stringify(profile));
          setUser(profile);
        } else {
          throw new Error('Invalid profile response');
        }
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem('sc_token');
        localStorage.removeItem('sc_refresh_token');
        localStorage.removeItem('sc_user');
        setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = (userData, accessToken, refreshToken = null) => {
    localStorage.setItem('sc_token', accessToken);
    if (refreshToken) localStorage.setItem('sc_refresh_token', refreshToken);
    localStorage.setItem('sc_user', JSON.stringify(userData));
    setUser(userData);
  };

  const updateUser = (userData) => {
    localStorage.setItem('sc_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('sc_token');
    localStorage.removeItem('sc_refresh_token');
    localStorage.removeItem('sc_user');
    setUser(null);
  };

  const authInfo = {
    user,
    setUser,
    updateUser,
    login,
    logout,
    authLoading,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={authInfo}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
