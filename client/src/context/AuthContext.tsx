import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types/index.js';
import storageService from '../services/storageService.js';

interface AuthContextType {
  user: User | null;
  activeRole: UserRole;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<User>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  switchRole: (role: UserRole) => User | null;
  refreshUser: () => void;
  resetDemoData: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => storageService.getCurrentUser());
  const [loading, setLoading] = useState<boolean>(false);

  const refreshUser = useCallback(() => {
    const current = storageService.getCurrentUser();
    setUser(current);
  }, []);

  useEffect(() => {
    const u = storageService.getCurrentUser();
    if (u) {
      storageService.ensureUpcomingClassReminder(u.id, u.activeRole);
    }

    const handleStorageUpdate = () => {
      setUser(storageService.getCurrentUser());
    };

    window.addEventListener('skillsync-storage-update', handleStorageUpdate);
    return () => window.removeEventListener('skillsync-storage-update', handleStorageUpdate);
  }, []);

  const login = async (email: string, password: string, rememberMe = true): Promise<User> => {
    setLoading(true);
    try {
      const loggedIn = storageService.login(email, password, rememberMe);
      storageService.ensureUpcomingClassReminder(loggedIn.id, loggedIn.activeRole);
      setUser(loggedIn);
      return loggedIn;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    // Compatibility shim if called directly
    if (data?.role === 'learner') {
      const u = storageService.registerLearner(data);
      setUser(u);
    }
  };

  const logout = () => {
    storageService.logout();
    setUser(null);
  };

  const switchRole = (role: UserRole): User | null => {
    const updated = storageService.switchActiveRole(role);
    if (updated) {
      storageService.ensureUpcomingClassReminder(updated.id, updated.activeRole);
      setUser(updated);
    }
    return updated;
  };

  const resetDemoData = () => {
    storageService.resetDemoData();
    setUser(null);
  };

  const activeRole: UserRole = user?.activeRole || 'learner';

  return (
    <AuthContext.Provider
      value={{
        user,
        activeRole,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
        switchRole,
        refreshUser,
        resetDemoData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
