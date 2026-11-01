import React, { useEffect, useState } from 'react';
import {
  Users2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { OfficerWorkloadItem } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface WorkloadManagementProps {
  onNavigateFiles: () => void;
}

export const WorkloadManagement: React.FC<WorkloadManagementProps> = ({ onNavigateFiles }) => {
  const { user, t, selectedDepartment } = useAuth();
  const [workloads, setWorkloads] = useState<OfficerWorkloadItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getWorkload().then((data) => {
      setWorkloads(data);
      setLoading(false);
    });
  }, [selectedDepartment]);

  const filtered = selectedDepartment === 'all'
    ? workloads
    : workloads.filter((w) => w.departmentId === selectedDepartment);

  const totalAssigned = filtered.reduce((acc, curr) => acc + curr.totalAssigned, 0);
  const totalPending = filtered.reduce((acc, curr) => acc + curr.pendingFiles, 0);
  const totalCompleted = filtered.reduce((acc, curr) => acc + curr.completedFiles, 0);
  const overloadedCount = filtered.filter((w) => w.capacityStatus === 'Overloaded').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navWorkload}
            </h1>
            <span className="text-xs bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded border border-blue-200">
              Scrutiny Capacity Balancing
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time caseload distribution across municipal engineering, health, and town planning officers.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            Total Open Workload: <strong className="text-blue-900">{totalPending} files</strong>
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-slate-500">Active Officers</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{filtered.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Scrutiny engineers</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-amber-700">Pending Dockets</div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{totalPending}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">In scrutiny stage</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-emerald-700">Completed & Dispatched</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{totalCompleted}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Closed files</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-semibold text-rose-700">Overloaded Officers (&ge;5 files)</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{overloadedCount}</div>
          <div className="text-[10px] text-rose-500 mt-0.5 font-medium">Reallocation advised</div>
        </div>
      </div>

      {/* Officer Workload Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">
            Officer-wise Caseload & Capacity Registry
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {filtered.length} Officers Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B2545] text-slate-200 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Officer Name & Designation</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Dockets</th>
                <th className="py-3 px-4">Pending (Active)</th>
                <th className="py-3 px-4">Completed</th>
                <th className="py-3 px-4">High Risk Files</th>
                <th className="py-3 px-4">Capacity Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((off) => (
                <tr key={off.officerId} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{off.name}</div>
                    <div className="text-[11px] text-slate-400">{off.designation}</div>
                  </td>

                  <td className="py-3.5 px-4 font-medium text-slate-800">
                    {off.departmentName}
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {off.totalAssigned}
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-amber-700">
                    {off.pendingFiles}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-emerald-700">
                    {off.completedFiles}
                  </td>

                  <td className="py-3.5 px-4">
                    {off.highRiskFiles > 0 ? (
                      <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                        {off.highRiskFiles} at-risk
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        off.capacityStatus === 'Overloaded'
                          ? 'bg-rose-100 text-rose-800'
                          : off.capacityStatus === 'Heavy'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {off.capacityStatus}
                    </span>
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
