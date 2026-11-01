import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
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
              {files.length} Dockets
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official docket registry for municipal infrastructure tenders, citizen permits, and departmental sanctions.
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
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              {t.actionFilter}
            </button>
          </div>
        </form>
      </div>

      {/* Files Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            Loading municipal dockets...
          </div>
        ) : files.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-sm font-semibold text-slate-700">No matching municipal files found</div>
            <div className="text-xs text-slate-500">
              Try adjusting your filter criteria or register a new file docket.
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
                {files.map((file) => {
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
