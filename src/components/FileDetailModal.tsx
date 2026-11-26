import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Send,
  AlertTriangle,
  QrCode,
  TrendingUp,
  Clock,
  History,
  MessageSquare,
  Building2,
  Calendar,
  UserCheck,
  Printer,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Download,
  Share2,
  AlertCircle
} from 'lucide-react';
import {
  ApprovalHistoryItem,
  FileComment,
  FORWARD_REASONS,
  ForwardReason,
  MovementHistoryItem,
  MunicipalFile,
  User
} from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api.js';

const WORKFLOW_STAGE_NAMES = [
  'File Registration & Inward Stamp',
  'Officer Technical & Scrutiny Review',
  'Department Head Sanction',
  'Final Administrative Approval',
  'Approved / Work Order Dispatched'
];

interface FileDetailModalProps {
  fileId: string;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
}

export const FileDetailModal: React.FC<FileDetailModalProps> = ({
  fileId,
  isOpen,
  onClose,
  onRefresh
}) => {
  const { user, t } = useAuth();
  const [data, setData] = useState<{
    file: MunicipalFile;
    approvalHistory: ApprovalHistoryItem[];
    movementHistory: MovementHistoryItem[];
    comments: FileComment[];
  } | null>(null);

  const [activeTab, setActiveTab] = useState<'workflow' | 'predictive' | 'movement' | 'qr' | 'comments'>('workflow');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Action modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);

  const [remarks, setRemarks] = useState('');
  const [forwardReason, setForwardReason] = useState<ForwardReason | ''>('');
  const [forwardRemarks, setForwardRemarks] = useState('');
  const [forwardError, setForwardError] = useState<string | null>(null);
  const [workflowSuccess, setWorkflowSuccess] = useState<string | null>(null);
  const forwardSubmissionLock = useRef(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [escalateTo, setEscalateTo] = useState<'head' | 'commissioner'>('head');
  const [newOfficerId, setNewOfficerId] = useState('');
  const [newComment, setNewComment] = useState('');
  const [deptOfficers, setDeptOfficers] = useState<User[]>([]);
  const [qrCodeData, setQrCodeData] = useState<{ qrDataUrl: string; trackingUrl: string } | null>(null);

  const fetchFileDetails = async () => {
    setLoading(true);
    try {
      const res = await api.getFileById(fileId);
      setData(res);
      // Fetch QR code
      api.getFileQR(fileId).then(setQrCodeData).catch(() => {});
      // Fetch department officers for reassignment
      if (res.file.departmentId) {
        api.getUsers(res.file.departmentId, 'officer').then(setDeptOfficers).catch(() => {});
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load file details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && fileId) {
      fetchFileDetails();
    }
  }, [fileId, isOpen]);

  if (!isOpen) return null;

  const handleApprove = async () => {
    if (data && data.file.currentStage >= 4 && user?.role !== 'admin') {
      window.alert('Unauthorized: Only the System Admin can issue final sanction.');
      return;
    }

    const confirmationMessage = data !== null && data.file.currentStage >= 4
      ? 'Confirm final sanction: Approve this docket and issue the sanction order?'
      : 'Confirm approval: Advance docket to the next approval stage?';
    if (!window.confirm(confirmationMessage)) return;
    setActionLoading(true);
    try {
      await api.updateFileWorkflow(fileId, 'approve', remarks || 'Approved by authorized officer');
      setRemarks('');
      await fetchFileDetails();
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Error executing approval');
    } finally {
      setActionLoading(false);
    }
  };

  const openForwardModal = () => {
    setForwardReason('');
    setForwardRemarks('');
    setForwardError(null);
    setWorkflowSuccess(null);
    setShowForwardModal(true);
  };

  const handleForwardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (forwardSubmissionLock.current) return;
    if (!data) return;

    const currentStage = data.file.currentStage;
    if (!Number.isInteger(currentStage) || currentStage < 1 || currentStage >= 4) {
      setForwardError('This docket has no valid next workflow stage.');
      return;
    }
    if (!forwardReason) {
      setForwardError('Select a reason for forwarding this docket.');
      return;
    }
    if (forwardReason === 'Other' && !forwardRemarks.trim()) {
      setForwardError('Please enter remarks when the forwarding reason is Other.');
      return;
    }

    forwardSubmissionLock.current = true;
    setActionLoading(true);
    setForwardError(null);
    try {
      const result = await api.updateFileWorkflow(
        fileId,
        'forward',
        forwardRemarks.trim(),
        undefined,
        forwardReason
      );
      setShowForwardModal(false);
      setWorkflowSuccess(result.message);
      setForwardReason('');
      setForwardRemarks('');
      await fetchFileDetails();
      onRefresh();
    } catch (err: any) {
      setForwardError(err.message || 'Unable to forward this docket. Please try again.');
    } finally {
      forwardSubmissionLock.current = false;
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarks.trim()) {
      alert('Mandatory justification reason required to reject this municipal file');
      return;
    }
    setActionLoading(true);
    try {
      await api.updateFileWorkflow(fileId, 'reject', remarks.trim());
      setShowRejectModal(false);
      setRemarks('');
      await fetchFileDetails();
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarks.trim()) {
      alert('Mandatory deficiency remarks required to return file for applicant correction');
      return;
    }
    setActionLoading(true);
    try {
      await api.updateFileWorkflow(fileId, 'return', remarks.trim());
      setShowReturnModal(false);
      setRemarks('');
      await fetchFileDetails();
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateReason.trim()) {
      alert('Mandatory escalation justification required');
      return;
    }
    setActionLoading(true);
    try {
      await api.escalateFile(fileId, escalateReason.trim(), escalateTo);
      setShowEscalateModal(false);
      setEscalateReason('');
      await fetchFileDetails();
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReassignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfficerId) {
      alert('Please select an officer for reassignment');
      return;
    }
    setActionLoading(true);
    try {
      await api.reassignOfficer(fileId, newOfficerId);
      setShowReassignModal(false);
      await fetchFileDetails();
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const added = await api.addComment(fileId, newComment.trim());
      setData((prev) => (prev ? { ...prev, comments: [...prev.comments, added] } : null));
      setNewComment('');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const stages = [
    { number: 1, title: 'Inward Registration', role: 'Inward Desk' },
    { number: 2, title: 'Technical Scrutiny', role: 'Municipal Officer' },
    { number: 3, title: 'Department Sanction', role: 'Department Head' },
    { number: 4, title: 'Final Approval', role: 'Municipal Commissioner' },
    { number: 5, title: 'Dispatch & Work Order', role: 'Dispatched' },
  ];

  if (loading || !data) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-xl flex items-center gap-3 text-slate-700 text-xs">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span>Loading municipal docket details...</span>
        </div>
      </div>
    );
  }

  const { file, approvalHistory, movementHistory, comments } = data;
  const isOverdue = new Date(file.deadlineDate) < new Date() && !['approved', 'rejected'].includes(file.status);
  const isSystemAdmin = user?.role === 'admin';
  const isFinalSanctionStage = file.currentStage >= 4;
  const hasNextWorkflowStage = Number.isInteger(file.currentStage) && file.currentStage >= 1 && file.currentStage < 4;
  const nextWorkflowStageName = hasNextWorkflowStage
    ? WORKFLOW_STAGE_NAMES[file.currentStage]
    : null;

  // Determine user permission to approve/reject
  const canApprove =
    user?.role === 'admin' ||
    (user?.role === 'department_head' && file.departmentId === user.departmentId) ||
    (user?.role === 'officer' && file.currentStage <= 2 && (file.assignedOfficerId === user.id || file.departmentId === user.departmentId));

  const canEscalate = user?.role === 'admin' || user?.role === 'department_head' || user?.role === 'officer';
  const canReassign = user?.role === 'admin' || user?.role === 'department_head';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden my-4 flex flex-col max-h-[92vh]">
        {/* Top Header */}
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-start justify-between border-b border-[#134074]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm bg-blue-600 px-2 py-0.5 rounded text-white shadow-xs">
                {file.id}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-xs text-blue-200 font-medium">{file.departmentName}</span>
              <span className="text-slate-400">·</span>
              <span className="text-xs text-slate-300">{file.wardName}</span>
              {file.escalationStatus !== 'normal' && (
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {file.escalationStatus === 'escalated_commissioner' ? 'Commissioner Escalated' : 'Head Escalated'}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight line-clamp-2">
              {file.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors ml-4"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 border-b border-slate-200 px-6 flex items-center gap-1 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('workflow')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'workflow'
                ? 'border-blue-600 text-blue-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            <span>Workflow & Actions</span>
          </button>

          <button
            onClick={() => setActiveTab('predictive')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'predictive'
                ? 'border-rose-600 text-rose-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-rose-600" />
            <span>Predictive Delay AI</span>
            <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded-full">
              {file.delayAnalysis?.riskScore}%
            </span>
          </button>

          <button
            onClick={() => setActiveTab('movement')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'movement'
                ? 'border-blue-600 text-blue-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4 text-slate-500" />
            <span>Movement Timeline ({movementHistory.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('qr')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'qr'
                ? 'border-blue-600 text-blue-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4 text-amber-500" />
            <span>QR Code Tracker</span>
          </button>

          <button
            onClick={() => setActiveTab('comments')}
            className={`py-3 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'comments'
                ? 'border-blue-600 text-blue-900 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-slate-500" />
            <span>Internal Notes ({comments.length})</span>
          </button>
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: WORKFLOW & ACTIONS */}
          {activeTab === 'workflow' && (
            <div className="space-y-6">
              {/* Visual 5-Stage Stepper */}
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-600">
                    5-Stage Sequential Approval Pipeline
                  </h3>
                  <span className="text-xs font-semibold text-blue-800">
                    Current Stage: {file.stageName}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 relative">
                  {stages.map((stage) => {
                    const isCompleted = file.currentStage > stage.number || file.status === 'approved';
                    const isCurrent = file.currentStage === stage.number && file.status !== 'approved';

                    return (
                      <div
                        key={stage.number}
                        className={`p-3 rounded-lg border text-center transition-all ${
                          isCompleted
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : isCurrent
                            ? 'bg-blue-50 border-blue-500 shadow-sm ring-1 ring-blue-500 text-blue-950 font-bold'
                            : 'bg-white border-slate-200 text-slate-400 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-center mb-1">
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {stage.number}
                            </div>
                          )}
                        </div>
                        <div className="text-xs font-bold leading-tight">{stage.title}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{stage.role}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Docket Metadata Details Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-slate-200 text-xs">
                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400">Assigned Scrutiny Desk:</span>
                    <div className="font-semibold text-slate-800 mt-0.5">
                      {file.assignedOfficerName}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Description:</span>
                    <div className="text-slate-700 mt-0.5 leading-relaxed">
                      {file.description || 'No description provided.'}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Document Attachment:</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="font-medium text-blue-600">{file.documentName}</span>
                      <span className="text-[10px] text-slate-400">({file.documentSize})</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Priority:</span>
                    <span className="font-bold uppercase text-[11px] text-blue-900">
                      {file.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Submission Date:</span>
                    <span className="font-mono text-slate-700">
                      {new Date(file.submissionDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Target SLA Deadline:</span>
                    <span
                      className={`font-mono font-semibold ${
                        isOverdue ? 'text-rose-600' : 'text-slate-800'
                      }`}
                    >
                      {new Date(file.deadlineDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Duplicate Reference:</span>
                    <span className="font-mono text-slate-600">
                      {file.duplicateReference || 'None'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Section */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700">
                    Governance Actions & Scrutiny Clearance
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Logged in as: {user?.name} ({user?.role})
                  </span>
                </div>

                {workflowSuccess && (
                  <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                    {workflowSuccess}
                  </div>
                )}

                {file.status === 'approved' ? (
                  <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>File docket has received final administrative approval and work order is dispatched.</span>
                  </div>
                ) : file.status === 'rejected' ? (
                  <div className="p-4 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>This docket has been rejected. Check approval history for formal rejection reasons.</span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {/* Forward to Next Stage */}
                    <button
                      onClick={openForwardModal}
                      disabled={actionLoading || !hasNextWorkflowStage}
                      title={!hasNextWorkflowStage ? 'This docket has no valid next workflow stage' : undefined}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Forward to Next Stage</span>
                    </button>

                    {/* Approve Docket */}
                    {canApprove && (!isFinalSanctionStage || isSystemAdmin) && (
                      <button
                        onClick={handleApprove}
                        disabled={actionLoading}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {isFinalSanctionStage && isSystemAdmin
                            ? 'Final Sanction (Commissioner)'
                            : 'Sanction / Approve'}
                        </span>
                      </button>
                    )}

                    {/* Return for Query */}
                    <button
                      onClick={() => setShowReturnModal(true)}
                      disabled={actionLoading}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Return for Correction</span>
                    </button>

                    {/* Reject Docket */}
                    <button
                      onClick={() => setShowRejectModal(true)}
                      disabled={actionLoading}
                      className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject Docket</span>
                    </button>

                    {/* Escalate File */}
                    {canEscalate && (
                      <button
                        onClick={() => setShowEscalateModal(true)}
                        disabled={actionLoading}
                        className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                        <span>SLA Escalation</span>
                      </button>
                    )}

                    {/* Reassign Officer */}
                    {canReassign && (
                      <button
                        onClick={() => setShowReassignModal(true)}
                        disabled={actionLoading}
                        className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Reassign</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PREDICTIVE DELAY INTELLIGENCE (SIH PS000020 HIGHLIGHT) */}
          {activeTab === 'predictive' && (
            <div className="space-y-6">
              {/* Highlight Banner */}
              <div className="bg-gradient-to-r from-blue-900 to-[#0B2545] text-white p-5 rounded-xl border border-blue-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-semibold border border-amber-400/30">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>SIH Problem Statement PS000020 Core Innovation</span>
                  </div>
                  <h3 className="text-lg font-bold">Predictive Delay Intelligence Radar</h3>
                  <p className="text-xs text-blue-200 max-w-xl">
                    Transparent rule-based forecasting engine calibrated with file age, departmental backlog, officer capacity index, and municipal turnaround benchmarks.
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs text-blue-300 uppercase font-semibold">Risk Probability</div>
                  <div className="text-3xl font-extrabold text-white font-mono">
                    {file.delayAnalysis?.riskScore}%
                  </div>
                </div>
              </div>

              {/* 3 Analytics Gauges */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">
                    Risk Category
                  </span>
                  <div
                    className={`text-xl font-extrabold mt-1 uppercase ${
                      file.delayAnalysis?.riskCategory === 'high'
                        ? 'text-rose-600'
                        : file.delayAnalysis?.riskCategory === 'medium'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {file.delayAnalysis?.riskCategory} Risk
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {file.delayAnalysis?.riskCategory === 'high'
                      ? 'High probability of SLA breach without swift clearance'
                      : file.delayAnalysis?.riskCategory === 'medium'
                      ? 'Approaching critical SLA timeline'
                      : 'On track within standard turnaround window'}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">
                    Expected Completion Date
                  </span>
                  <div className="text-xl font-extrabold text-slate-900 mt-1 font-mono">
                    {file.delayAnalysis?.expectedCompletionDate}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Target SLA: {new Date(file.deadlineDate).toISOString().split('T')[0]}
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase">
                    Estimated Delay
                  </span>
                  <div className="text-xl font-extrabold text-rose-600 mt-1 font-mono">
                    +{file.delayAnalysis?.estimatedDelayDays} Days
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Department Turnaround Avg: {file.delayAnalysis?.historicalAvgDays}d
                  </p>
                </div>
              </div>

              {/* Algorithmic Contributing Factors */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                  Key Contributing Factors (Algorithmic Diagnostics)
                </h4>
                <div className="space-y-2">
                  {file.delayAnalysis?.reasons.map((reason, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex items-start gap-2.5 text-xs text-slate-700"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actionable Administrative Recommendation */}
              <div className="bg-blue-50 border border-blue-200 p-5 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-700" />
                  <h4 className="font-bold text-xs uppercase tracking-wider text-blue-900">
                    Recommended Administrative Intervention
                  </h4>
                </div>
                <div className="text-xs text-blue-950 font-medium leading-relaxed">
                  {file.delayAnalysis?.recommendedAction}
                </div>
              </div>

              <div className="text-center text-[10px] text-slate-400 font-mono">
                {t.demoModelNotice} • Calibrated for Ahmedabad Municipal Corporation
              </div>
            </div>
          )}

          {/* TAB 3: MOVEMENT TIMELINE */}
          {activeTab === 'movement' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-600">
                  Chronological File Movement & Inward History
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  {movementHistory.length} Movement Checkpoints
                </span>
              </div>

              <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {movementHistory.map((mov, idx) => (
                  <div key={mov.id} className="relative group">
                    {/* Timeline bullet */}
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-blue-600 ring-4 ring-white border border-blue-700" />

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold text-slate-900">
                        <span className="text-blue-900 font-bold">{mov.action}</span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {new Date(mov.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="text-slate-600 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span>From: <strong className="text-slate-800">{mov.fromDeptName}</strong> ({mov.fromOfficerName})</span>
                        <span className="text-slate-400">→</span>
                        <span>To: <strong className="text-slate-800">{mov.toDeptName}</strong> ({mov.toOfficerName})</span>
                      </div>

                      {(mov.fromStageName || mov.toStageName) && (
                        <div className="text-slate-600 text-[11px]">
                          Stage: <strong className="text-slate-800">{mov.fromStageName || 'Unknown'}</strong>
                          <span className="mx-1 text-slate-400">→</span>
                          <strong className="text-slate-800">{mov.toStageName || 'Unknown'}</strong>
                        </div>
                      )}

                      {mov.actorRole && (
                        <div className="text-slate-600 text-[11px]">
                          Actioned by: <strong className="text-slate-800">{mov.fromOfficerName}</strong> ({mov.actorRole.replace('_', ' ')})
                        </div>
                      )}

                      {mov.reason && (
                        <div className="text-slate-700 text-[11px]">
                          Forwarding reason: <strong>{mov.reason}</strong>
                        </div>
                      )}

                      {mov.remarks && (
                        <div className="text-slate-700 italic pt-1 border-t border-slate-200/60 mt-1">
                          "{mov.remarks}"
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: QR CODE TRACKER */}
          {activeTab === 'qr' && (
            <div className="space-y-6 text-center max-w-md mx-auto py-4">
              <div className="space-y-1">
                <h3 className="font-bold text-base text-slate-900">
                  Municipal Docket QR Tracking Sticker
                </h3>
                <p className="text-xs text-slate-500">
                  Unique QR code cryptographically associated with docket {file.id}
                </p>
              </div>

              {/* QR Image Box */}
              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-md inline-block">
                {qrCodeData?.qrDataUrl ? (
                  <img
                    src={qrCodeData.qrDataUrl}
                    alt={`QR Code for ${file.id}`}
                    className="w-48 h-48 mx-auto"
                  />
                ) : (
                  <div className="w-48 h-48 bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                    Generating QR Token...
                  </div>
                )}
                <div className="mt-3 font-mono text-xs font-bold text-[#0B2545]">
                  {file.id}
                </div>
                <div className="text-[10px] text-slate-400">{file.departmentName}</div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200 font-mono text-[11px] break-all">
                  {qrCodeData?.trackingUrl || 'https://amc-smarttrack.gujarat.gov.in/track/' + file.id}
                </div>

                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => window.print()}
                    className="bg-[#0B2545] hover:bg-[#134074] text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print QR Docket Sticker</span>
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 pt-2 leading-relaxed">
                  Confidentiality Guard: Citizen QR scan yields public progress milestones only. Sensitive financial and internal deliberations are protected by role-based authentication.
                </p>
              </div>
            </div>
          )}

          {/* TAB 5: INTERNAL NOTES & COMMENTS */}
          {activeTab === 'comments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-600">
                  Internal File Scrutiny Notes & Deliberations
                </h3>
                <span className="text-xs text-slate-400">
                  {comments.length} Comments
                </span>
              </div>

              {/* Comments Stream */}
              <div className="space-y-3">
                {comments.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-xl">
                    No remarks recorded yet. Add the first officer note below.
                  </div>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{c.authorName}</span>
                          <span className="text-[10px] text-slate-500">({c.authorDesignation})</span>
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-800">
                            {c.authorRole}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(c.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-slate-700 leading-relaxed pt-1">{c.comment}</div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="pt-2 flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add scrutiny observation, material test verification note..."
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Post Note
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex items-center justify-between text-xs">
          <div className="text-slate-400 font-mono">
            AMC SmartTrack • File Inward Ref: {file.id}
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors cursor-pointer"
          >
            {t.actionClose}
          </button>
        </div>
      </div>

      {/* FORWARD CONFIRMATION MODAL */}
      {showForwardModal && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 flex items-center justify-center p-4">
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="forward-modal-title"
            onSubmit={handleForwardSubmit}
            className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-blue-800">
              <Send className="w-5 h-5" />
              <h2 id="forward-modal-title" className="font-bold text-sm sm:text-base">
                Forward Docket to Next Stage
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
              <div>
                <div className="text-slate-500">Docket ID</div>
                <div className="font-semibold text-slate-900">{file.id}</div>
              </div>
              <div>
                <div className="text-slate-500">File / Project Title</div>
                <div className="font-semibold text-slate-900">{file.title}</div>
              </div>
              <div>
                <div className="text-slate-500">Current Workflow Stage</div>
                <div className="font-semibold text-slate-900">{file.stageName}</div>
              </div>
              <div>
                <div className="text-slate-500">Next Workflow Stage</div>
                <div className="font-semibold text-blue-800">{nextWorkflowStageName || 'Unavailable'}</div>
              </div>
            </div>

            <div>
              <label htmlFor="forward-reason" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reason for Forwarding
              </label>
              <select
                id="forward-reason"
                autoFocus
                value={forwardReason}
                onChange={(event) => {
                  setForwardReason(event.target.value as ForwardReason | '');
                  setForwardError(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a forwarding reason</option>
                {FORWARD_REASONS.map((reason) => (
                  <option key={reason} value={reason}>{reason}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="forward-remarks" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Officer Remarks{forwardReason === 'Other' ? ' *' : ' (optional)'}
              </label>
              <textarea
                id="forward-remarks"
                rows={3}
                value={forwardRemarks}
                onChange={(event) => {
                  setForwardRemarks(event.target.value);
                  setForwardError(null);
                }}
                placeholder="Enter remarks or explain why this docket is being forwarded..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {forwardError && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{forwardError}</span>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowForwardModal(false);
                  setForwardReason('');
                  setForwardRemarks('');
                  setForwardError(null);
                }}
                disabled={actionLoading}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading || !hasNextWorkflowStage}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {actionLoading ? 'Forwarding...' : 'Confirm & Forward'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
              <XCircle className="w-5 h-5" />
              <span>Confirm File Docket Rejection</span>
            </div>
            <p className="text-xs text-slate-600">
              Rejection terminates the approval lifecycle. Please provide mandatory justification for rejection to be permanently recorded in the municipal audit log:
            </p>
            <textarea
              required
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Non-compliance with GDCR 2024 fire setback regulations..."
              className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectSubmit}
                disabled={actionLoading}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-lg"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RETURN MODAL */}
      {showReturnModal && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
              <RotateCcw className="w-5 h-5" />
              <span>Return File for Applicant Query</span>
            </div>
            <p className="text-xs text-slate-600">
              Return this file back to applicant / contractor with formal rectification requirements:
            </p>
            <textarea
              required
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Missing structural stability endorsement from chartered engineer..."
              className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowReturnModal(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleReturnSubmit}
                disabled={actionLoading}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg"
              >
                Return File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ESCALATE MODAL */}
      {showEscalateModal && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-purple-700 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Trigger SLA Escalation</span>
            </div>
            <p className="text-xs text-slate-600">
              Escalate this file docket directly to higher municipal authorities to prevent critical SLA breach:
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Escalation Level
              </label>
              <select
                value={escalateTo}
                onChange={(e) => setEscalateTo(e.target.value as any)}
                className="w-full p-2 text-xs border border-slate-200 rounded-lg"
              >
                <option value="head">Escalate to Department Head (HOD)</option>
                <option value="commissioner">Escalate to Municipal Commissioner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Escalation Justification
              </label>
              <textarea
                required
                rows={3}
                value={escalateReason}
                onChange={(e) => setEscalateReason(e.target.value)}
                placeholder="e.g. Scrutiny delayed past 48h SLA threshold; urgent tender clearance needed..."
                className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowEscalateModal(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleEscalateSubmit}
                disabled={actionLoading}
                className="px-4 py-1.5 bg-purple-700 hover:bg-purple-600 text-white font-semibold rounded-lg"
              >
                Trigger Escalation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REASSIGN MODAL */}
      {showReassignModal && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <UserCheck className="w-5 h-5 text-blue-600" />
              <span>Reassign File Docket</span>
            </div>
            <p className="text-xs text-slate-600">
              Transfer this docket to another officer to balance departmental workload:
            </p>

            <select
              value={newOfficerId}
              onChange={(e) => setNewOfficerId(e.target.value)}
              className="w-full p-2 text-xs border border-slate-200 rounded-lg"
            >
              <option value="">Select Target Officer</option>
              {deptOfficers.map((off) => (
                <option key={off.id} value={off.id}>
                  {off.name} ({off.designation})
                </option>
              ))}
            </select>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowReassignModal(false)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleReassignSubmit}
                disabled={actionLoading}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg"
              >
                Confirm Reassignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
