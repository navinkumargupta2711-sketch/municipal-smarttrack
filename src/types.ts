export type UserRole = 'admin' | 'department_head' | 'officer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string | 'all';
  departmentName: string;
  designation: string;
  phone: string;
  active: boolean;
  avatar?: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  nameGu: string;
  nameHi: string;
  icon: string;
  headId: string;
  headName: string;
  description: string;
  wardCoverage: string[];
  totalFiles: number;
  pendingFiles: number;
  highRiskFiles: number;
  avgTurnaroundDays: number;
}

export interface Ward {
  id: string;
  code: string;
  name: string;
  zone: string;
}

export type FilePriority = 'urgent' | 'high' | 'medium' | 'low';
export type FileStatus = 
  | 'submitted' 
  | 'under_review' 
  | 'pending_head_approval' 
  | 'pending_admin_approval' 
  | 'approved' 
  | 'rejected' 
  | 'returned';

export type EscalationStatus = 'normal' | 'escalated_head' | 'escalated_commissioner';

export const FORWARD_REASONS = [
  'Technical Scrutiny Completed',
  'Documents Verified',
  'No Issues Found',
  'Approval Recommended',
  'Inspection Completed',
  'Other'
] as const;

export type ForwardReason = typeof FORWARD_REASONS[number];

export interface DelayAnalysis {
  riskScore: number;
  riskCategory: 'low' | 'medium' | 'high';
  expectedCompletionDate: string;
  estimatedDelayDays: number;
  reasons: string[];
  departmentWorkloadIndex: number;
  officerWorkloadIndex: number;
  historicalAvgDays: number;
  recommendedAction: string;
}

export interface MunicipalFile {
  id: string;
  title: string;
  description: string;
  departmentId: string;
  departmentName: string;
  wardId: string;
  wardName: string;
  createdById: string;
  createdByName: string;
  assignedOfficerId: string;
  assignedOfficerName: string;
  priority: FilePriority;
  status: FileStatus;
  currentStage: number;
  stageName: string;
  submissionDate: string;
  deadlineDate: string;
  completedDate?: string;
  documentName?: string;
  documentSize?: string;
  documentUrl?: string;
  duplicateReference?: string;
  delayAnalysis: DelayAnalysis;
  escalationStatus: EscalationStatus;
  escalationReason?: string;
  tags: string[];
}

export interface ApprovalHistoryItem {
  id: string;
  fileId: string;
  stageNumber: number;
  stageName: string;
  action: 'submit' | 'approve' | 'reject' | 'return' | 'forward' | 'escalate';
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  remarks: string;
  timestamp: string;
}

export interface MovementHistoryItem {
  id: string;
  fileId: string;
  fromDeptId: string;
  fromDeptName: string;
  toDeptId: string;
  toDeptName: string;
  fromOfficerId: string;
  fromOfficerName: string;
  toOfficerId: string;
  toOfficerName: string;
  action: string;
  remarks: string;
  timestamp: string;
  actorRole?: UserRole;
  reason?: ForwardReason;
  fromStageName?: string;
  toStageName?: string;
}

export interface FileComment {
  id: string;
  fileId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorDesignation: string;
  comment: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId: string | 'all' | 'admin';
  roleTarget?: UserRole;
  departmentId?: string;
  title: string;
  message: string;
  type: 'assignment' | 'deadline' | 'high_risk' | 'escalation' | 'approval' | 'system';
  fileId?: string;
  read: boolean;
  timestamp: string;
}

export interface AuditLogItem {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  fileId: string;
  previousStatus: string;
  newStatus: string;
  remarks: string;
  ipAddress: string;
  timestamp: string;
}

export interface EscalationRecord {
  id: string;
  fileId: string;
  fileTitle: string;
  departmentId: string;
  escalatedById: string;
  escalatedByName: string;
  escalatedToLevel: 'head' | 'commissioner';
  reason: string;
  previousPriority: FilePriority;
  timestamp: string;
  resolved: boolean;
  resolvedAt?: string;
}

export interface DashboardStats {
  kpis: {
    totalFiles: number;
    pendingFiles: number;
    approvedFiles: number;
    rejectedFiles: number;
    overdueFiles: number;
    highRiskFiles: number;
  };
  statusCounts: {
    submitted: number;
    under_review: number;
    pending_head_approval: number;
    pending_admin_approval: number;
    approved: number;
    rejected: number;
    returned: number;
  };
  departmentPendingChart: {
    departmentId: string;
    code: string;
    name: string;
    pending: number;
    highRisk: number;
    total: number;
  }[];
  priorityAlerts: MunicipalFile[];
  upcomingDeadlines: MunicipalFile[];
  recentActivities: AuditLogItem[];
}

export interface OfficerWorkloadItem {
  officerId: string;
  name: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  totalAssigned: number;
  pendingFiles: number;
  completedFiles: number;
  highRiskFiles: number;
  capacityStatus: 'Optimal' | 'Heavy' | 'Overloaded';
}
