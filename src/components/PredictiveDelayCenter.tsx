import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Building2,
  Users2,
  ClockAlert,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  RefreshCw,
  Eye,
  Info
} from 'lucide-react';
import { MunicipalFile } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface PredictiveDelayCenterProps {
  onSelectFile: (fileId: string) => void;
  onOpenNewFile: () => void;
}

export const PredictiveDelayCenter: React.FC<PredictiveDelayCenterProps> = ({
  onSelectFile,
  onOpenNewFile
}) => {
  const { user, t, selectedDepartment } = useAuth();
  const [files, setFiles] = useState<MunicipalFile[]>([]);
  const [loading, setLoading] = useState(true);

  // Simulation parameters for What-If scenario
  const [simDeptQueueSurge, setSimDeptQueueSurge] = useState(0); // +0 to +15 files
  const [simOfficerCapacity, setSimOfficerCapacity] = useState(1.0); // 0.6x to 1.5x

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const data = await api.getFiles({
        department: selectedDepartment !== 'all' ? selectedDepartment : undefined
      });
      setFiles(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [selectedDepartment]);

  const activeFiles = files.filter((f) => !['approved', 'rejected'].includes(f.status));
  const highRiskFiles = activeFiles.filter((f) => f.delayAnalysis?.riskCategory === 'high');
  const mediumRiskFiles = activeFiles.filter((f) => f.delayAnalysis?.riskCategory === 'medium');
  const lowRiskFiles = activeFiles.filter((f) => f.delayAnalysis?.riskCategory === 'low');

  // Simulated score calculator for live slider demonstration
  const getSimulatedScore = (originalScore: number) => {
    const surgeEffect = simDeptQueueSurge * 2.2;
    const capacityEffect = (1.0 - simOfficerCapacity) * 35;
    const simulated = Math.min(100, Math.max(5, Math.round(originalScore + surgeEffect + capacityEffect)));
    return simulated;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0B2545] via-[#134074] to-[#0B2545] text-white rounded-2xl p-6 border border-blue-800 shadow-md">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-semibold border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Smart India Hackathon • Problem Statement PS000020 Flagship Feature</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Predictive Municipal Delay Forecasting Engine
          </h1>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Eliminating urban governance bottlenecks before they occur. Our transparent algorithmic model factors in active stage latency, departmental queue depth, officer active caseload, and historical turnaround benchmarks to proactively alert administrators.
          </p>
        </div>

        {/* Model Disclaimer Notice required by brief */}
        <div className="mt-4 pt-3 border-t border-blue-700/60 flex items-center gap-2 text-xs text-blue-200">
          <Info className="w-4 h-4 text-amber-300 flex-shrink-0" />
          <span>
            <strong>Governance Notice: </strong> {t.demoModelNotice}. Rule-based mathematical models are explicitly verified and transparent to prevent black-box administrative bias.
          </span>
        </div>
      </div>

      {/* 3 Risk Distribution Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* High Risk */}
        <div className="bg-white p-5 rounded-xl border border-rose-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
                High Delay Risk (&ge;70%)
              </span>
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <div className="text-3xl font-extrabold text-rose-700 font-mono">
              {highRiskFiles.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Dockets with projected completion beyond SLA target deadline. Immediate intervention required.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-rose-100 text-[11px] font-semibold text-rose-700">
            Action: Executive Fast-Track or Reassignment
          </div>
        </div>

        {/* Medium Risk */}
        <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Medium Delay Risk (40-69%)
              </span>
              <ClockAlert className="w-5 h-5 text-amber-500" />
            </div>
            <div className="text-3xl font-extrabold text-amber-600 font-mono">
              {mediumRiskFiles.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Approaching SLA timeline or subject to high departmental queue congestion.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-amber-100 text-[11px] font-semibold text-amber-700">
            Action: SLA Alert Reminder to Scrutiny Desk
          </div>
        </div>

        {/* Low Risk */}
        <div className="bg-white p-5 rounded-xl border border-emerald-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Low Delay Risk (&lt;40%)
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-600 font-mono">
              {lowRiskFiles.length}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Healthy workflow progression well within municipal turnaround benchmarks.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-emerald-100 text-[11px] font-semibold text-emerald-700">
            Action: Routine Municipal Workflow
          </div>
        </div>
      </div>

      {/* Interactive What-If Scenario Simulator for SIH Judges */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Interactive What-If Simulation Sandbox (SIH Jury Demonstration)
              </h3>
              <p className="text-xs text-slate-500">
                Simulate sudden monsoon docket surges or officer availability deficits to observe real-time algorithmic risk recalculation
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setSimDeptQueueSurge(0);
              setSimOfficerCapacity(1.0);
            }}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Baseline</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Simulated Inward Surge (+Dockets):</span>
              <span className="font-mono text-blue-600 font-bold">+{simDeptQueueSurge} files</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="1"
              value={simDeptQueueSurge}
              onChange={(e) => setSimDeptQueueSurge(parseInt(e.target.value, 10))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Baseline (Normal)</span>
              <span>Monsoon Surge (+15 dockets)</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1">
              <span>Scrutiny Staffing Capacity Index:</span>
              <span className="font-mono text-blue-600 font-bold">
                {Math.round(simOfficerCapacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.1"
              value={simOfficerCapacity}
              onChange={(e) => setSimOfficerCapacity(parseFloat(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>50% (Staff Shortage)</span>
              <span>100% (Full Deck)</span>
              <span>150% (Taskforce)</span>
            </div>
          </div>
        </div>
      </div>

      {/* At-Risk Dockets Queue Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-rose-600" />
            <h3 className="font-bold text-sm text-slate-900">
              Active Municipal Dockets & Predictive Delay Diagnostics
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {activeFiles.length} Open Files Scanned
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0B2545] text-slate-200 uppercase tracking-wider text-[10px] font-semibold">
              <tr>
                <th className="py-3 px-4">Docket ID & Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Assigned Officer</th>
                <th className="py-3 px-4">Target SLA</th>
                <th className="py-3 px-4">Baseline Risk</th>
                <th className="py-3 px-4">Simulated Risk</th>
                <th className="py-3 px-4">Key Diagnostic Reason</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {activeFiles.map((file) => {
                const baselineScore = file.delayAnalysis?.riskScore || 20;
                const simScore = getSimulatedScore(baselineScore);

                return (
                  <tr
                    key={file.id}
                    onClick={() => onSelectFile(file.id)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="font-mono font-bold text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded text-[11px]">
                        {file.id}
                      </span>
                      <div className="font-semibold text-slate-900 mt-1 line-clamp-1">
                        {file.title}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{file.departmentName}</div>
                      <div className="text-[10px] text-slate-400">{file.wardName}</div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {file.assignedOfficerName}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap font-mono">
                      {new Date(file.deadlineDate).toLocaleDateString()}
                    </td>

                    {/* Baseline Risk */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                          baselineScore >= 70
                            ? 'bg-rose-100 text-rose-800'
                            : baselineScore >= 40
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {baselineScore}%
                      </span>
                    </td>

                    {/* Simulated Risk */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                          simScore >= 70
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : simScore >= 40
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {simScore}%
                      </span>
                    </td>

                    {/* Contributing Diagnostic */}
                    <td className="py-3.5 px-4 max-w-sm text-slate-600 text-[11px] line-clamp-2">
                      {file.delayAnalysis?.reasons[0] || 'Standard processing pace'}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectFile(file.id);
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded inline-flex items-center gap-1"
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
      </div>
    </div>
  );
};
