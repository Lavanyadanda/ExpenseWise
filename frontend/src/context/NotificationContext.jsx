
import { createContext, useContext, useEffect, useState } from "react";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("expenseWiseNotifications")
      ) || [];
    } catch {
      return [];
    }
  });

  // Save notifications whenever the list changes
  useEffect(() => {
    localStorage.setItem(
      "expenseWiseNotifications",
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // Check whether notifications are enabled in Settings
  function areNotificationsEnabled() {
    try {
      const settings = JSON.parse(
        localStorage.getItem("expenseWiseSettings")
      );

      return settings?.notifications !== false;
    } catch {
      return true;
    }
  }

  // Add a new notification
  function addNotification({ title, message, type = "info" }) {
    if (!areNotificationsEnabled()) return;

    const newNotification = {
      id: `${Date.now()}-${Math.random()}`,
      title,
      message,
      type,
      date: new Date().toISOString(),
      read: false,
    };

    setNotifications((previous) => [
      newNotification,
      ...previous,
    ]);
  }

  // Mark one notification as read
  function markAsRead(id) {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }

  // Mark all notifications as read
  function markAllAsRead() {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  }

  // Remove all notifications
  function clearNotifications() {
    setNotifications([]);
  }

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// Custom hook to access notifications
export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider"
    );
  }

  return context;
}
