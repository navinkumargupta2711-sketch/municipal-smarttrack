import React from 'react';
import {
  LayoutDashboard,
  Building2,
  FolderOpen,
  PlusCircle,
  QrCode,
  TrendingUp,
  ClockAlert,
  Users2,
  FileSpreadsheet,
  History,
  Calendar,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenNewFile: () => void;
  onOpenQRScanner: () => void;
    mobileOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  onOpenNewFile,
  onOpenQRScanner,
  mobileOpen,
  onClose,
}) => {
  const { user, t } = useAuth();

  const navItems = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'departments', label: t.navDepartments, icon: Building2 },
    { id: 'files', label: t.navFiles, icon: FolderOpen },
    { id: 'predictive', label: t.navPredictive, icon: TrendingUp, highlight: true },
    { id: 'sla', label: t.navSLA, icon: ClockAlert },
    { id: 'workload', label: t.navWorkload, icon: Users2 },
    { id: 'reports', label: t.navReports, icon: FileSpreadsheet },
    { id: 'audit', label: t.navAuditLogs, icon: History },
    { id: 'calendar', label: t.navCalendar, icon: Calendar },
  ];

  if (user?.role === 'admin') {
    navItems.push({ id: 'admin', label: t.navAdmin, icon: ShieldCheck, highlight: false });
  }

  return (
    <aside
  className={`
    fixed inset-y-0 left-0 z-50
    w-64 bg-[#0B2545] border-r border-[#134074]
    text-slate-200 flex flex-col
    transform transition-transform duration-300
    md:relative md:translate-x-0 md:z-20
    ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
    ${collapsed ? 'md:w-16' : 'md:w-64'}
  `}
>
      {/* Quick Action Buttons */}
      <div className="p-3 border-b border-[#134074] space-y-2">
        <button
          onClick={onOpenNewFile}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-400"
          title={t.actionCreateFile}
        >
          <PlusCircle className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span className="truncate">{t.actionCreateFile}</span>}
        </button>

        <button
          onClick={onOpenQRScanner}
          className="w-full bg-[#134074] hover:bg-[#1D4ED8] text-blue-100 hover:text-white font-medium text-xs py-1.5 px-3 rounded-lg flex items-center justify-center gap-2 border border-blue-700/50 transition-all focus:outline-none"
          title={t.actionScanQR}
        >
          <QrCode className="w-4 h-4 flex-shrink-0 text-amber-300" />
          {!collapsed && <span className="truncate">{t.navQRTracker}</span>}
        </button>
      </div>

      {/* Main Navigation List */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-blue-700/80 text-white shadow-xs font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              } ${item.highlight ? 'relative' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  isActive ? 'text-amber-300' : 'text-slate-400 group-hover:text-blue-300'
                }`}
              />
              {!collapsed && (
                <div className="flex items-center justify-between flex-1 truncate">
                  <span className="truncate">{item.label}</span>
                  {item.highlight && (
                    <span className="ml-1 text-[10px] bg-blue-500/30 text-blue-200 border border-blue-400/40 px-1 rounded flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                      AI
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse Toggle Footer */}
      <div className="p-3 border-t border-[#134074] flex items-center justify-between">
        {!collapsed && (
          <div className="text-[10px] text-slate-400 truncate">
            <div>AMC Civic Engine v2.4</div>
            <div className="text-amber-300 font-mono">PS000020 Mode</div>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors mx-auto"
          aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
