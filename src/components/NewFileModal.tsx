import React, { useState, useEffect } from 'react';
import {
  X,
  FilePlus,
  Upload,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Calendar,
  UserCheck
} from 'lucide-react';
import { Department, FilePriority, User, Ward } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

interface NewFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFileCreated: (fileId: string) => void;
}

export const NewFileModal: React.FC<NewFileModalProps> = ({
  isOpen,
  onClose,
  onFileCreated
}) => {
  const { user, t, selectedDepartment } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [wards, setWards] = useState<Ward[]>([]);
  const [officers, setOfficers] = useState<User[]>([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState(
    user?.role === 'department_head' ? user.departmentId : 'dept-roads'
  );
  const [wardId, setWardId] = useState('w1');
  const [assignedOfficerId, setAssignedOfficerId] = useState('');
  const [priority, setPriority] = useState<FilePriority>('medium');
  const [deadlineDate, setDeadlineDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [documentName, setDocumentName] = useState('Technical_Proposal_Annexure.pdf');
  const [duplicateRef, setDuplicateRef] = useState('');

  // Duplicate detection state
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      api.getDepartments().then(setDepartments);
      api.getWards().then(setWards);
    }
  }, [isOpen]);

  useEffect(() => {
    if (departmentId) {
      api.getUsers(departmentId, 'officer').then((data) => {
        setOfficers(data);
        if (data.length > 0 && !assignedOfficerId) {
          setAssignedOfficerId(data[0].id);
        }
      });
    }
  }, [departmentId]);

  // Live duplicate check debounce
  useEffect(() => {
    if (!title.trim() || title.trim().length < 6) {
      setDuplicateWarning(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.checkDuplicate(title, departmentId, duplicateRef || undefined);
        if (res.isDuplicate && res.duplicateFile) {
          setDuplicateWarning(
            `Potential duplicate detected: "${res.duplicateFile.title}" (${res.duplicateFile.id}) is already registered in this department.`
          );
        } else {
          setDuplicateWarning(null);
        }
      } catch (err) {
        // quiet error
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [title, departmentId, duplicateRef]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a file docket title');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const created = await api.createFile({
        title: title.trim(),
        description: description.trim(),
        departmentId,
        wardId,
        assignedOfficerId: assignedOfficerId || undefined,
        priority,
        deadlineDate: new Date(`${deadlineDate}T18:00:00Z`).toISOString(),
        documentName,
        duplicateReference: duplicateRef.trim() || undefined,
      });

      onFileCreated(created.id);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to register file docket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-center justify-between border-b border-[#134074]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <FilePlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-base tracking-tight">{t.actionCreateFile}</h2>
              <div className="text-[11px] text-blue-200">
                Inward docket registration • Ahmedabad Municipal Corporation
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {duplicateWarning && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>{duplicateWarning}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              File / Tender Docket Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. BRTS Corridor Asphalt Resurfacing & Kerb Re-alignment"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Department & Ward */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Department <span className="text-rose-500">*</span>
              </label>
              <select
                value={departmentId}
                disabled={user?.role === 'department_head'}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Administrative Ward <span className="text-rose-500">*</span>
              </label>
              <select
                value={wardId}
                onChange={(e) => setWardId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {wards.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.zone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Description & Scope of Work
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed technical specifications, estimated budget, site location, or reference..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Officer Assignment, Priority & Deadline */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Assign Scrutiny Officer
              </label>
              <select
                value={assignedOfficerId}
                onChange={(e) => setAssignedOfficerId(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {officers.map((off) => (
                  <option key={off.id} value={off.id}>
                    {off.name}
                  </option>
                ))}
                {officers.length === 0 && (
                  <option value={user?.id || ''}>{user?.name} (Self)</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Priority Tier
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as FilePriority)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="urgent">Urgent (48h SLA)</option>
                <option value="high">High Priority</option>
                <option value="medium">Standard (7 days)</option>
                <option value="low">Routine (15 days)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Target SLA Deadline
              </label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Duplicate Reference & Document Attachment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Reference / Tender Number (Optional)
              </label>
              <input
                type="text"
                value={duplicateRef}
                onChange={(e) => setDuplicateRef(e.target.value)}
                placeholder="e.g. AMC/ENG/2026/SAT-042"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Document Attachment (PDF)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={documentName}
                  onChange={(e) => setDocumentName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Footer Submit Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <div className="text-[11px] text-slate-400">
              Unique File ID and QR Code will be issued automatically upon submission.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                {t.actionCancel}
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Registering...' : t.actionSubmit}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
