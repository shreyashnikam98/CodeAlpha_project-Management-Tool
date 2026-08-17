import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import UserAvatar from '../components/UserAvatar';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export const Notifications = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading notifications..." />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-500" />
            Notifications
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Stay informed about task assignments, comments, and project invites.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 transition-colors"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are all caught up! Notifications will appear when team members assign tasks or comment."
        />
      ) : (
        <div className="glass-card rounded-2xl divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              onClick={() => markAsRead(notif._id)}
              className={`p-4 sm:p-5 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors cursor-pointer ${
                !notif.isRead ? 'bg-indigo-50/30 dark:bg-indigo-950/20' : ''
              }`}
            >
              <UserAvatar user={notif.sender} size="md" />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-snug">
                  {notif.message}
                </p>
                <span className="text-xs text-gray-400 mt-1 block">
                  {new Date(notif.createdAt).toLocaleString([], {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>

              {!notif.isRead && (
                <Circle className="w-3 h-3 fill-indigo-600 text-indigo-600 shrink-0 mt-1" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
