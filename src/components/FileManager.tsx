import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  QrCode,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowRight,
  TrendingUp,
  FileText,
  FileCheck
} from 'lucide-react';
import { MunicipalFile } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';
import { getRegistrationDateKey, toLocalDateKey } from '../utils/docketDates.js';

interface FileManagerProps {
  onOpenNewFile: () => void;
  onSelectFile: (fileId: string) => void;
  onOpenQRScanner: () => void;
}

export const FileManager: React.FC<FileManagerProps> = ({
  onOpenNewFile,
  onSelectFile,
  onOpenQRScanner
}) => {
  const { user, t, selectedDepartment } = useAuth();
  const [files, setFiles] = useState<MunicipalFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const data = await api.getFiles({
        department: selectedDepartment !== 'all' ? selectedDepartment : undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        risk: riskFilter || undefined,
        search: search.trim() || undefined,
        overdue: overdueOnly || undefined
      });
      setFiles(data);
    } catch (err) {
      console.error('Failed to load files:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [selectedDepartment, statusFilter, priorityFilter, riskFilter, overdueOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFiles();
  };

  const filesBySelectedDate = selectedDate
    ? files.filter((file) => getRegistrationDateKey(file.submissionDate) === selectedDate)
    : files;

  const docketCountsByDate = new Map<string, number>();
  files.forEach((file) => {
    const dateKey = getRegistrationDateKey(file.submissionDate);
    if (dateKey) {
      docketCountsByDate.set(dateKey, (docketCountsByDate.get(dateKey) || 0) + 1);
    }
  });

  const monthYear = calendarMonth.getFullYear();
  const monthIndex = calendarMonth.getMonth();
  const firstDayOffset = new Date(monthYear, monthIndex, 1).getDay();
  const daysInMonth = new Date(monthYear, monthIndex + 1, 0).getDate();
  const calendarCells: Array<number | null> = Array.from(
    { length: firstDayOffset + daysInMonth },
    (_value, index) => index < firstDayOffset ? null : index - firstDayOffset + 1
  );
  const todayKey = toLocalDateKey(new Date());
  const selectedDateLabel = selectedDate
    ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : '';

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case 'urgent':
        return 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200 font-semibold';
      case 'medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'under_review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'pending_head_approval':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'pending_admin_approval':
        return 'bg-pink-50 text-pink-700 border-pink-200';
      case 'approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold';
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'returned':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Actions */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navFiles}
            </h1>
            <span className="text-xs bg-slate-100 text-slate-700 font-mono font-bold px-2 py-0.5 rounded">
              {filesBySelectedDate.length} Dockets
            </span>
            <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
              Demo Data
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Local prototype dataset; not connected to live AMC systems.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNewFile}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.actionCreateFile}</span>
          </button>

          <button
            onClick={onOpenQRScanner}
            className="bg-[#134074] hover:bg-[#1C4E8A] text-white text-xs font-medium px-3.5 py-2 rounded-lg border border-blue-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-amber-300" />
            <span>{t.actionScanQR}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Docket ID, title, officer, or ward..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="submitted">Inwarded / Submitted</option>
              <option value="under_review">Technical Review</option>
              <option value="pending_head_approval">Pending Head Approval</option>
              <option value="pending_admin_approval">Pending Admin Approval</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="returned">Returned for Query</option>
            </select>

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {/* Risk Filter */}
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Delay Risks</option>
              <option value="high">High Risk (&ge;70%)</option>
              <option value="medium">Medium Risk (40-69%)</option>
              <option value="low">Low Risk (&lt;40%)</option>
            </select>

            {/* Overdue Toggle */}
            <button
              type="button"
              onClick={() => setOverdueOnly(!overdueOnly)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                overdueOnly
                  ? 'bg-rose-100 text-rose-800 border-rose-300 font-bold'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Overdue Only
            </button>

            <button
              type="button"
              onClick={() => {
                if (!calendarOpen) {
                  setCalendarMonth(
                    selectedDate ? new Date(`${selectedDate}T00:00:00`) : new Date()
                  );
                }
                setCalendarOpen((open) => !open);
              }}
              aria-expanded={calendarOpen}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                calendarOpen
                  ? 'border-blue-300 bg-blue-50 text-blue-800'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CalendarDays className="h-4 w-4" />
              {calendarOpen ? 'Hide Calendar' : 'Calendar View'}
            </button>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              {t.actionFilter}
            </button>
          </div>
        </form>
      </div>

      {calendarOpen && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs" aria-label="Filter dockets by registration date">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Registration Date</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Select a date to show dockets registered on that day.
              </p>
            </div>
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  const today = new Date();
                  setCalendarMonth(today);
                  setSelectedDate(toLocalDateKey(today));
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                Today
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCalendarMonth(new Date(monthYear, monthIndex - 1, 1))}
                  aria-label="Previous month"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[130px] text-center text-sm font-bold text-slate-900">
                  {calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </span>
                <button
                  type="button"
                  onClick={() => setCalendarMonth(new Date(monthYear, monthIndex + 1, 1))}
                  aria-label="Next month"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-2 sm:p-4">
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:gap-2 sm:text-xs">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="py-2">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {calendarCells.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="min-h-12 rounded-lg sm:min-h-16" />;
                }

                const dateKey = toLocalDateKey(new Date(monthYear, monthIndex, day));
                const count = docketCountsByDate.get(dateKey) || 0;
                const isSelected = selectedDate === dateKey;
                const isToday = todayKey === dateKey;
                const accessibleDate = new Date(`${dateKey}T00:00:00`).toLocaleDateString(undefined, {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                });

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => setSelectedDate(dateKey)}
                    aria-label={`${accessibleDate}${count ? `, ${count} ${count === 1 ? 'docket' : 'dockets'}` : ''}`}
                    aria-pressed={isSelected}
                    className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-lg border p-1 text-xs transition-colors sm:min-h-16 sm:p-2 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-600 font-bold text-white'
                        : count > 0
                        ? 'border-blue-200 bg-blue-50 font-semibold text-blue-900 hover:border-blue-400 hover:bg-blue-100'
                        : 'border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50'
                    } ${isToday && !isSelected ? 'ring-1 ring-amber-400' : ''}`}
                  >
                    <span>{day}</span>
                    {count > 0 && (
                      <span className={`rounded-full px-1.5 text-[9px] leading-4 sm:text-[10px] ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-200" />
                Dates with registered dockets
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-amber-400" />
                Today
              </span>
            </div>
          </div>
        </section>
      )}

      {selectedDate && (
        <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-bold text-blue-950">
              Dockets registered on {selectedDateLabel}
            </div>
            <div className="mt-0.5 text-xs text-blue-800">
              {filesBySelectedDate.length} {filesBySelectedDate.length === 1 ? 'docket' : 'dockets'} found
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className="self-start rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 sm:self-auto"
          >
            Show All Dockets
          </button>
        </div>
      )}

      {/* Files Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            Loading municipal dockets...
          </div>
        ) : filesBySelectedDate.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-sm font-semibold text-slate-700">
              {selectedDate ? 'No dockets registered on this date' : 'No matching municipal files found'}
            </div>
            <div className="text-xs text-slate-500">
              {selectedDate
                ? 'Select another date or clear the date filter to view other dockets.'
                : 'Try adjusting your filter criteria or register a new file docket.'}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B2545] text-slate-200 uppercase tracking-wider text-[10px] font-semibold">
                <tr>
                  <th className="py-3 px-4">File ID & Title</th>
                  <th className="py-3 px-4">Department & Ward</th>
                  <th className="py-3 px-4">Assigned Officer</th>
                  <th className="py-3 px-4">Current Stage & Status</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Delay Risk (AI)</th>
                  <th className="py-3 px-4">Deadline</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filesBySelectedDate.map((file) => {
                  const isOverdue = new Date(file.deadlineDate) < new Date() && !['approved', 'rejected'].includes(file.status);

                  return (
                    <tr
                      key={file.id}
                      onClick={() => onSelectFile(file.id)}
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                    >
                      {/* File ID & Title */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded text-[11px] border border-blue-200">
                            {file.id}
                          </span>
                          {file.duplicateReference && (
                            <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-1 rounded">
                              Ref: {file.duplicateReference}
                            </span>
                          )}
                        </div>
                        <div className="font-semibold text-slate-900 mt-1 line-clamp-1">
                          {file.title}
                        </div>
                      </td>

                      {/* Department & Ward */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{file.departmentName}</div>
                        <div className="text-[11px] text-slate-400">{file.wardName}</div>
                      </td>

                      {/* Assigned Officer */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-slate-800">{file.assignedOfficerName}</div>
                      </td>

                      {/* Stage & Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] border ${getStatusBadge(
                            file.status
                          )}`}
                        >
                          {file.stageName}
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] uppercase border ${getPriorityBadge(
                            file.priority
                          )}`}
                        >
                          {file.priority}
                        </span>
                      </td>

                      {/* Delay Risk Score */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <div
                            className={`font-mono font-bold text-xs ${
                              file.delayAnalysis?.riskCategory === 'high'
                                ? 'text-rose-600'
                                : file.delayAnalysis?.riskCategory === 'medium'
                                ? 'text-amber-600'
                                : 'text-emerald-600'
                            }`}
                          >
                            {file.delayAnalysis?.riskScore}%
                          </div>
                          <span
                            className={`text-[9px] uppercase font-bold px-1 rounded ${
                              file.delayAnalysis?.riskCategory === 'high'
                                ? 'bg-rose-100 text-rose-700'
                                : file.delayAnalysis?.riskCategory === 'medium'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {file.delayAnalysis?.riskCategory}
                          </span>
                        </div>
                      </td>

                      {/* Deadline */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div
                          className={`font-mono text-xs font-semibold ${
                            isOverdue ? 'text-rose-600' : 'text-slate-700'
                          }`}
                        >
                          {new Date(file.deadlineDate).toLocaleDateString()}
                        </div>
                        {isOverdue && (
                          <div className="text-[10px] text-rose-500 font-semibold">Overdue</div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectFile(file.id);
                          }}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded transition-colors inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
