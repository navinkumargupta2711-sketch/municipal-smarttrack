import React, { useState } from 'react';
import { AuthProvider, useAuth, DEMO_USERS } from './context/AuthContext.js';
import QRCode from 'qrcode';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Shield,
  UserCheck,
  X,
  AlertTriangle,
  Clock,
  FileText,
  Download,
  LayoutDashboard,
  Building2,
  FolderOpen,
  PlusCircle,
  QrCode,
  TrendingUp,
  ClockAlert,
  Users2,
  FileSpreadsheet,
  History,
  Calendar as CalendarIcon,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Scale,
  Users,
  Search,
  Filter,
  Eye,
  FilePlus,
  RotateCcw,
  Send,
  Printer,
  ShieldAlert,
  Sliders,
  RefreshCw,
  Scan,
  UserPlus,
  Plus,
  Info,
  Lock,
  XCircle,
  Hammer,
  Droplets,
  Waves,
  HeartPulse,
  Trash2,
  Compass,
  Zap,
  Trees,
  Receipt
} from 'lucide-react';

// ============================================================================
// 1. DATA TYPES & INTERFACES
// ============================================================================
export type UserRole = 'admin' | 'department_head' | 'officer';
export type SupportedLanguage = 'en' | 'gu' | 'hi';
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

// ============================================================================
// 2. MULTILINGUAL LOCALIZATION (English, Gujarati, Hindi)
// ============================================================================
export interface Translations {
  appName: string;
  orgName: string;
  tagline: string;
  problemStatement: string;
  navHome: string;
  navDashboard: string;
  navDepartments: string;
  navFiles: string;
  navRegisterFile: string;
  navQRTracker: string;
  navPredictive: string;
  navSLA: string;
  navWorkload: string;
  navReports: string;
  navAuditLogs: string;
  navCalendar: string;
  navAdmin: string;
  actionLogin: string;
  actionLogout: string;
  actionCreateFile: string;
  actionApprove: string;
  actionReject: string;
  actionReturn: string;
  actionForward: string;
  actionEscalate: string;
  actionReassign: string;
  actionExportCSV: string;
  actionScanQR: string;
  actionViewDetails: string;
  actionClose: string;
  actionSubmit: string;
  actionCancel: string;
  actionSearch: string;
  actionFilter: string;
  roleAdmin: string;
  roleHead: string;
  roleOfficer: string;
  kpiTotalFiles: string;
  kpiPendingFiles: string;
  kpiApprovedFiles: string;
  kpiRejectedFiles: string;
  kpiOverdueFiles: string;
  kpiHighRisk: string;
  statusSubmitted: string;
  statusUnderReview: string;
  statusPendingHead: string;
  statusPendingAdmin: string;
  statusApproved: string;
  statusRejected: string;
  statusReturned: string;
  prioUrgent: string;
  prioHigh: string;
  prioMedium: string;
  prioLow: string;
  predictiveTitle: string;
  predictiveSubtitle: string;
  riskScore: string;
  expectedCompletion: string;
  delayDuration: string;
  recommendedAction: string;
  demoModelNotice: string;
  allDepartments: string;
  ward: string;
  assignedOfficer: string;
  submissionDate: string;
  deadlineDate: string;
  notifications: string;
  noNotifications: string;
  switchDemoRole: string;
  demoNotice: string;
}

export const translations: Record<SupportedLanguage, Translations> = {
  en: {
    appName: 'Municipal SmartTrack',
    orgName: 'Ahmedabad Municipal Corporation',
    tagline: 'Predictive Municipal File Tracking & Approval Management Platform',
    problemStatement: 'Smart India Hackathon • Problem Statement PS000020',
    navHome: 'Home',
    navDashboard: 'Dashboard',
    navDepartments: 'Departments',
    navFiles: 'File Directory',
    navRegisterFile: 'Register Docket',
    navQRTracker: 'QR Tracking',
    navPredictive: 'Predictive Delay AI',
    navSLA: 'SLA & Escalation',
    navWorkload: 'Officer Workload',
    navReports: 'Reports & Analytics',
    navAuditLogs: 'Audit Trail',
    navCalendar: 'Calendar',
    navAdmin: 'Administration',
    actionLogin: 'Sign In',
    actionLogout: 'Sign Out',
    actionCreateFile: 'Register New Docket',
    actionApprove: 'Approve Docket',
    actionReject: 'Reject Docket',
    actionReturn: 'Return for Query',
    actionForward: 'Forward to Next Stage',
    actionEscalate: 'Escalate Docket',
    actionReassign: 'Reassign Officer',
    actionExportCSV: 'Export to CSV',
    actionScanQR: 'Scan File QR Code',
    actionViewDetails: 'Inspect File',
    actionClose: 'Close',
    actionSubmit: 'Submit Docket',
    actionCancel: 'Cancel',
    actionSearch: 'Search by File ID, title, ward...',
    actionFilter: 'Filter Dockets',
    roleAdmin: 'System Administrator',
    roleHead: 'Department Head',
    roleOfficer: 'Municipal Officer',
    kpiTotalFiles: 'Total Dockets',
    kpiPendingFiles: 'Pending Processing',
    kpiApprovedFiles: 'Sanctioned / Approved',
    kpiRejectedFiles: 'Rejected',
    kpiOverdueFiles: 'SLA Overdue',
    kpiHighRisk: 'High Delay Risk',
    statusSubmitted: 'Inwarded / Submitted',
    statusUnderReview: 'Technical Review',
    statusPendingHead: 'Pending Head Sanction',
    statusPendingAdmin: 'Pending Final Approval',
    statusApproved: 'Sanctioned & Dispatched',
    statusRejected: 'Rejected',
    statusReturned: 'Returned for Query',
    prioUrgent: 'Urgent (48h)',
    prioHigh: 'High Priority',
    prioMedium: 'Standard',
    prioLow: 'Routine',
    predictiveTitle: 'Predictive Delay Intelligence',
    predictiveSubtitle: 'Rule-based algorithmic forecasting calibrated for municipal governance workflows',
    riskScore: 'Delay Risk Probability',
    expectedCompletion: 'Predicted Completion Date',
    delayDuration: 'Estimated SLA Delay',
    recommendedAction: 'Recommended Intervention',
    demoModelNotice: 'Transparent Rule-Based Governance Engine (Demo Model)',
    allDepartments: 'All AMC Departments',
    ward: 'Administrative Ward',
    assignedOfficer: 'Assigned Scrutiny Desk',
    submissionDate: 'Inward Timestamp',
    deadlineDate: 'Target SLA Deadline',
    notifications: 'Civic Alerts & Notifications',
    noNotifications: 'All alerts cleared',
    switchDemoRole: 'Switch Demo Persona:',
    demoNotice: 'SIH Demo Portal • Data simulates Ahmedabad Municipal Corporation governance records'
  },
  gu: {
    appName: 'મ્યુનિસિપલ સ્માર્ટટ્રેક',
    orgName: 'અમદાવાદ મ્યુનિસિપલ કોર્પોરેશન (AMC)',
    tagline: 'પ્રેડિક્ટિવ મ્યુનિસિપલ ફાઇલ ટ્રેકિંગ અને મંજૂરી વ્યવસ્થાપન પ્લેટફોર્મ',
    problemStatement: 'સ્માર્ટ ઇન્ડિયા હેકાથોન • સમસ્યા વિવરણ PS000020',
    navHome: 'મુખ્ય પૃષ્ઠ',
    navDashboard: 'ડેશબોર્ડ',
    navDepartments: 'ખાતાઓ / વિભાગો',
    navFiles: 'ફાઇલ ડિરેક્ટરી',
    navRegisterFile: 'નવી ફાઇલ દાખલ કરો',
    navQRTracker: 'QR કોડ ટ્રેકિંગ',
    navPredictive: 'વિલંબ અનુમાન (AI)',
    navSLA: 'SLA અને મોનિટરિંગ',
    navWorkload: 'અધિકારી વર્કલોડ',
    navReports: 'અહેવાલો અને આંકડા',
    navAuditLogs: 'ઓડિટ લોગ્સ',
    navCalendar: 'કેલેન્ડર',
    navAdmin: 'વહીવટ સંચાલન',
    actionLogin: 'લૉગ ઇન',
    actionLogout: 'લૉગ આઉટ',
    actionCreateFile: 'નવી ફાઇલ રજીસ્ટર કરો',
    actionApprove: 'ફાઇલ મંજૂર કરો',
    actionReject: 'ફાઇલ નામંજૂર કરો',
    actionReturn: 'સુધારા માટે પરત કરો',
    actionForward: 'આગળના તબક્કે મોકલો',
    actionEscalate: 'ઉચ્ચ અધિકારીને મોકલો',
    actionReassign: 'અધિકારી બદલો',
    actionExportCSV: 'CSV ડાઉનલોડ કરો',
    actionScanQR: 'QR કોડ સ્કેન કરો',
    actionViewDetails: 'વિગત જુઓ',
    actionClose: 'બંધ કરો',
    actionSubmit: 'સબમિટ કરો',
    actionCancel: 'રદ કરો',
    actionSearch: 'ફાઇલ નંબર, નામ અથવા વોર્ડથી શોધો...',
    actionFilter: 'ફિલ્ટર કરો',
    roleAdmin: 'સિસ્ટમ એડમિનિસ્ટ્રેટર',
    roleHead: 'વિભાગ વડા (HOD)',
    roleOfficer: 'મ્યુનિસિપલ અધિકારી',
    kpiTotalFiles: 'કુલ ફાઇલો',
    kpiPendingFiles: 'બાકી ફાઇલો',
    kpiApprovedFiles: 'મંજૂર થયેલ ફાઇલો',
    kpiRejectedFiles: 'નામંજૂર થયેલ',
    kpiOverdueFiles: 'મુદત વીતી ગયેલ (ઓવરડ્યુ)',
    kpiHighRisk: 'વિલંબનું ઊંચું જોખમ',
    statusSubmitted: 'ઇનવર્ડ / રજૂ થયેલ',
    statusUnderReview: 'ટેકનિકલ ચકાસણી હેઠળ',
    statusPendingHead: 'વિભાગ વડાની મંજૂરી બાકી',
    statusPendingAdmin: 'અંતિમ મંજૂરી બાકી',
    statusApproved: 'મંજૂર અને ડિસ્પેચ',
    statusRejected: 'નામંજૂર',
    statusReturned: 'પૂર્તતા માટે પરત',
    prioUrgent: 'અત્યંત તાકીદનું (૪૮ કલાક)',
    prioHigh: 'ઉચ્ચ અગ્રતા',
    prioMedium: 'સામાન્ય',
    prioLow: 'નિયમિત',
    predictiveTitle: 'પ્રેડિક્ટિવ વિલંબ વિશ્લેષણ',
    predictiveSubtitle: 'મ્યુનિસિપલ વહીવટ માટે નિયમ-આધારિત ગાણિતિક અનુમાન મોડેલ',
    riskScore: 'વિલંબ થવાની સંભાવના (%)',
    expectedCompletion: 'અપેક્ષિત પૂર્ણતા તારીખ',
    delayDuration: 'અંદાજિત વિલંબ (દિવસ)',
    recommendedAction: 'ભલામણ કરેલ વહીવટી પગલું',
    demoModelNotice: 'પારદર્શક નિયમ-આધારિત શાસન મોડેલ (ડેમો વર્ઝન)',
    allDepartments: 'તમામ એએમસી વિભાગો',
    ward: 'વહીવટી વોર્ડ',
    assignedOfficer: 'સોંપાયેલ અધિકારી',
    submissionDate: 'ઇનવર્ડ તારીખ અને સમય',
    deadlineDate: 'SLA મુદત તારીખ',
    notifications: 'મ્યુનિસિપલ સૂચનાઓ',
    noNotifications: 'કોઈ નવી સૂચના નથી',
    switchDemoRole: 'ડેમો ખાતું બદલો:',
    demoNotice: 'સ્માર્ટ ઇન્ડિયા હેકાથોન ડેમો પોર્ટલ • અમદાવાદ મ્યુનિસિપલ કોર્પોરેશન'
  },
  hi: {
    appName: 'म्यूनिसिपल स्मार्टट्रैक',
    orgName: 'अहमदाबाद नगर निगम (AMC)',
    tagline: 'स्मार्ट शहरों के लिए भविष्यसूचक नगरपालिका फ़ाइल ट्रैकिंग और अनुमोदन मंच',
    problemStatement: 'स्मार्ट इंडिया हैकथॉन • समस्या विवरण PS000020',
    navHome: 'मुख्य पृष्ठ',
    navDashboard: 'डैशबोर्ड',
    navDepartments: 'विभाग',
    navFiles: 'फ़ाइल निर्देशिका',
    navRegisterFile: 'नई फ़ाइल दर्ज करें',
    navQRTracker: 'QR कोड ट्रैकिंग',
    navPredictive: 'विलंब पूर्वानुमान (AI)',
    navSLA: 'SLA एवं निगरानी',
    navWorkload: 'अधिकारी कार्यभार',
    navReports: 'रिपोर्ट और विश्लेषण',
    navAuditLogs: 'ऑडिट लॉग्स',
    navCalendar: 'कैलेंडर',
    navAdmin: 'प्रशासनिक सेटिंग्स',
    actionLogin: 'लॉग इन करें',
    actionLogout: 'लॉग आउट',
    actionCreateFile: 'नई फ़ाइल दर्ज करें',
    actionApprove: 'फ़ाइल स्वीकृत करें',
    actionReject: 'फ़ाइल अस्वीकृत करें',
    actionReturn: 'सुधार हेतु लौटाएं',
    actionForward: 'अगले चरण पर भेजें',
    actionEscalate: 'उच्चाधिकारी को प्रेषित करें',
    actionReassign: 'अधिकारी बदलें',
    actionExportCSV: 'CSV डाउनलोड करें',
    actionScanQR: 'QR कोड स्कैन करें',
    actionViewDetails: 'विवरण देखें',
    actionClose: 'बंद करें',
    actionSubmit: 'जमा करें',
    actionCancel: 'रद्द करें',
    actionSearch: 'फ़ाइल संख्या, शीर्षक या वार्ड खोजें...',
    actionFilter: 'फ़िल्टर करें',
    roleAdmin: 'सिस्टम प्रशासक',
    roleHead: 'विभागाध्यक्ष (HOD)',
    roleOfficer: 'नगर निगम अधिकारी',
    kpiTotalFiles: 'कुल फ़ाइलें',
    kpiPendingFiles: 'लंबित फ़ाइलें',
    kpiApprovedFiles: 'स्वीकृत फ़ाइलें',
    kpiRejectedFiles: 'अस्वीकृत फ़ाइलें',
    kpiOverdueFiles: 'समय सीमा पार (ओवरड्यू)',
    kpiHighRisk: 'अत्यधिक विलंब जोखिम',
    statusSubmitted: 'आवक / प्रस्तुत',
    statusUnderReview: 'तकनीकी समीक्षाधीन',
    statusPendingHead: 'विभागाध्यक्ष अनुमोदन लंबित',
    statusPendingAdmin: 'अंतिम अनुमोदन लंबित',
    statusApproved: 'स्वीकृत एवं कार्य आदेश जारी',
    statusRejected: 'अस्वीकृत',
    statusReturned: 'सुधार हेतु प्रेषित',
    prioUrgent: 'अति आवश्यक (48 घंटे)',
    prioHigh: 'उच्च प्राथमिकता',
    prioMedium: 'सामान्य',
    prioLow: 'नियमित',
    predictiveTitle: 'भविष्यसूचक विलंब विश्लेषण',
    predictiveSubtitle: 'नियम-आधारित विश्लेषणात्मक मॉडल',
    riskScore: 'विलंब की संभावना (%)',
    expectedCompletion: 'अनुमानित पूर्णता तिथि',
    delayDuration: 'अनुमानित विलंब (दिन)',
    recommendedAction: 'अनुशंसित प्रशासनिक कार्रवाई',
    demoModelNotice: 'पारदर्शी नियम-आधारित शासन प्रणाली (डेमो मॉडल)',
    allDepartments: 'सभी नगर निगम विभाग',
    ward: 'प्रशासनिक वार्ड',
    assignedOfficer: 'नियुक्त समीक्षा अधिकारी',
    submissionDate: 'आवक तिथि एवं समय',
    deadlineDate: 'लक्ष्य SLA अंतिम तिथि',
    notifications: 'प्रशासनिक सूचनाएं',
    noNotifications: 'कोई नई सूचना नहीं',
    switchDemoRole: 'डेमो खाता बदलें:',
    demoNotice: 'स्मार्ट इंडिया हैकथॉन डेमोंस्ट्रेशन • अहमदाबाद नगर निगम'
  }
};

// ============================================================================
// 3. PREDICTIVE DELAY ENGINE (PS000020 Core Algorithm)
// ============================================================================
export function calculateDelayAnalysis(
  file: Partial<MunicipalFile>,
  departmentPendingCount: number,
  officerPendingCount: number,
  historicalAvgDays: number = 7.5
): DelayAnalysis {
  const now = new Date();
  const submissionDate = file.submissionDate ? new Date(file.submissionDate) : now;
  const deadlineDate = file.deadlineDate ? new Date(file.deadlineDate) : new Date(now.getTime() + 7 * 86400000);

  const elapsedDays = Math.max(0.1, (now.getTime() - submissionDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysToDeadline = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

  const currentStage = file.currentStage || 1;
  const remainingStages = Math.max(1, 5 - currentStage);

  const stageWeights: Record<number, number> = {
    1: 1.0,
    2: 2.5,
    3: 2.0,
    4: 1.5,
    5: 0.5,
  };

  let estimatedRemainingBaseDays = 0;
  for (let s = currentStage; s <= 4; s++) {
    estimatedRemainingBaseDays += stageWeights[s] || 1.5;
  }

  const deptCongestionFactor = 1 + Math.max(0, (departmentPendingCount - 5) * 0.035);
  const officerCongestionFactor = 1 + Math.max(0, (officerPendingCount - 2) * 0.08);

  const priorityMultipliers: Record<FilePriority, number> = {
    urgent: 0.65,
    high: 0.85,
    medium: 1.0,
    low: 1.25,
  };
  const prioFactor = priorityMultipliers[file.priority || 'medium'];

  const predictedRemainingDays = Math.max(
    0.5,
    Number((estimatedRemainingBaseDays * deptCongestionFactor * officerCongestionFactor * prioFactor).toFixed(1))
  );

  const expectedCompletion = new Date(now.getTime() + predictedRemainingDays * 86400000);
  const estimatedDelayDays = Number((predictedRemainingDays - daysToDeadline).toFixed(1));

  let riskScore = 0;
  if (daysToDeadline <= 0) {
    riskScore = Math.min(100, 75 + Math.round(Math.abs(daysToDeadline) * 8));
  } else {
    const ratio = predictedRemainingDays / Math.max(0.5, daysToDeadline);
    if (ratio > 1.3) {
      riskScore = Math.min(99, Math.round(70 + (ratio - 1.3) * 20));
    } else if (ratio > 0.9) {
      riskScore = Math.round(40 + (ratio - 0.9) * 75);
    } else {
      riskScore = Math.max(5, Math.round(ratio * 35));
    }
  }

  let riskCategory: 'low' | 'medium' | 'high' = 'low';
  if (riskScore >= 70) riskCategory = 'high';
  else if (riskScore >= 40) riskCategory = 'medium';
  else riskCategory = 'low';

  const reasons: string[] = [];
  if (daysToDeadline < 1 && daysToDeadline >= 0) {
    reasons.push(`Critical deadline: only ${Math.round(daysToDeadline * 24)} hours remaining to SLA target`);
  } else if (daysToDeadline < 0) {
    reasons.push(`SLA Breached: Overdue by ${Math.abs(Math.round(daysToDeadline))} days`);
  }

  if (departmentPendingCount >= 10) {
    reasons.push(`High department backlog (${departmentPendingCount} active files in queue)`);
  } else if (departmentPendingCount >= 6) {
    reasons.push(`Moderate department queue (${departmentPendingCount} pending files)`);
  }

  if (officerPendingCount >= 4) {
    reasons.push(`Assigned officer has heavy load (${officerPendingCount} active files)`);
  }

  if (currentStage === 2 && elapsedDays > 2) {
    reasons.push(`Technical scrutiny stage has taken ${elapsedDays.toFixed(1)} days (exceeds 48h SLA)`);
  } else if (currentStage === 3 && elapsedDays > 3) {
    reasons.push(`Awaiting Department Head sanction for ${elapsedDays.toFixed(1)} days`);
  }

  if (file.priority === 'urgent' && riskScore >= 40) {
    reasons.push(`Urgent priority file requires immediate clearance to prevent citizen disruption`);
  }

  if (reasons.length === 0) {
    reasons.push('Processing timeline is healthy and within municipal turnaround benchmark');
  }

  let recommendedAction = 'Routine tracking: continue normal workflow progression.';
  if (riskScore >= 75) {
    if (officerPendingCount >= 4) {
      recommendedAction = 'Action Required: Reassign file to an available secondary officer or invoke fast-track desk.';
    } else {
      recommendedAction = 'Urgent Escalation: Escalate immediately to Department Head / Additional Municipal Commissioner.';
    }
  } else if (riskScore >= 50) {
    recommendedAction = 'Cautionary Notice: Issue SLA alert ping to assigned scrutiny desk to prioritize this docket today.';
  }

  return {
    riskScore,
    riskCategory,
    expectedCompletionDate: expectedCompletion.toISOString().split('T')[0],
    estimatedDelayDays: Math.max(0, estimatedDelayDays),
    reasons,
    departmentWorkloadIndex: Number(deptCongestionFactor.toFixed(2)),
    officerWorkloadIndex: Number(officerCongestionFactor.toFixed(2)),
    historicalAvgDays,
    recommendedAction,
  };
}

// ============================================================================
// 4. AUTH CONTEXT & DEMO PERSONAS
// ============================================================================
// Imported from ./context/AuthContext.js to share single React Context tree across all components

// ============================================================================
// 5. REST API CLIENT (WITH STANDALONE FALLBACK)
// ============================================================================
let authToken: string | null = localStorage.getItem('amc_smarttrack_token') || 'u-admin';

export function setToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('amc_smarttrack_token', token);
  } else {
    localStorage.removeItem('amc_smarttrack_token');
  }
}

export function getToken(): string | null {
  return authToken;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${response.status}: ${response.statusText}`);
  }

  return response.json();
}

export const api = {
  async login(email: string, password?: string): Promise<{ user: User; token: string; message: string }> {
    const res = await request<{ user: User; token: string; message: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: password || 'demo123' })
    });
    setToken(res.token);
    return res;
  },

  async getCurrentUser(): Promise<User> {
    const res = await request<{ user: User }>('/api/auth/me');
    return res.user;
  },

  async logout(): Promise<void> {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } finally {
      setToken(null);
    }
  },

  async getDepartments(): Promise<Department[]> {
    return request<Department[]>('/api/departments');
  },

  async addDepartment(dept: Partial<Department>): Promise<Department> {
    return request<Department>('/api/departments', {
      method: 'POST',
      body: JSON.stringify(dept)
    });
  },

  async getWards(): Promise<Ward[]> {
    return request<Ward[]>('/api/wards');
  },

  async getUsers(departmentId?: string, role?: string): Promise<User[]> {
    const params = new URLSearchParams();
    if (departmentId) params.set('departmentId', departmentId);
    if (role) params.set('role', role);
    return request<User[]>(`/api/users?${params.toString()}`);
  },

  async addUser(userData: Partial<User>): Promise<User> {
    return request<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  async toggleUserActive(userId: string): Promise<User> {
    return request<User>(`/api/users/${userId}/toggle-active`, {
      method: 'PUT'
    });
  },

  async getFiles(filters: {
    department?: string;
    status?: string;
    priority?: string;
    stage?: number;
    search?: string;
    assignedTo?: string;
    overdue?: boolean;
    risk?: string;
  } = {}): Promise<MunicipalFile[]> {
    const params = new URLSearchParams();
    if (filters.department) params.set('department', filters.department);
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.stage) params.set('stage', String(filters.stage));
    if (filters.search) params.set('search', filters.search);
    if (filters.assignedTo) params.set('assignedTo', filters.assignedTo);
    if (filters.overdue) params.set('overdue', 'true');
    if (filters.risk) params.set('risk', filters.risk);

    return request<MunicipalFile[]>(`/api/files?${params.toString()}`);
  },

  async getFileById(id: string): Promise<{
    file: MunicipalFile;
    approvalHistory: ApprovalHistoryItem[];
    movementHistory: MovementHistoryItem[];
    comments: FileComment[];
  }> {
    return request(`/api/files/${id}`);
  },

  async checkDuplicate(title: string, departmentId: string, duplicateReference?: string): Promise<{
    isDuplicate: boolean;
    duplicateFile?: { id: string; title: string; status: string; departmentName: string; submissionDate: string };
  }> {
    return request('/api/files/check-duplicate', {
      method: 'POST',
      body: JSON.stringify({ title, departmentId, duplicateReference })
    });
  },

  async createFile(fileData: Partial<MunicipalFile>): Promise<MunicipalFile> {
    return request<MunicipalFile>('/api/files', {
      method: 'POST',
      body: JSON.stringify(fileData)
    });
  },

  async updateFileWorkflow(
    fileId: string,
    action: 'approve' | 'reject' | 'return' | 'forward',
    remarks: string,
    forwardToOfficerId?: string
  ): Promise<{ file: MunicipalFile; message: string }> {
    return request(`/api/files/${fileId}/action`, {
      method: 'POST',
      body: JSON.stringify({ action, remarks, forwardToOfficerId })
    });
  },

  async escalateFile(
    fileId: string,
    reason: string,
    escalateTo: 'head' | 'commissioner' = 'head'
  ): Promise<{ success: boolean; file: MunicipalFile; message: string }> {
    return request(`/api/files/${fileId}/escalate`, {
      method: 'POST',
      body: JSON.stringify({ reason, escalateTo })
    });
  },

  async reassignOfficer(fileId: string, newOfficerId: string): Promise<{ success: boolean; file: MunicipalFile }> {
    return request(`/api/files/${fileId}/reassign`, {
      method: 'POST',
      body: JSON.stringify({ newOfficerId })
    });
  },

  async addComment(fileId: string, comment: string): Promise<FileComment> {
    return request<FileComment>(`/api/files/${fileId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ comment })
    });
  },

  async getFileQR(fileId: string): Promise<{ fileId: string; trackingUrl: string; qrDataUrl: string; generatedAt: string }> {
    return request(`/api/files/${fileId}/qr`);
  },

  async getPublicTracking(fileId: string): Promise<any> {
    return request(`/api/public/track/${fileId}`);
  },

  async getDashboardStats(): Promise<any> {
    return request('/api/dashboard/stats');
  },

  async getNotifications(): Promise<NotificationItem[]> {
    return request<NotificationItem[]>('/api/notifications');
  },

  async markNotificationRead(id: string): Promise<void> {
    await request(`/api/notifications/${id}/read`, { method: 'PUT' });
  },

  async markAllNotificationsRead(): Promise<void> {
    await request('/api/notifications/mark-all-read', { method: 'POST' });
  },

  async getWorkload(): Promise<any[]> {
    return request<any[]>('/api/workload');
  },

  async getAuditLogs(filters: { fileId?: string; action?: string; search?: string } = {}): Promise<AuditLogItem[]> {
    const params = new URLSearchParams();
    if (filters.fileId) params.set('fileId', filters.fileId);
    if (filters.action) params.set('action', filters.action);
    if (filters.search) params.set('search', filters.search);
    return request<AuditLogItem[]>(`/api/audit-logs?${params.toString()}`);
  },

  async getReportsSummary(): Promise<any> {
    return request('/api/reports/summary');
  },

  async resetDemo(): Promise<{ success: boolean; message: string }> {
    return request('/api/demo/reset', { method: 'POST' });
  }
};

// ============================================================================
// 6. ALL SUB-COMPONENTS IMPORTED OR INTEGRATED
// ============================================================================
import { Header } from './components/Header.js';
import { Sidebar } from './components/Sidebar.js';
import { LandingPage } from './components/LandingPage.js';
import { Dashboard } from './components/Dashboard.js';
import { DepartmentSelection } from './components/DepartmentSelection.js';
import { FileManager } from './components/FileManager.js';
import { PredictiveDelayCenter } from './components/PredictiveDelayCenter.js';
import { SLAMonitoring } from './components/SLAMonitoring.js';
import { WorkloadManagement } from './components/WorkloadManagement.js';
import { ReportsAnalytics } from './components/ReportsAnalytics.js';
import { AuditLogsView } from './components/AuditLogsView.js';
import { CalendarView } from './components/CalendarView.js';
import { UserDeptManagement } from './components/UserDeptManagement.js';
import { NewFileModal } from './components/NewFileModal.js';
import { FileDetailModal } from './components/FileDetailModal.js';
import { QRScannerModal } from './components/QRScannerModal.js';

// ============================================================================
// 7. MAIN ROOT APPLICATION CONTENT
// ============================================================================
function MainAppContent() {
  const { user, loading, t } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

const handleSidebarToggle = () => {
  if (window.matchMedia('(max-width: 767px)').matches) {
    setMobileSidebarOpen((open) => !open);
  } else {
    setSidebarCollapsed((collapsed) => !collapsed);
  }
};
  // Modal States
  const [isNewFileModalOpen, setIsNewFileModalOpen] = useState(false);
  const [isQRScannerModalOpen, setIsQRScannerModalOpen] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);
  const triggerRefresh = () => setRefreshKey((k) => k + 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B2545] flex items-center justify-center text-white text-sm">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span>Initializing Ahmedabad Municipal Corporation (AMC) SmartTrack...</span>
        </div>
      </div>
    );
  }

  if (currentPage === 'landing') {
    return (
      <>
        <LandingPage
          onEnterApp={() => setCurrentPage('dashboard')}
          onOpenQRScanner={() => setIsQRScannerModalOpen(true)}
        />

        {isQRScannerModalOpen && (
          <QRScannerModal
            isOpen={isQRScannerModalOpen}
            onClose={() => setIsQRScannerModalOpen(false)}
            onSelectFile={(id) => {
              setIsQRScannerModalOpen(false);
              setSelectedFileId(id);
              setCurrentPage('files');
            }}
          />
        )}

        {selectedFileId && (
          <FileDetailModal
            fileId={selectedFileId}
            isOpen={Boolean(selectedFileId)}
            onClose={() => setSelectedFileId(null)}
            onRefresh={triggerRefresh}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      {/* Top Header */}
      <Header
        onToggleSidebar={handleSidebarToggle}
        onOpenNotifications={() => setCurrentPage('sla')}
        onSelectFile={(id) => setSelectedFileId(id)}
        onNavigate={(page) => setCurrentPage(page)}
      />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            setCurrentPage(page);
            setMobileSidebarOpen(false);
          }}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenNewFile={() => setIsNewFileModalOpen(true)}
          onOpenQRScanner={() => setIsQRScannerModalOpen(true)}
          mobileOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {currentPage === 'dashboard' && (
              <Dashboard
                key={refreshKey}
                onOpenNewFile={() => setIsNewFileModalOpen(true)}
                onOpenQRScanner={() => setIsQRScannerModalOpen(true)}
                onSelectFile={(id) => setSelectedFileId(id)}
                onNavigate={(page) => setCurrentPage(page)}
              />
            )}

            {currentPage === 'departments' && (
              <DepartmentSelection
                onSelectDepartment={(_deptId) => {
                  setCurrentPage('files');
                }}
              />
            )}

            {currentPage === 'files' && (
              <FileManager
                key={refreshKey}
                onOpenNewFile={() => setIsNewFileModalOpen(true)}
                onSelectFile={(id) => setSelectedFileId(id)}
                onOpenQRScanner={() => setIsQRScannerModalOpen(true)}
              />
            )}

            {currentPage === 'predictive' && (
              <PredictiveDelayCenter
                key={refreshKey}
                onSelectFile={(id) => setSelectedFileId(id)}
                onOpenNewFile={() => setIsNewFileModalOpen(true)}
              />
            )}

            {currentPage === 'sla' && (
              <SLAMonitoring
                key={refreshKey}
                onSelectFile={(id) => setSelectedFileId(id)}
              />
            )}

            {currentPage === 'workload' && (
              <WorkloadManagement
                key={refreshKey}
                onNavigateFiles={() => setCurrentPage('files')}
              />
            )}

            {currentPage === 'reports' && (
              <ReportsAnalytics key={refreshKey} />
            )}

            {currentPage === 'audit' && (
              <AuditLogsView
                key={refreshKey}
                onSelectFile={(id) => setSelectedFileId(id)}
              />
            )}

            {currentPage === 'calendar' && (
              <CalendarView
                key={refreshKey}
                onSelectFile={(id) => setSelectedFileId(id)}
              />
            )}

            {currentPage === 'admin' && (
              <UserDeptManagement key={refreshKey} />
            )}
          </div>
        </main>
      </div>

      {/* Global Modals */}
      {isNewFileModalOpen && (
        <NewFileModal
          isOpen={isNewFileModalOpen}
          onClose={() => setIsNewFileModalOpen(false)}
          onFileCreated={(fileId) => {
            triggerRefresh();
            setSelectedFileId(fileId);
          }}
        />
      )}

      {isQRScannerModalOpen && (
        <QRScannerModal
          isOpen={isQRScannerModalOpen}
          onClose={() => setIsQRScannerModalOpen(false)}
          onSelectFile={(fileId) => {
            setIsQRScannerModalOpen(false);
            setSelectedFileId(fileId);
          }}
        />
      )}

      {selectedFileId && (
        <FileDetailModal
          fileId={selectedFileId}
          isOpen={Boolean(selectedFileId)}
          onClose={() => setSelectedFileId(null)}
          onRefresh={triggerRefresh}
        />
      )}
    </div>
  );
}

// ============================================================================
// 9. DEFAULT EXPORT
// ============================================================================
export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
