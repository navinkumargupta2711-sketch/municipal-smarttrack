import React, { useEffect, useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { api, getToken } from '../api.js';

export const ReportsAnalytics: React.FC = () => {
  const { user, t, selectedDepartment } = useAuth();
  const [summary, setSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getReportsSummary().then((data) => {
      setSummary(data);
      setLoading(false);
    });
  }, [selectedDepartment]);

  const handleDownloadCSV = () => {
    const token = getToken();
    const url = `/api/reports/export-csv`;
    // Trigger direct file download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `amc_municipal_files_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || !summary) {
    return (
      <div className="p-12 text-center text-slate-400 text-xs">
        Compiling municipal analytical dockets...
      </div>
    );
  }

  const { departmentMetrics, totalFiles, approvedCount, pendingCount, rejectedCount } = summary;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navReports}
            </h1>
            <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
              Audited Governance Records
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Turnaround velocity, SLA compliance metrics, and statistical breakdowns across AMC divisions.
          </p>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{t.actionExportCSV}</span>
        </button>
      </div>

      {/* Summary KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Registry Total</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{totalFiles}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Municipal files</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-amber-700">Pending Review</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Active queue</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-emerald-700">Sanctioned & Closed</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{approvedCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Work orders dispatched</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-rose-700">Rejected Files</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{rejectedCount}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">With audit reason</div>
        </div>
      </div>

      {/* Department-wise Turnaround & Compliance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">
            Department-wise Turnaround & SLA Compliance Performance
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            10 AMC Portfolios Audited
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B2545] text-slate-200 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Total Dockets</th>
                <th className="py-3 px-4">Pending</th>
                <th className="py-3 px-4">Approved</th>
                <th className="py-3 px-4">Overdue Breaches</th>
                <th className="py-3 px-4">Average Turnaround</th>
                <th className="py-3 px-4">SLA Compliance Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {departmentMetrics.map((dept: any) => (
                <tr key={dept.departmentId} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {dept.name}
                  </td>

                  <td className="py-3.5 px-4 font-mono">
                    {dept.total}
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-amber-700">
                    {dept.pending}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold">
                    {dept.approved}
                  </td>

                  <td className="py-3.5 px-4 font-mono">
                    {dept.overdue > 0 ? (
                      <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                        {dept.overdue} breached
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-medium">0</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-blue-900 font-semibold">
                    {dept.avgTurnaroundDays} days
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            dept.complianceRate >= 80
                              ? 'bg-emerald-500'
                              : dept.complianceRate >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${dept.complianceRate}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold text-xs">
                        {dept.complianceRate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
