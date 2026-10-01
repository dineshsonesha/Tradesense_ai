import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUser as useClerkUser } from '@clerk/react';
import { loginApi, registerApi, getMeApi } from '../services/api';

const AuthContext = createContext(null);

const ClerkAuthBridge = ({ children, setUser, setAuthModalOpen }) => {
  const { user: clerkUser, isLoaded } = useClerkUser();

  useEffect(() => {
    if (!isLoaded) return;
    if (!clerkUser) {
      setUser(null);
      setAuthModalOpen(false);
      return;
    }

    setUser({
      id: clerkUser.id,
      name: clerkUser.fullName || clerkUser.username || 'User',
      email: clerkUser.primaryEmailAddress?.emailAddress || '',
      clerkUser: true,
    });
    setAuthModalOpen(false);
  }, [clerkUser, isLoaded, setUser, setAuthModalOpen]);

  return children;
};

export const AuthProvider = ({ children, clerkEnabled = false }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'

  useEffect(() => {
    const savedUser = localStorage.getItem('tradesense_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        // Verify token in background
        getMeApi()
          .then((res) => {
            setUser({ ...parsed, ...res.data });
          })
          .catch(() => {
            // If token invalid, clear
            localStorage.removeItem('tradesense_user');
            setUser(null);
          });
      } catch (e) {
        localStorage.removeItem('tradesense_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await loginApi(email, password);
    const data = res.data;
    setUser(data);
    localStorage.setItem('tradesense_user', JSON.stringify(data));
    setAuthModalOpen(false);
    return data;
  };

  const register = async (name, email, password) => {
    const res = await registerApi(name, email, password);
    const data = res.data;
    setUser(data);
    localStorage.setItem('tradesense_user', JSON.stringify(data));
    setAuthModalOpen(false);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('tradesense_user');
    setUser(null);
  };

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        authModalOpen,
        authMode,
        openAuthModal,
        closeAuthModal,
        setAuthMode,
      }}
    >
      {clerkEnabled ? (
        <ClerkAuthBridge setUser={setUser} setAuthModalOpen={setAuthModalOpen}>
          {children}
        </ClerkAuthBridge>
      ) : children}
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
