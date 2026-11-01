import React, { useEffect, useState } from 'react';
import {
  Building2,
  Droplets,
  Waves,
  HeartPulse,
  Trash2,
  Compass,
  Zap,
  Trees,
  Receipt,
  Hammer,
  AlertTriangle,
  FolderOpen,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { Department } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface DepartmentSelectionProps {
  onSelectDepartment: (deptId: string) => void;
}

export const DepartmentSelection: React.FC<DepartmentSelectionProps> = ({
  onSelectDepartment
}) => {
  const { user, t, selectedDepartment, setSelectedDepartment, isPermittedDepartment, language } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDepartments().then((data) => {
      setDepartments(data);
      setLoading(false);
    });
  }, []);

  const getDeptIcon = (iconName: string) => {
    switch (iconName) {
      case 'Hammer': return Hammer;
      case 'Droplets': return Droplets;
      case 'Waves': return Waves;
      case 'HeartPulse': return HeartPulse;
      case 'Trash2': return Trash2;
      case 'Compass': return Compass;
      case 'Building2': return Building2;
      case 'Zap': return Zap;
      case 'Trees': return Trees;
      case 'Receipt': return Receipt;
      default: return Building2;
    }
  };

  const handleCardClick = (deptId: string) => {
    if (!isPermittedDepartment(deptId)) return;
    setSelectedDepartment(deptId);
    onSelectDepartment(deptId);
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navDepartments}
            </h1>
            <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded border border-blue-200">
              10 AMC Administrative Portfolios
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Access restricted by municipal role authorization. Select a department to inspect dockets, monitor queue health, and analyze turnaround efficiency.
          </p>
        </div>

        {/* Current Active Filter Badge */}
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs">
          <span className="text-slate-500 font-medium">Active Context:</span>
          <span className="font-bold text-blue-900">
            {selectedDepartment === 'all'
              ? t.allDepartments
              : departments.find((d) => d.id === selectedDepartment)?.name || selectedDepartment}
          </span>
        </div>
      </div>

      {/* Role Permission Notice */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-blue-900">
        <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1 leading-relaxed">
          <span className="font-semibold">Role-Based Authorization Enforced: </span>
          {user?.role === 'admin' ? (
            <span>As <strong>System Administrator</strong>, you possess unhindered access to all 10 departments, cross-ward dockets, and commissioner approvals.</span>
          ) : user?.role === 'department_head' ? (
            <span>You are logged in as <strong>Department Head ({user.departmentName})</strong>. Departmental confidentiality restricts docket access to your jurisdiction.</span>
          ) : (
            <span>Logged in as <strong>Municipal Officer ({user?.name || 'Municipal Officer'})</strong>. Access is focused on your departmental queue and directly assigned scrutiny dockets.</span>
          )}
        </div>
      </div>

      {/* "All Departments" Card for Admin */}
      {user?.role === 'admin' && (
        <div
          onClick={() => handleCardClick('all')}
          className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
            selectedDepartment === 'all'
              ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-md'
              : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                selectedDepartment === 'all' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
              }`}
            >
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm">{t.allDepartments}</div>
              <div className={`text-xs ${selectedDepartment === 'all' ? 'text-blue-200' : 'text-slate-500'}`}>
                Complete municipal overview across all zones, wards, and engineering directorates.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold">Select Master View</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* 10 Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((dept) => {
          const IconComponent = getDeptIcon(dept.icon);
          const isPermitted = isPermittedDepartment(dept.id);
          const isSelected = selectedDepartment === dept.id;

          // Multilingual Department Name
          const displayName =
            language === 'gu' && dept.nameGu
              ? dept.nameGu
              : language === 'hi' && dept.nameHi
              ? dept.nameHi
              : dept.name;

          return (
            <div
              key={dept.id}
              onClick={() => handleCardClick(dept.id)}
              className={`rounded-xl border p-5 flex flex-col justify-between transition-all relative ${
                !isPermitted
                  ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'bg-blue-50/50 border-blue-500 shadow-md ring-1 ring-blue-500 cursor-pointer'
                  : 'bg-white hover:bg-slate-50/80 border-slate-200 shadow-xs hover:shadow-md cursor-pointer'
              }`}
            >
              <div>
                {/* Top Row: Icon & Status */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div
                    className={`w-11 h-11 rounded-lg flex items-center justify-center font-bold text-sm ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : isPermitted
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {dept.code}
                    </span>
                    {!isPermitted && (
                      <span className="text-slate-400 p-1" title="Access restricted by role">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {isSelected && (
                      <span className="text-blue-600 p-0.5" title="Active selection">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Department Title */}
                <h3 className="font-bold text-base text-slate-900 leading-snug">
                  {displayName}
                </h3>
                {language !== 'en' && (
                  <div className="text-xs text-slate-400">{dept.name}</div>
                )}

                <div className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {dept.description}
                </div>

                <div className="text-[11px] text-slate-600 mt-2 flex items-center gap-1 font-medium">
                  <span className="text-slate-400">Head:</span>
                  <span className="truncate">{dept.headName}</span>
                </div>
              </div>

              {/* Stats Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-slate-50 rounded-lg p-1.5">
                  <div className="text-[10px] text-slate-500 font-medium">Pending</div>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">
                    {dept.pendingFiles}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-1.5">
                  <div className="text-[10px] text-slate-500 font-medium">High Risk</div>
                  <div
                    className={`font-bold text-sm mt-0.5 ${
                      dept.highRiskFiles > 0 ? 'text-rose-600 font-extrabold' : 'text-slate-600'
                    }`}
                  >
                    {dept.highRiskFiles}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-1.5">
                  <div className="text-[10px] text-slate-500 font-medium">Avg SLA</div>
                  <div className="font-bold text-blue-800 text-sm mt-0.5">
                    {dept.avgTurnaroundDays}d
                  </div>
                </div>
              </div>

              {/* Hover / Select prompt */}
              <div className="mt-3 text-right">
                {isPermitted ? (
                  <span className="text-xs text-blue-600 font-semibold inline-flex items-center gap-1 hover:underline">
                    <span>{isSelected ? 'Viewing Files' : 'Open Department'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400 font-medium flex items-center justify-end gap-1">
                    <Lock className="w-3 h-3" />
                    <span>Permission Required</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
