import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Shield,
  UserCheck,
  X,
  AlertTriangle,
  Clock,
  FileText,
  Download
} from 'lucide-react';
import { useAuth, DEMO_USERS } from '../context/AuthContext.js';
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
  const { user, language, setLanguage, t, switchDemoUser, logout } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const demoRef = useRef<HTMLDivElement>(null);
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
      if (demoRef.current && !demoRef.current.contains(e.target as Node)) {
        setShowDemoMenu(false);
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
      <div className="px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Brand & Mobile Sidebar Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-[#134074] transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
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
                <span className="hidden sm:inline-block text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-blue-900/60 text-blue-200 border border-blue-700/50">
                  SIH PS000020
                </span>
              </div>
              <div className="text-[11px] text-slate-300 line-clamp-1">
                {t.orgName}
              </div>
            </div>
          </button>
        </div>

        {/* Center: SIH Demo Persona Switcher Bar */}
        <div className="hidden lg:flex items-center gap-1.5 bg-[#134074]/70 p-1 rounded-lg border border-blue-800/60 text-xs">
          <span className="text-[11px] font-medium text-blue-200 px-2 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden xl:inline">{t.switchDemoRole}</span>
          </span>
          {DEMO_USERS.map((demo) => {
            const isActive = user?.id === demo.id;
            return (
              <button
                key={demo.id}
                onClick={() => switchDemoUser(demo.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-300 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
                title={`${demo.name} (${demo.roleLabel}) - ${demo.description}`}
              >
                {demo.role === 'admin'
                  ? 'Admin'
                  : demo.id === 'u-head-roads'
                  ? 'HOD Roads'
                  : demo.id === 'u-head-water'
                  ? 'HOD Water'
                  : demo.id === 'u-officer-priya'
                  ? 'Officer Priya'
                  : 'Officer Bhavna'}
              </button>
            );
          })}
        </div>

        {/* Right: Language Selector, Notifications, User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Persona Switcher Dropdown */}
          <div className="relative lg:hidden" ref={demoRef}>
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="px-2 py-1 rounded bg-[#134074] text-xs text-blue-200 hover:text-white flex items-center gap-1 border border-blue-700"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-medium truncate max-w-[80px]">
                {user?.role === 'admin' ? 'Admin' : user?.role === 'department_head' ? 'HOD' : 'Officer'}
              </span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showDemoMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-slate-200 text-slate-800 z-50 p-2 text-xs">
                <div className="font-semibold text-slate-500 pb-1 border-b border-slate-100 mb-1 px-2">
                  Switch Demo Persona:
                </div>
                {DEMO_USERS.map((demo) => (
                  <button
                    key={demo.id}
                    onClick={() => {
                      switchDemoUser(demo.id);
                      setShowDemoMenu(false);
                    }}
                    className={`w-full text-left p-2 rounded hover:bg-slate-50 flex flex-col gap-0.5 transition-colors ${
                      user?.id === demo.id ? 'bg-blue-50 text-blue-900 font-semibold' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{demo.name}</span>
                      <span className="text-[10px] text-slate-500">{demo.roleLabel}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">{demo.departmentName}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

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

          {/* Download Project ZIP Button */}
          <a
            href="/api/download-project-zip"
            download="municipal-smarttrack-complete.zip"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs font-semibold border border-emerald-500/50 transition-colors shadow-xs"
            title="Download complete project source code ZIP for local VS Code execution"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span>Download ZIP</span>
          </a>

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
