import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { RoleNotification } from '../types/index.js';
import { useAuth } from './AuthContext.js';
import storageService from '../services/storageService.js';

interface NotificationContextType {
  notifications: RoleNotification[];
  unreadCount: number;
  otherRoleUnreadCount: number;
  fetchNotifications: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, activeRole } = useAuth();
  const [notifications, setNotifications] = useState<RoleNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [otherRoleUnreadCount, setOtherRoleUnreadCount] = useState<number>(0);

  const fetchNotifications = useCallback(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setOtherRoleUnreadCount(0);
      return;
    }
    const list = storageService.getNotificationsForUserRole(user.id, activeRole);
    const count = storageService.getUnreadCountForUserRole(user.id, activeRole);
    const otherRole = activeRole === 'learner' ? 'teacher' : 'learner';
    const hasOtherProfile = otherRole === 'learner' ? Boolean(user.learnerProfile) : Boolean(user.teacherProfile);
    const otherCount = hasOtherProfile ? storageService.getUnreadCountForUserRole(user.id, otherRole) : 0;

    setNotifications(list);
    setUnreadCount(count);
    setOtherRoleUnreadCount(otherCount);
  }, [user, activeRole]);

  useEffect(() => {
    fetchNotifications();
    const handleUpdate = () => fetchNotifications();
    window.addEventListener('skillsync-storage-update', handleUpdate);
    return () => window.removeEventListener('skillsync-storage-update', handleUpdate);
  }, [fetchNotifications]);

  const markAsRead = (id: string) => {
    storageService.markNotificationRead(id);
    fetchNotifications();
  };

  const markAllAsRead = () => {
    if (!user) return;
    storageService.markAllNotificationsRead(user.id, activeRole);
    fetchNotifications();
  };

  const deleteNotification = (id: string) => {
    storageService.deleteNotification(id);
    fetchNotifications();
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        otherRoleUnreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
