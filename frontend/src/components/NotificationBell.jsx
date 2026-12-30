
import { useState } from "react";
import {
  Bell,
  X,
  CheckCheck,
  Trash2,
  Receipt,
  Wallet,
  Info,
  Check,
} from "lucide-react";

import { useNotifications } from "../context/NotificationContext";

function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
  } = useNotifications();

  function formatNotificationDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getNotificationIcon(type) {
    if (type === "expense") return <Receipt size={18} />;
    if (type === "income") return <Wallet size={18} />;
    return <Info size={18} />;
  }

  return (
    <div className="notification-container">
      {/* Notification bell */}
      <button
        type="button"
        className="notification-bell"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification panel */}
      {isOpen && (
        <div className="notification-panel">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <p>
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                  : "You're all caught up!"}
              </p>
            </div>

            <button
              type="button"
              className="notification-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              <X size={19} />
            </button>
          </div>

          {notifications.length > 0 && (
            <div className="notification-actions">
              <button
                type="button"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>

              <button
                type="button"
                onClick={clearNotifications}
              >
                <Trash2 size={15} />
                Clear all
              </button>
            </div>
          )}

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={30} />
                <strong>No notifications yet</strong>
                <p>
                  Your expense and income updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`notification-item ${
                    item.read ? "read" : "unread"
                  }`}
                >
                  <div
                    className={`notification-icon ${item.type || "info"}`}
                  >
                    {getNotificationIcon(item.type)}
                  </div>

                  <div className="notification-content">
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <span>
                      {formatNotificationDate(item.date)}
                    </span>
                  </div>

                  {!item.read && (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={() => markAsRead(item.id)}
                      title="Mark as read"
                      aria-label="Mark notification as read"
                    >
                      <Check size={16} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
