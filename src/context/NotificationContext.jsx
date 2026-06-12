import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('notificationSettings');
    return saved ? JSON.parse(saved) : {
      enabled: false,
      dailyReminderEnabled: true,
      reminderTime: '20:00', // Default 8 PM
      budgetAlerts: true,
      weeklySummary: true,
      lastDailyReminder: null,
      lastWeeklySummary: null
    };
  });

  const [permission, setPermission] = useState('default');

  // Sync settings with localStorage
  useEffect(() => {
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
  }, [settings]);

  // Request browser permission
  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn('This browser does not support desktop notifications');
      return false;
    }

    try {
      const res = await Notification.requestPermission();
      setPermission(res);
      
      if (res === 'granted') {
        new Notification('Success! 🎉', {
          body: 'You will now receive smart expense updates.',
          icon: '/favicon.ico'
        });
        return true;
      }
    } catch (err) {
      console.error('Error requesting notification permission:', err);
    }
    return false;
  }, []);

  // Sync settings with localStorage
  useEffect(() => {
    if (settings) {
      localStorage.setItem('notificationSettings', JSON.stringify(settings));
    }
  }, [settings]);

  // Update permission state on mount
  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  // Trigger a native notification
  const sendNotification = useCallback((title, options = {}) => {
    if (settings.enabled && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          ...options
        });
      } catch (err) {
        console.error('Error sending notification:', err);
      }
    }
  }, [settings.enabled]);

  const toggleAll = useCallback(async (val) => {
    // If turning ON and permission not granted, try to request it
    if (val && Notification.permission !== 'granted') {
      requestPermission(); // Trigger request but don't block state update
    }
    updateSettings({ enabled: val });
  }, [updateSettings, requestPermission]);

  return (
    <NotificationContext.Provider value={{ 
      settings, 
      updateSettings, 
      toggleAll, 
      sendNotification,
      permission 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
