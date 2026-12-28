import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('skyhack_user');
    return saved ? JSON.parse(saved) : null;
  });

  function login(userObj, token) {
    localStorage.setItem('skyhack_token', token);
    localStorage.setItem('skyhack_user', JSON.stringify(userObj));
    setUser(userObj);
  }

  function logout() {
    localStorage.removeItem('skyhack_token');
    localStorage.removeItem('skyhack_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
