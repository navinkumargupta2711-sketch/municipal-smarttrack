import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Shield,
  X,
  AlertTriangle,
  Clock,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { SupportedLanguage } from '../translations.js';
import { NotificationItem } from '../types.js';
import { api } from '../api.js';

interface HeaderProps {
  onToggleSidebar: () => void;
  onOpenNotifications: () => void;
  onSelectFile: (fileId: string) => void;
  onNavigate: (page: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  onOpenNotifications,
  onSelectFile,
  onNavigate
}) => {
  const { user, language, setLanguage, t, logout } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.warn('Could not load notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifDropdown(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotifClick = async (notif: NotificationItem) => {
    if (!notif.read) {
      await api.markNotificationRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
    }
    setShowNotifDropdown(false);
    if (notif.fileId) {
      onSelectFile(notif.fileId);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#0B2545] text-white border-b border-[#134074] shadow-sm select-none">
      <div className="px-2 sm:px-4 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4">
        {/* Left: Brand & Mobile Sidebar Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-[#134074] transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer focus:outline-none min-w-0"
          >
            {/* AMC Official Emblem Motif */}
            <div className="w-9 h-9 rounded-lg bg-[#134074] border border-blue-400/40 flex items-center justify-center font-bold text-white shadow-sm flex-shrink-0">
              <span className="text-xs tracking-wider text-amber-300 font-serif">AMC</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm md:text-base tracking-tight text-white group-hover:text-blue-200 transition-colors">
                  {t.appName}
                </span>
              </div>
              <div className="hidden sm:block text-[11px] text-slate-300 line-clamp-1">
                {t.orgName}
              </div>
            </div>
          </button>
        </div>

        {/* Right: Language Selector, Notifications, User Profile */}
        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0">
          {/* Multilingual Selector */}
          <div className="flex items-center bg-[#134074] rounded-lg p-0.5 border border-blue-700/60">
            <Globe className="w-3.5 h-3.5 text-slate-300 ml-1.5 hidden sm:inline" />
            {(['en', 'gu', 'hi'] as SupportedLanguage[]).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-2 py-1 rounded text-xs transition-colors font-medium ${
                  language === lang
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {lang === 'en' ? 'EN' : lang === 'gu' ? 'ગુજ' : 'हिं'}
              </button>
            ))}
          </div>

          {/* Notification Center */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="relative p-2 rounded-lg text-slate-200 hover:text-white hover:bg-[#134074] transition-colors focus:outline-none"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0B2545] animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200 text-slate-900 z-50 overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-800">
                    <Bell className="w-4 h-4 text-blue-600" />
                    <span>{t.notifications}</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-100 text-rose-700 font-bold">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs text-blue-600 hover:text-blue-800 hover:underline font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-xs">
                      {t.noNotifications}
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleNotifClick(notif)}
                        className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex gap-3 text-xs ${
                          !notif.read ? 'bg-blue-50/50' : ''
                        }`}
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          {notif.type === 'high_risk' && (
                            <AlertTriangle className="w-4 h-4 text-rose-500" />
                          )}
                          {notif.type === 'escalation' && (
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                          )}
                          {notif.type === 'approval' && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          )}
                          {notif.type === 'assignment' && (
                            <FileText className="w-4 h-4 text-blue-500" />
                          )}
                          {notif.type === 'deadline' && (
                            <Clock className="w-4 h-4 text-orange-500" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800 flex items-center justify-between">
                            <span>{notif.title}</span>
                            <span className="text-[10px] text-slate-400 font-normal">
                              {new Date(notif.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <div className="text-slate-600 mt-0.5 line-clamp-2">
                            {notif.message}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-center">
                  <button
                    onClick={() => {
                      setShowNotifDropdown(false);
                      onOpenNotifications();
                    }}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
                  >
                    View All Notifications & Escalations
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Button & Dropdown */}
          <div className="relative" ref={userRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#134074] transition-colors focus:outline-none"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 border border-blue-300/40 flex items-center justify-center font-semibold text-xs text-white">
                {user?.name.charAt(0) || 'U'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold leading-tight line-clamp-1">
                  {user?.name}
                </div>
                <div className="text-[10px] text-blue-200 line-clamp-1">
                  {user?.role === 'admin'
                    ? t.roleAdmin
                    : user?.role === 'department_head'
                    ? t.roleHead
                    : t.roleOfficer}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-300 hidden md:inline" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 text-slate-800 z-50 p-3">
                <div className="pb-2 border-b border-slate-100">
                  <div className="font-bold text-sm text-slate-900">{user?.name}</div>
                  <div className="text-xs text-slate-500">{user?.designation}</div>
                  <div className="text-xs text-blue-600 font-medium mt-0.5">
                    {user?.departmentName}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">{user?.email}</div>
                </div>

                <div className="py-2 space-y-1">
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('departments');
                    }}
                    className="w-full text-left px-2 py-1.5 rounded text-xs hover:bg-slate-50 text-slate-700"
                  >
                    {t.navDepartments}
                  </button>
                  {user?.role === 'admin' && (
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate('admin');
                      }}
                      className="w-full text-left px-2 py-1.5 rounded text-xs hover:bg-slate-50 text-slate-700"
                    >
                      {t.navAdmin}
                    </button>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={async () => {
                      setShowUserMenu(false);
                      await logout();
                      onNavigate('landing');
                    }}
                    className="w-full text-left px-2 py-1.5 rounded text-xs text-rose-600 hover:bg-rose-50 font-medium flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.actionLogout}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
