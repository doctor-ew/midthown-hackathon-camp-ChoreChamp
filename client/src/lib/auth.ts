import { useState, useEffect } from 'react';

interface AuthUser {
  id: number;
  name: string;
  role: 'parent' | 'kid';
  points: number;
}

let currentUser: AuthUser | null = null;

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(currentUser);

  const switchUser = (newUser: AuthUser) => {
    currentUser = newUser;
    setUser(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
  };

  const logout = () => {
    currentUser = null;
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser && !currentUser) {
      const parsedUser = JSON.parse(savedUser);
      currentUser = parsedUser;
      setUser(parsedUser);
    }
  }, []);

  return {
    user,
    switchUser,
    logout,
    isParent: user?.role === 'parent',
    isKid: user?.role === 'kid',
  };
}
