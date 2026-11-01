import React, { useEffect, useState } from 'react';
import {
  History,
  Shield,
  Search,
  Lock,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { AuditLogItem } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface AuditLogsViewProps {
  onSelectFile: (fileId: string) => void;
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ onSelectFile }) => {
  const { user, t } = useAuth();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getAuditLogs({
        action: actionFilter || undefined,
        search: search.trim() || undefined
      });
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t.navAuditLogs}
            </h1>
            <span className="text-xs bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded border border-purple-200 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Append-Only Immutable Ledger</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Chronological audit trail of all municipal file inward stamps, stage transitions, approvals, returns, and escalations.
          </p>
        </div>

        <div className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          Total Audit Records: <strong className="text-slate-900">{logs.length}</strong>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit trail by actor, File ID, or remark..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Municipal Actions</option>
            <option value="FILE_REGISTERED">File Registered</option>
            <option value="STAGE_ADVANCED">Stage Advanced / Forwarded</option>
            <option value="FILE_APPROVE">Approved</option>
            <option value="FILE_REJECT">Rejected</option>
            <option value="FILE_RETURN">Returned for Query</option>
            <option value="SLA_ESCALATED">SLA Escalated</option>
            <option value="OFFICER_REASSIGNED">Officer Reassigned</option>
            <option value="USER_LOGIN">User Login</option>
          </select>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            Filter Logs
          </button>
        </form>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            Loading immutable audit stream...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No audit records matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0B2545] text-slate-200 uppercase tracking-wider text-[10px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Municipal Actor</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Docket ID</th>
                  <th className="py-3 px-4">Transition</th>
                  <th className="py-3 px-4">Remarks & IP Stamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-500 text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{log.actorName}</div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">
                        {log.actorRole}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded text-[10px] border border-blue-200">
                        {log.action}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {log.fileId !== 'AUTH' && log.fileId !== 'SYSTEM' ? (
                        <button
                          onClick={() => onSelectFile(log.fileId)}
                          className="font-mono font-bold text-blue-600 hover:underline"
                        >
                          {log.fileId}
                        </button>
                      ) : (
                        <span className="font-mono text-slate-400">{log.fileId}</span>
                      )}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-[11px]">
                      {log.previousStatus !== 'NONE' && (
                        <span>
                          <span className="text-slate-400">{log.previousStatus}</span>
                          <span className="mx-1 text-slate-300">→</span>
                        </span>
                      )}
                      <span className="font-semibold text-slate-800">{log.newStatus}</span>
                    </td>

                    <td className="py-3 px-4 max-w-sm">
                      <div className="text-slate-800 line-clamp-1">{log.remarks}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {log.ipAddress}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
