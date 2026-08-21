import React, { createContext, useState } from 'react';

export const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return sessionStorage.getItem('access_token') || localStorage.getItem('access_token');
  });
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('current_user') || localStorage.getItem('current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = (newToken, newUser) => {
    // Save to tab-isolated sessionStorage
    sessionStorage.setItem('access_token', newToken);
    sessionStorage.setItem('current_user', JSON.stringify(newUser));
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('currentUserRole', newUser.role);
    sessionStorage.setItem('currentUserId', newUser.user_id);

    // Also persist in localStorage for persistence across reloads
    localStorage.setItem('access_token', newToken);
    localStorage.setItem('current_user', JSON.stringify(newUser));

    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('current_user');
    sessionStorage.clear();
    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

