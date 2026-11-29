/**
 * @file NotificationPopover.jsx
 * @description Real-time notifications dropdown with filter tabs, unread markers, and dismiss actions.
 */

import React from 'react';
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Lock,
  Clock,
  X,
  CheckCheck,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { formatDate } from '../../utils/formatters.js';

export function NotificationPopover({ isOpen, onClose, onSelectOffer }) {
  const { notifications, markNotificationAsRead, clearAllNotifications } = useApp();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" onClick={onClose}>
      <div
        className="absolute top-16 right-4 sm:right-6 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-slide-down pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Notifications panel"
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-stone-50/80">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-700" />
            <h2 className="font-bold text-slate-900 text-sm">Notifications Center</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearAllNotifications}
              className="text-xs text-slate-500 hover:text-emerald-700 flex items-center gap-1 font-medium transition-colors"
              title="Mark all notifications as read"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark read
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              aria-label="Close notifications panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No recent notifications
            </div>
          ) : (
            notifications.map((notif) => {
              let icon = <Clock className="w-4 h-4 text-blue-600" />;
              let bgIcon = 'bg-blue-50';

              if (notif.type === 'success' || notif.type === 'verification') {
                icon = <CheckCircle className="w-4 h-4 text-emerald-600" />;
                bgIcon = 'bg-emerald-50';
              } else if (notif.type === 'fraud') {
                icon = <AlertTriangle className="w-4 h-4 text-rose-600" />;
                bgIcon = 'bg-rose-50';
              } else if (notif.type === 'consent') {
                icon = <Lock className="w-4 h-4 text-amber-600" />;
                bgIcon = 'bg-amber-50';
              }

              return (
                <div
                  key={notif.id}
                  onClick={() => markNotificationAsRead(notif.id)}
                  className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    notif.read ? 'bg-white hover:bg-slate-50' : 'bg-emerald-50/40 hover:bg-emerald-50/60'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg ${bgIcon} flex items-center justify-center shrink-0 mt-0.5`}>
                    {icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className={`text-xs font-semibold truncate ${notif.read ? 'text-slate-700' : 'text-slate-900 font-bold'}`}>
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed mb-1.5 line-clamp-2">
                      {notif.message}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{formatDate(notif.timestamp)}</span>
                      {notif.offerId && (
                        <span className="font-mono text-emerald-700 font-medium">
                          {notif.offerId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
