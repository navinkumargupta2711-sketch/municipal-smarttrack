import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { MunicipalFile } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';
import { getRegistrationDateKey, toLocalDateKey } from '../utils/docketDates.js';

interface CalendarViewProps {
  onSelectFile: (fileId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onSelectFile }) => {
  const { t, selectedDepartment } = useAuth();
  const [files, setFiles] = useState<MunicipalFile[]>([]);
  const [loading, setLoading] = useState(true);

  // Month navigation
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    api.getFiles({
      department: selectedDepartment !== 'all' ? selectedDepartment : undefined
    }).then((data) => {
      setFiles(data);
      setLoading(false);
    });
  }, [selectedDepartment]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = toLocalDateKey(new Date());

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calendar days grid
  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(d);
  }

  const getFilesForDay = (day: number) => {
    const dateKey = toLocalDateKey(new Date(year, month, day));
    return files.filter((file) => getRegistrationDateKey(file.submissionDate) === dateKey);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navCalendar}
            </h1>
            <span className="text-xs bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded border border-amber-200">
              Demo Data
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Dockets grouped by their registration date, using the local demonstration dataset.
          </p>
        </div>

        {/* Month Navigation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={goToToday}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
          >
            <CalendarDays className="h-4 w-4" />
            Today
          </button>
          <button
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-bold text-sm text-slate-900 min-w-[130px] text-center">
            {monthNames[month]} {year}
          </span>
          <button
            onClick={nextMonth}
            aria-label="Next month"
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Days of week header */}
        <div className="grid grid-cols-7 bg-[#0B2545] text-slate-200 text-center py-2.5 text-xs font-semibold uppercase tracking-wider">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 border-t border-slate-200 divide-x divide-y divide-slate-100 text-xs">
          {days.map((day, idx) => {
            if (day === null) {
              return <div key={idx} className="min-h-[105px] bg-slate-50/50 p-2" />;
            }

            const dayFiles = getFilesForDay(day);
            const dateKey = toLocalDateKey(new Date(year, month, day));
            const isToday = dateKey === todayKey;

            return (
              <div
                key={idx}
                className={`min-h-[105px] p-2 transition-colors flex flex-col justify-between ${
                  isToday ? 'bg-blue-50/50 font-semibold' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isToday ? 'bg-blue-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {day}
                  </span>
                  {dayFiles.length > 0 && (
                    <span className="text-[10px] font-mono text-slate-400">
                      {dayFiles.length} dockets
                    </span>
                  )}
                </div>

                {/* Day File Pills */}
                <div className="space-y-1 mt-1 overflow-y-auto max-h-[70px]">
                  {dayFiles.map((file) => (
                      <div
                        key={file.id}
                        onClick={() => onSelectFile(file.id)}
                        className={`p-1 rounded text-[10px] font-medium truncate cursor-pointer transition-colors border ${
                          file.priority === 'urgent'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                        title={`${file.id}: ${file.title}`}
                      >
                        <span className="font-mono font-bold mr-1">{file.id.split('-')[1]}</span>
                        <span className="truncate">{file.title}</span>
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
