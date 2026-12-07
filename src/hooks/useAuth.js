import { useCallback, useEffect, useState } from 'react';
import {
  loginUser,
  logoutUser,
  registerUser,
  subscribeToAuthChanges
} from '../services/authService';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((profile) => {
      setUser(profile);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = useCallback(async (credentials) => {
    setAuthSubmitting(true);
    try {
      const profile = await loginUser(credentials);
      setUser(profile);
      return profile;
    } finally {
      setAuthSubmitting(false);
    }
  }, []);

  const handleRegister = useCallback(async (registrationData) => {
    setAuthSubmitting(true);
    try {
      const profile = await registerUser(registrationData);
      setUser(profile);
      return profile;
    } finally {
      setAuthSubmitting(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    authLoading,
    authSubmitting,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout
  };
}
