import React, { useEffect, useState } from 'react';
import {
  ClockAlert,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import { EscalationRecord, MunicipalFile } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface SLAMonitoringProps {
  onSelectFile: (fileId: string) => void;
}

export const SLAMonitoring: React.FC<SLAMonitoringProps> = ({ onSelectFile }) => {
  const { user, t, selectedDepartment } = useAuth();
  const [files, setFiles] = useState<MunicipalFile[]>([]);
  const [escalations, setEscalations] = useState<EscalationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const fileData = await api.getFiles({
        department: selectedDepartment !== 'all' ? selectedDepartment : undefined
      });
      setFiles(fileData);
      // Fetch escalations from audit/logs
      const audit = await api.getAuditLogs({ action: 'SLA_ESCALATED' });
      const escList: EscalationRecord[] = audit.map((a) => ({
        id: a.id,
        fileId: a.fileId,
        fileTitle: a.remarks,
        departmentId: 'dept-roads',
        escalatedById: a.actorId,
        escalatedByName: a.actorName,
        escalatedToLevel: a.remarks.includes('COMMISSIONER') ? 'commissioner' : 'head',
        reason: a.remarks,
        previousPriority: 'high',
        timestamp: a.timestamp,
        resolved: false
      }));
      setEscalations(escList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDepartment]);

  const now = new Date();
  const overdueFiles = files.filter(
    (f) => !['approved', 'rejected'].includes(f.status) && new Date(f.deadlineDate) < now
  );

  const dueSoonFiles = files.filter((f) => {
    if (['approved', 'rejected'].includes(f.status)) return false;
    const diffHours = (new Date(f.deadlineDate).getTime() - now.getTime()) / (1000 * 60 * 60);
    return diffHours >= 0 && diffHours <= 48;
  });

  const normalFiles = files.filter(
    (f) => !['approved', 'rejected'].includes(f.status) && new Date(f.deadlineDate) >= now
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navSLA}
            </h1>
            <span className="text-xs bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded border border-rose-200">
              Citizen Charter Compliance
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time monitoring of AMC Service Level Agreements (SLAs), automated breach warnings, and multi-tier escalations.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-800 font-bold">
            {overdueFiles.length} Overdue Dockets
          </div>
          <div className="bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 text-amber-800 font-bold">
            {dueSoonFiles.length} Due within 48h
          </div>
        </div>
      </div>

      {/* SLA Tiers Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-rose-700 uppercase">Urgent SLA Tier</div>
          <div className="text-xl font-bold text-slate-900 mt-1">48 Hours</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Emergency water mains, road sinkholes, epidemics</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-orange-700 uppercase">High Priority Tier</div>
          <div className="text-xl font-bold text-slate-900 mt-1">5 Days</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Major tender scrutinies & drainage desilting</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-blue-700 uppercase">Standard Priority Tier</div>
          <div className="text-xl font-bold text-slate-900 mt-1">10 Days</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Building permissions & draft TP schemes</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-600 uppercase">Routine Tier</div>
          <div className="text-xl font-bold text-slate-900 mt-1">15 Days</div>
          <p className="text-[10px] text-slate-400 mt-0.5">Commercial property tax reconciliations</p>
        </div>
      </div>

      {/* Critical SLA Overdue Files */}
      <div className="bg-white rounded-xl border border-rose-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-rose-50/60 border-b border-rose-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h3 className="font-bold text-sm text-rose-950">
              SLA Breached / Overdue File Dockets ({overdueFiles.length})
            </h3>
          </div>
          <span className="text-[11px] text-rose-800 font-semibold">Immediate Action Required</span>
        </div>

        {overdueFiles.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No overdue files in this department context. All dockets are within SLA limits.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {overdueFiles.map((file) => {
              const overdueDays = Math.max(
                1,
                Math.round((now.getTime() - new Date(file.deadlineDate).getTime()) / (1000 * 60 * 60 * 24))
              );

              return (
                <div
                  key={file.id}
                  onClick={() => onSelectFile(file.id)}
                  className="p-4 hover:bg-slate-50 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded text-[11px]">
                        {file.id}
                      </span>
                      <span className="font-semibold text-slate-900">{file.title}</span>
                    </div>

                    <div className="text-slate-500 text-[11px] flex items-center gap-3">
                      <span>Department: {file.departmentName}</span>
                      <span>·</span>
                      <span>Assigned: {file.assignedOfficerName}</span>
                      <span>·</span>
                      <span className="text-rose-600 font-bold">Overdue by {overdueDays} days</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-rose-700 font-mono font-bold">
                      {file.delayAnalysis?.riskScore}% Delay Risk
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectFile(file.id);
                      }}
                      className="bg-rose-600 hover:bg-rose-500 text-white font-semibold px-3 py-1.5 rounded-lg text-xs transition-colors inline-flex items-center gap-1"
                    >
                      <span>Escalate / Resolve</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Escalation History Stream */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-2">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-purple-700" />
            <h3 className="font-bold text-sm text-slate-900">
              Official Escalation Registry & Interventions
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">{escalations.length} Escalations Recorded</span>
        </div>

        <div className="p-4 space-y-3">
          {escalations.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-6">
              No historical escalations recorded in this session.
            </div>
          ) : (
            escalations.map((esc) => (
              <div
                key={esc.id}
                onClick={() => onSelectFile(esc.fileId)}
                className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 hover:bg-blue-50/40 cursor-pointer text-xs space-y-1 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-purple-900 bg-purple-100 px-1.5 py-0.5 rounded text-[11px]">
                      {esc.fileId}
                    </span>
                    <span className="font-semibold text-slate-800">
                      Escalated by {esc.escalatedByName} to{' '}
                      <strong className="text-purple-800 uppercase">{esc.escalatedToLevel}</strong>
                    </span>
                  </div>
                  <span className="font-mono text-slate-400 text-[10px]">
                    {new Date(esc.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="text-slate-600 text-[11px] pt-1">{esc.reason}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
