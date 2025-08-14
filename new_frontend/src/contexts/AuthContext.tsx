import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '@/services/api';

interface User {
  id: number;
  email: string;
  role: 'consultant' | 'organization' | 'admin';
  firstName?: string;
  lastName?: string;
  avatar?: string;
  isVerified: boolean;
  isActive: boolean;
  onboardingCompleted: boolean;
  onboardingStep: number;
  createdAt: string;
  lastLogin?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User, rememberMe?: boolean) => void;
  logout: () => void;
  updateOnboardingStatus: (completed: boolean, step?: number) => void;
  refreshUser: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from storage and load user
  useEffect(() => {
    const initializeAuth = async () => {
      setIsLoading(true);
      
      const persistentToken = localStorage.getItem('token');
      const sessionToken = sessionStorage.getItem('token');
      const storedToken = persistentToken || sessionToken;
      
      if (storedToken) {
        setToken(storedToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        
        try {
          const { data } = await api.get('/auth/me');
          setUser(data.data.user);
        } catch (error) {
          console.error('Failed to fetch user on init:', error);
          // Clear invalid token from both storages
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          setToken(null);
          setUser(null);
          delete api.defaults.headers.common['Authorization'];
        }
      }
      
      setIsLoading(false);
    };
    
    initializeAuth();
  }, []);

  const login = (newToken: string, newUser: User, rememberMe: boolean = false) => {
    // Store token based on remember me preference
    if (rememberMe) {
      localStorage.setItem('token', newToken);
      // Remove from session storage if it exists
      sessionStorage.removeItem('token');
    } else {
      sessionStorage.setItem('token', newToken);
      // Remove from local storage if it exists
      localStorage.removeItem('token');
    }
    
    setToken(newToken);
    setUser(newUser);
    api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      // Clear token from both storages
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      setToken(null);
      setUser(null);
      delete api.defaults.headers.common['Authorization'];
    }
  };

  const updateOnboardingStatus = async (completed: boolean, step?: number) => {
    if (user) {
      try {
        // Make API call to persist changes
        await api.put('/auth/onboarding', { completed, step });
        
        // Update local state
        const updatedUser = {
          ...user,
          onboardingCompleted: completed,
          onboardingStep: step || user.onboardingStep
        };
        setUser(updatedUser);
      } catch (error) {
        console.error('Failed to update onboarding status:', error);
        // You might want to show a toast notification here
      }
    }
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const { data } = await api.get('/auth/me');
        setUser(data.data.user);
      } catch (error) {
        console.error('Failed to refresh user', error);
      }
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        token, 
        login, 
        logout, 
        updateOnboardingStatus, 
        refreshUser,
        updateUser,
        isAuthenticated: !!token && !!user, 
        isLoading 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};