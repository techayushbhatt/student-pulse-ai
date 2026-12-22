import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, studentService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('studentpulse_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('studentpulse_token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('studentpulse_token');
      if (storedToken) {
        try {
          const res = await authService.getMe();
          if (res.data.success) {
            setUser(res.data.user);
            setProfile(res.data.profile);
            localStorage.setItem('studentpulse_user', JSON.stringify(res.data.user));
          }
        } catch (err) {
          console.warn('Session verification failed, logging out:', err.message);
          logout();
        }
      }
      setIsLoading(false);
    };

    initializeAuth();
  }, []);

  const finalizeSession = async (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('studentpulse_token', newToken);
    localStorage.setItem('studentpulse_user', JSON.stringify(userData));

    try {
      const profRes = await studentService.getProfile();
      if (profRes.data.success) {
        setProfile(profRes.data.data.profile);
      }
    } catch (e) {
      console.error('Failed to load profile on login:', e);
    }
    return userData;
  };

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    if (res.data.success) {
      if (res.data.requiresOtp) {
        return res.data;
      }
      if (res.data.token) {
        await finalizeSession(res.data.token, res.data.user);
        return res.data;
      }
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const verifyLoginOtp = async (otpSessionId, otp) => {
    const res = await authService.verifyOtp({ otpSessionId, otp });
    if (res.data.success && res.data.token) {
      return finalizeSession(res.data.token, res.data.user);
    }
    throw new Error(res.data.message || 'OTP verification failed');
  };

  const resendLoginOtp = async (otpSessionId) => {
    const res = await authService.resendOtp({ otpSessionId });
    if (res.data.success) {
      return res.data;
    }
    throw new Error(res.data.message || 'Failed to resend OTP');
  };

  const register = async (formData) => {
    const res = await authService.register(formData);
    if (res.data.success) {
      if (res.data.requiresOtp) {
        return res.data;
      }
      if (res.data.token) {
        await finalizeSession(res.data.token, res.data.user);
        return res.data;
      }
    }
    throw new Error(res.data.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('studentpulse_token');
    localStorage.removeItem('studentpulse_user');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  const refreshUser = async () => {
    try {
      const res = await authService.getMe();
      if (res.data.success) {
        setUser(res.data.user);
        setProfile(res.data.profile);
        localStorage.setItem('studentpulse_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        verifyLoginOtp,
        resendLoginOtp,
        register,
        logout,
        refreshUser,
        setProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
