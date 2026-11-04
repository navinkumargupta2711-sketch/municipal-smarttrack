import React, { useEffect, useState } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  PlusCircle,
  QrCode,
  FileSpreadsheet,
  Building2,
  Calendar,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Users2
} from 'lucide-react';
import { DashboardStats, MunicipalFile } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface DashboardProps {
  onOpenNewFile: () => void;
  onOpenQRScanner: () => void;
  onSelectFile: (fileId: string) => void;
  onNavigate: (page: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onOpenNewFile,
  onOpenQRScanner,
  onSelectFile,
  onNavigate
}) => {
  const { user, t, selectedDepartment } = useAuth();
  
const [stats, setStats] = useState<DashboardStats | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

const fetchStats = async () => {
  try {
    setError(null);
    const data = await api.getDashboardStats();
    setStats(data);
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    setError(
      err instanceof Error ? err.message : 'Unable to load dashboard data.'
    );
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchStats();
  const interval = setInterval(fetchStats, 10000);
  return () => clearInterval(interval);
}, [user, selectedDepartment]);

if (loading) {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="flex items-center gap-3 text-slate-500 text-sm">
        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading Municipal SmartTrack dashboard...</span>
      </div>
    </div>
  );
}

if (error || !stats) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="text-xl font-bold text-slate-800">
        Dashboard data could not be loaded
      </h2>
      <p className="text-sm text-red-600 break-words">
        {error || 'No dashboard data received from the server.'}
      </p>
      <button
        onClick={() => {
          setLoading(true);
          fetchStats();
        }}
        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
      >
        Retry
      </button>
    </div>
  );
}
  const { kpis, statusCounts, departmentPendingChart, priorityAlerts, upcomingDeadlines, recentActivities } = stats;

  // Pie chart calculation
  const totalStatus =
    statusCounts.submitted +
    statusCounts.under_review +
    statusCounts.pending_head_approval +
    statusCounts.pending_admin_approval +
    statusCounts.approved +
    statusCounts.rejected +
    statusCounts.returned || 1;

  const statusSegments = [
    { label: t.statusSubmitted, count: statusCounts.submitted, color: '#3B82F6' },
    { label: t.statusUnderReview, count: statusCounts.under_review, color: '#8B5CF6' },
    { label: t.statusPendingHead, count: statusCounts.pending_head_approval, color: '#F59E0B' },
    { label: t.statusPendingAdmin, count: statusCounts.pending_admin_approval, color: '#EC4899' },
    { label: t.statusApproved, count: statusCounts.approved, color: '#10B981' },
    { label: t.statusRejected, count: statusCounts.rejected, color: '#EF4444' },
    { label: t.statusReturned, count: statusCounts.returned, color: '#6B7280' },
  ];

  // SVG Pie chart arc computation
  let cumulativeAngle = 0;
  const pieSlices = statusSegments.map((seg) => {
    const fraction = seg.count / totalStatus;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + fraction * 360;
    cumulativeAngle = endAngle;

    const x1 = 50 + 40 * Math.cos((Math.PI * (startAngle - 90)) / 180);
    const y1 = 50 + 40 * Math.sin((Math.PI * (startAngle - 90)) / 180);
    const x2 = 50 + 40 * Math.cos((Math.PI * (endAngle - 90)) / 180);
    const y2 = 50 + 40 * Math.sin((Math.PI * (endAngle - 90)) / 180);
    const largeArc = fraction > 0.5 ? 1 : 0;

    const pathData =
      fraction >= 0.999
        ? `M 50 10 A 40 40 0 1 1 49.99 10 Z`
        : `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`;

    return {
      ...seg,
      pathData,
      fraction
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Action Buttons */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800">
              {user?.role === 'admin'
                ? 'Executive Civic Command Center'
                : user?.role === 'department_head'
                ? `Department Head Portal • ${user.departmentName}`
                : `Municipal Scrutiny Desk • ${user?.name}`}
            </span>
            <span className="text-slate-400 text-xs">·</span>
            <span className="text-slate-500 text-xs">Live Database Synced</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            {t.navDashboard}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time monitoring of municipal file life-cycles, SLA compliance, and delay predictions across Ahmedabad.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenNewFile}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.actionCreateFile}</span>
          </button>

          <button
            onClick={onOpenQRScanner}
            className="bg-[#134074] hover:bg-[#1C4E8A] text-white text-xs font-medium px-3 py-2 rounded-lg border border-blue-700/60 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-amber-300" />
            <span>{t.actionScanQR}</span>
          </button>

          <button
            onClick={() => onNavigate('predictive')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>{t.navPredictive}</span>
          </button>

          <button
            onClick={() => onNavigate('reports')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t.actionExportCSV}</span>
          </button>
        </div>
      </div>

      {/* 6 Key Enterprise Metric KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Files */}
        <div
          onClick={() => onNavigate('files')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-blue-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold text-slate-600">{t.kpiTotalFiles}</span>
            <FileText className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{kpis.totalFiles}</div>
          <div className="text-[10px] text-slate-400 mt-1">Registered dockets</div>
        </div>

        {/* Pending Files */}
        <div
          onClick={() => onNavigate('files')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-amber-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold text-amber-700">{t.kpiPendingFiles}</span>
            <Clock className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-amber-600">{kpis.pendingFiles}</div>
          <div className="text-[10px] text-slate-400 mt-1">In active workflow</div>
        </div>

        {/* Approved Files */}
        <div
          onClick={() => onNavigate('files')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-emerald-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold text-emerald-700">{t.kpiApprovedFiles}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">{kpis.approvedFiles}</div>
          <div className="text-[10px] text-slate-400 mt-1">Sanctioned & issued</div>
        </div>

        {/* Rejected Files */}
        <div
          onClick={() => onNavigate('files')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold text-slate-600">{t.kpiRejectedFiles}</span>
            <XCircle className="w-4 h-4 text-slate-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-slate-600">{kpis.rejectedFiles}</div>
          <div className="text-[10px] text-slate-400 mt-1">With recorded reason</div>
        </div>

        {/* Overdue Files */}
        <div
          onClick={() => onNavigate('sla')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-rose-400 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-semibold text-rose-700">{t.kpiOverdueFiles}</span>
            <AlertTriangle className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-rose-600">{kpis.overdueFiles}</div>
          <div className="text-[10px] text-rose-500 font-medium mt-1">SLA breached</div>
        </div>

        {/* High Risk Files (PS000020 Highlight) */}
        <div
          onClick={() => onNavigate('predictive')}
          className="bg-gradient-to-br from-rose-50 to-orange-50 p-4 rounded-xl border border-rose-300 shadow-xs hover:border-rose-500 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-rose-800 mb-2">
            <span className="text-[11px] font-bold">{t.kpiHighRisk}</span>
            <TrendingUp className="w-4 h-4 text-rose-600 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-extrabold text-rose-700">{kpis.highRiskFiles}</div>
          <div className="text-[10px] text-rose-600 font-semibold mt-1">AI Delay Risk &ge; 70%</div>
        </div>
      </div>

      {/* Main Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Department-wise Pending Files Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Departmental Queue & Risk Distribution
              </h3>
              <p className="text-xs text-slate-500">
                Active pending workload across all 10 AMC departments
              </p>
            </div>
            <button
              onClick={() => onNavigate('departments')}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Bar Chart Representation */}
          <div className="space-y-2.5 pt-2">
            {departmentPendingChart.map((d) => {
              const maxPending = 8;
              const pendingPct = Math.min(100, Math.round((d.pending / maxPending) * 100));
              const highRiskPct = d.pending > 0 ? Math.round((d.highRisk / d.pending) * 100) : 0;

              return (
                <div key={d.departmentId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 truncate max-w-[200px]">
                      {d.name}
                    </span>
                    <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px]">
                      <span>{d.pending} pending</span>
                      {d.highRisk > 0 && (
                        <span className="text-rose-600 font-bold">{d.highRisk} at-risk</span>
                      )}
                    </div>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-blue-600 rounded-l-full transition-all duration-500"
                      style={{ width: `${Math.max(5, pendingPct)}%` }}
                    />
                    {d.highRisk > 0 && (
                      <div
                        className="h-full bg-rose-500 rounded-r-full transition-all duration-500"
                        style={{ width: `${(d.highRisk / maxPending) * 100}%` }}
                        title={`${d.highRisk} files at high risk of delay`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: File Status Donut Chart & Breakdown (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Workflow Stage Distribution</h3>
                <p className="text-xs text-slate-500">Live docket status breakdown</p>
              </div>
              <span className="text-xs font-mono text-slate-400">Total: {totalStatus}</span>
            </div>

            {/* Custom Interactive SVG Donut */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
              <div className="relative w-36 h-36 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <defs>
                    <filter id="workflow-donut-shadow" x="-20%" y="-20%" width="140%" height="150%">
                      <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#0f172a" floodOpacity="0.2" />
                    </filter>
                    <filter id="workflow-donut-depth">
                      <feComponentTransfer>
                        <feFuncR type="linear" slope="0.58" />
                        <feFuncG type="linear" slope="0.58" />
                        <feFuncB type="linear" slope="0.58" />
                      </feComponentTransfer>
                    </filter>
                  </defs>
                  <g aria-hidden="true" filter="url(#workflow-donut-depth)" transform="translate(0 7) rotate(-90 50 50)">
                    {pieSlices.map((slice, i) => (
                      <path key={`depth-${i}`} d={slice.pathData} fill={slice.color} />
                    ))}
                  </g>
                  <circle cx="50" cy="57" r="24" fill="#94a3b8" aria-hidden="true" />
                  <g filter="url(#workflow-donut-shadow)" transform="rotate(-90 50 50)">
                    {pieSlices.map((slice, i) => (
                      <path
                        key={i}
                        d={slice.pathData}
                        fill={slice.color}
                        className="transition-opacity hover:opacity-80 cursor-pointer"
                      />
                    ))}
                  </g>
                  <circle cx="50" cy="50" r="24" fill="#ffffff" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-lg font-bold text-slate-900">{kpis.pendingFiles}</span>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">Pending</span>
                </div>
              </div>

              {/* Legend */}
              <div className="space-y-1.5 text-xs flex-1 w-full">
                {statusSegments.map((seg, i) => (
                  <div key={i} className="flex items-center justify-between text-slate-600">
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">{seg.label}</span>
                    </div>
                    <span className="font-mono font-semibold text-slate-900 ml-2">
                      {seg.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>SLA Compliance Rate:</span>
            <span className="font-bold text-emerald-600">
              {Math.max(0, Math.round(((kpis.totalFiles - kpis.overdueFiles) / (kpis.totalFiles || 1)) * 100))}%
            </span>
          </div>
        </div>
      </div>

      {/* Priority Alerts & High-Risk Dockets (PS000020 Core Feature) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Priority Delay Alerts (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Priority Delay Alerts & Urgent Clearances
                </h3>
                <p className="text-xs text-slate-500">
                  Files flagged with highest delay probability requiring immediate administrative intervention
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigate('predictive')}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1"
            >
              <span>Forecast Engine</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {priorityAlerts.map((file) => (
              <div
                key={file.id}
                onClick={() => onSelectFile(file.id)}
                className="py-3 hover:bg-slate-50 cursor-pointer rounded-lg p-2 transition-colors flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded">
                      {file.id}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600 font-medium">{file.departmentName}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{file.wardName}</span>
                  </div>

                  <div className="font-semibold text-slate-900 line-clamp-1">
                    {file.title}
                  </div>

                  <div className="text-[11px] text-slate-500 flex items-center gap-2">
                    <span>Officer: {file.assignedOfficerName}</span>
                    <span>·</span>
                    <span className="text-amber-700">Stage: {file.stageName}</span>
                  </div>
                </div>

                {/* Delay Risk Badge */}
                <div className="text-right flex-shrink-0 space-y-1">
                  <div
                    className={`inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded text-xs ${
                      file.delayAnalysis?.riskCategory === 'high'
                        ? 'bg-rose-100 text-rose-800 border border-rose-300'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3 text-rose-600" />
                    <span>{file.delayAnalysis?.riskScore}% Risk</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Est. Delay: +{file.delayAnalysis?.estimatedDelayDays}d
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines & Recent Audit Activity (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upcoming Deadlines */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900">Upcoming SLA Deadlines</h3>
              </div>
              <button
                onClick={() => onNavigate('calendar')}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Calendar
              </button>
            </div>

            <div className="space-y-2">
              {upcomingDeadlines.map((file) => {
                const deadline = new Date(file.deadlineDate);
                const isOverdue = deadline < new Date();

                return (
                  <div
                    key={file.id}
                    onClick={() => onSelectFile(file.id)}
                    className="p-2.5 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs transition-colors"
                  >
                    <div className="truncate pr-2">
                      <div className="font-medium text-slate-900 truncate">{file.title}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                        {file.id} · {file.departmentName}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div
                        className={`font-semibold font-mono text-[11px] ${
                          isOverdue ? 'text-rose-600' : 'text-slate-700'
                        }`}
                      >
                        {deadline.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isOverdue ? 'Overdue' : 'Target SLA'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Immutable Audit Logs Stream */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">Audit Stream</h3>
              <button
                onClick={() => onNavigate('audit')}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Full Trail
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {recentActivities.slice(0, 4).map((log) => (
                <div key={log.id} className="p-2 rounded bg-slate-50 border border-slate-100 space-y-0.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-800">{log.actorName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-slate-600 text-[11px] line-clamp-1">{log.remarks}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
