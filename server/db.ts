import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ApprovalHistoryItem,
  AuditLogItem,
  Department,
  EscalationRecord,
  FileComment,
  FORWARD_REASONS,
  ForwardReason,
  MunicipalFile,
  MovementHistoryItem,
  NotificationItem,
  User,
  Ward
} from './types.js';
import { calculateDelayAnalysis } from './predictiveEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.resolve(DATA_DIR, 'smarttrack_db.json');

export interface DatabaseSchema {
  departments: Department[];
  wards: Ward[];
  users: User[];
  files: MunicipalFile[];
  approvalHistory: ApprovalHistoryItem[];
  movementHistory: MovementHistoryItem[];
  comments: FileComment[];
  notifications: NotificationItem[];
  escalations: EscalationRecord[];
  auditLogs: AuditLogItem[];
  nextFileSeq: number;
}

// Initial seed data
const SEED_WARDS: Ward[] = [
  { id: 'w1', code: 'W-01', name: 'Navrangpura', zone: 'West Zone' },
  { id: 'w2', code: 'W-02', name: 'Bodakdev', zone: 'New West Zone' },
  { id: 'w3', code: 'W-03', name: 'Maninagar', zone: 'South Zone' },
  { id: 'w4', code: 'W-04', name: 'Danilimda', zone: 'South Zone' },
  { id: 'w5', code: 'W-05', name: 'Sabarmati', zone: 'West Zone' },
  { id: 'w6', code: 'W-06', name: 'Paldi', zone: 'West Zone' },
  { id: 'w7', code: 'W-07', name: 'Ellisbridge', zone: 'Central Zone' },
  { id: 'w8', code: 'W-08', name: 'Chandkheda', zone: 'West Zone' },
  { id: 'w9', code: 'W-09', name: 'Satellite / Jodhpur', zone: 'New West Zone' },
  { id: 'w10', code: 'W-10', name: 'Shahibaug', zone: 'Central Zone' },
  { id: 'w11', code: 'W-11', name: 'Gota', zone: 'New West Zone' },
  { id: 'w12', code: 'W-12', name: 'Bopal', zone: 'New West Zone' },
  { id: 'w13', code: 'W-13', name: 'Khadia', zone: 'Central Zone' },
  { id: 'w14', code: 'W-14', name: 'Nikol', zone: 'East Zone' },
  { id: 'w15', code: 'W-15', name: 'Vatva', zone: 'South Zone' },
];

const SEED_USERS: User[] = [
  {
    id: 'u-admin',
    name: 'Vikram Mehta, IAS',
    email: 'admin@amc.gov.in',
    role: 'admin',
    departmentId: 'all',
    departmentName: 'All Departments (Municipal Headquarters)',
    designation: 'Municipal Commissioner / System Admin',
    phone: '+91 79 2539 1811',
    active: true,
  },
  {
    id: 'u-head-roads',
    name: 'Er. Rajesh Patel',
    email: 'head.roads@amc.gov.in',
    role: 'department_head',
    departmentId: 'dept-roads',
    departmentName: 'Road & Infrastructure',
    designation: 'Chief City Engineer (Roads)',
    phone: '+91 79 2539 1824',
    active: true,
  },
  {
    id: 'u-head-water',
    name: 'Smt. Neha Desai',
    email: 'head.water@amc.gov.in',
    role: 'department_head',
    departmentId: 'dept-water',
    departmentName: 'Water Supply',
    designation: 'Superintending Engineer (Water Works)',
    phone: '+91 79 2539 1832',
    active: true,
  },
  {
    id: 'u-head-planning',
    name: 'Shri Amit Joshi',
    email: 'head.planning@amc.gov.in',
    role: 'department_head',
    departmentId: 'dept-planning',
    departmentName: 'Town Planning',
    designation: 'Chief Town Planner',
    phone: '+91 79 2539 1845',
    active: true,
  },
  {
    id: 'u-head-health',
    name: 'Dr. Ketan Shah',
    email: 'head.health@amc.gov.in',
    role: 'department_head',
    departmentId: 'dept-health',
    departmentName: 'Health',
    designation: 'Medical Officer of Health',
    phone: '+91 79 2539 1856',
    active: true,
  },
  {
    id: 'u-officer-priya',
    name: 'Er. Priya Sharma',
    email: 'officer.patel@amc.gov.in',
    role: 'officer',
    departmentId: 'dept-roads',
    departmentName: 'Road & Infrastructure',
    designation: 'Executive Engineer (West Zone)',
    phone: '+91 98250 11223',
    active: true,
  },
  {
    id: 'u-officer-harish',
    name: 'Er. Harish Solanki',
    email: 'officer.solanki@amc.gov.in',
    role: 'officer',
    departmentId: 'dept-roads',
    departmentName: 'Road & Infrastructure',
    designation: 'Deputy Executive Engineer (South Zone)',
    phone: '+91 98251 33445',
    active: true,
  },
  {
    id: 'u-officer-ankit',
    name: 'Ar. Ankit Parmar',
    email: 'officer.parmar@amc.gov.in',
    role: 'officer',
    departmentId: 'dept-planning',
    departmentName: 'Town Planning',
    designation: 'Assistant Town Planner (TP Scheme Scrutiny)',
    phone: '+91 98252 55667',
    active: true,
  },
  {
    id: 'u-officer-bhavna',
    name: 'Dr. Bhavna Trivedi',
    email: 'officer.trivedi@amc.gov.in',
    role: 'officer',
    departmentId: 'dept-health',
    departmentName: 'Health',
    designation: 'Senior Health & Sanitary Inspector',
    phone: '+91 98253 77889',
    active: true,
  },
  {
    id: 'u-officer-dhaval',
    name: 'Er. Dhaval Dave',
    email: 'officer.dave@amc.gov.in',
    role: 'officer',
    departmentId: 'dept-water',
    departmentName: 'Water Supply',
    designation: 'Assistant Engineer (Distribution Network)',
    phone: '+91 98254 99001',
    active: true,
  },
  {
    id: 'u-officer-sneha',
    name: 'Ar. Sneha Bhatt',
    email: 'officer.bhatt@amc.gov.in',
    role: 'officer',
    departmentId: 'dept-building',
    departmentName: 'Building Permission',
    designation: 'Building Inspector & Plan Scrutinizer',
    phone: '+91 98255 12345',
    active: true,
  },
];

const SEED_DEPARTMENTS: Department[] = [
  {
    id: 'dept-roads',
    code: 'RD',
    name: 'Road & Infrastructure',
    nameGu: 'માર્ગ અને ઇન્ફ્રાસ્ટ્રક્ચર',
    nameHi: 'सड़क एवं बुनियादी ढांचा',
    icon: 'Hammer',
    headId: 'u-head-roads',
    headName: 'Er. Rajesh Patel',
    description: 'Arterial roads, flyovers, resurfacing, BRTS corridors, footpaths, and street furniture.',
    wardCoverage: ['Navrangpura', 'Bodakdev', 'Satellite / Jodhpur', 'Sabarmati', 'Maninagar'],
    totalFiles: 8,
    pendingFiles: 5,
    highRiskFiles: 2,
    avgTurnaroundDays: 8.2,
  },
  {
    id: 'dept-water',
    code: 'WS',
    name: 'Water Supply',
    nameGu: 'પાણી પુરવઠો',
    nameHi: 'जल आपूर्ति',
    icon: 'Droplets',
    headId: 'u-head-water',
    headName: 'Smt. Neha Desai',
    description: 'Potable water pipelines, Kotarpur/Raska treatment plants, borewells, and smart metering.',
    wardCoverage: ['Navrangpura', 'Ellisbridge', 'Danilimda', 'Chandkheda'],
    totalFiles: 5,
    pendingFiles: 3,
    highRiskFiles: 1,
    avgTurnaroundDays: 6.4,
  },
  {
    id: 'dept-drainage',
    code: 'DR',
    name: 'Drainage & Sewerage',
    nameGu: 'ગટર વ્યવસ્થા',
    nameHi: 'जल निकासी एवं सीवरेज',
    icon: 'Waves',
    headId: 'u-head-roads',
    headName: 'Er. Rajesh Patel (In-charge)',
    description: 'Stormwater channels, underground sewerage networks, pumping stations, and STPs.',
    wardCoverage: ['Danilimda', 'Maninagar', 'Vatva', 'Shahibaug'],
    totalFiles: 4,
    pendingFiles: 2,
    highRiskFiles: 0,
    avgTurnaroundDays: 7.1,
  },
  {
    id: 'dept-health',
    code: 'HL',
    name: 'Health & Sanitation',
    nameGu: 'આરોગ્ય અને સ્વચ્છતા',
    nameHi: 'स्वास्थ्य एवं स्वच्छता',
    icon: 'HeartPulse',
    headId: 'u-head-health',
    headName: 'Dr. Ketan Shah',
    description: 'Urban health centers, vector control, food safety inspections, birth/death registration.',
    wardCoverage: ['Shahibaug', 'Khadia', 'Danilimda', 'Nikol'],
    totalFiles: 6,
    pendingFiles: 3,
    highRiskFiles: 1,
    avgTurnaroundDays: 4.8,
  },
  {
    id: 'dept-waste',
    code: 'SW',
    name: 'Solid Waste Management',
    nameGu: 'ઘન કચરો વ્યવસ્થાપન',
    nameHi: 'ठोस अपशिष्ट प्रबंधन',
    icon: 'Trash2',
    headId: 'u-head-health',
    headName: 'Dr. Ketan Shah (In-charge)',
    description: 'Door-to-door collection, Pirana waste plant, micro-transfer stations, e-waste pickup.',
    wardCoverage: ['All Wards', 'Pirana', 'Gyaspur'],
    totalFiles: 4,
    pendingFiles: 2,
    highRiskFiles: 1,
    avgTurnaroundDays: 5.5,
  },
  {
    id: 'dept-planning',
    code: 'TP',
    name: 'Town Planning',
    nameGu: 'નગર આયોજન',
    nameHi: 'नगर नियोजन',
    icon: 'Compass',
    headId: 'u-head-planning',
    headName: 'Shri Amit Joshi',
    description: 'Draft TP schemes, land reconstitution, public reservation reservations, master plan review.',
    wardCoverage: ['Bodakdev', 'Bopal', 'Gota', 'Nikol', 'Vatva'],
    totalFiles: 7,
    pendingFiles: 4,
    highRiskFiles: 2,
    avgTurnaroundDays: 14.5,
  },
  {
    id: 'dept-building',
    code: 'BP',
    name: 'Building Permission',
    nameGu: 'બાંધકામ મંજૂરી',
    nameHi: 'भवन निर्माण अनुमति',
    icon: 'Building2',
    headId: 'u-head-planning',
    headName: 'Shri Amit Joshi (In-charge)',
    description: 'Development permission (ODPS), BU permission, structural stability, fire safety compliance.',
    wardCoverage: ['Bodakdev', 'Satellite / Jodhpur', 'Navrangpura', 'Gota'],
    totalFiles: 6,
    pendingFiles: 4,
    highRiskFiles: 2,
    avgTurnaroundDays: 11.2,
  },
  {
    id: 'dept-electrical',
    code: 'EL',
    name: 'Electrical & Street Lighting',
    nameGu: 'વીજળી અને સ્ટ્રીટ લાઇટ્સ',
    nameHi: 'विद्युत एवं स्ट्रीट लाइटिंग',
    icon: 'Zap',
    headId: 'u-head-roads',
    headName: 'Er. Rajesh Patel (In-charge)',
    description: 'Smart LED streetlights, municipal substation maintenance, solar rooftop arrays.',
    wardCoverage: ['Navrangpura', 'Bodakdev', 'Maninagar', 'Sabarmati'],
    totalFiles: 3,
    pendingFiles: 1,
    highRiskFiles: 0,
    avgTurnaroundDays: 4.2,
  },
  {
    id: 'dept-garden',
    code: 'GP',
    name: 'Garden & Parks',
    nameGu: 'બગીચા અને ઉદ્યાન',
    nameHi: 'उद्यान एवं पार्क',
    icon: 'Trees',
    headId: 'u-head-health',
    headName: 'Dr. Ketan Shah (In-charge)',
    description: 'Sabarmati Riverfront green zones, Kankaria Lakefront landscaping, urban forestry, arboriculture.',
    wardCoverage: ['Sabarmati', 'Maninagar', 'Paldi', 'Ellisbridge'],
    totalFiles: 3,
    pendingFiles: 1,
    highRiskFiles: 0,
    avgTurnaroundDays: 5.0,
  },
  {
    id: 'dept-tax',
    code: 'TR',
    name: 'Tax & Revenue',
    nameGu: 'ટેક્સ અને મહેસૂલ',
    nameHi: 'कर एवं राजस्व',
    icon: 'Receipt',
    headId: 'u-admin',
    headName: 'Vikram Mehta, IAS (In-charge)',
    description: 'Property tax assessment, commercial assessments, professional tax, digital receipt reconciliations.',
    wardCoverage: ['All Wards', 'Central Zone', 'West Zone'],
    totalFiles: 5,
    pendingFiles: 2,
    highRiskFiles: 0,
    avgTurnaroundDays: 3.8,
  },
];

const SEED_FILES: MunicipalFile[] = [
  {
    id: 'AMC-RD-2026-0042',
    title: 'BRTS Corridor Asphalt Resurfacing & Kerb Re-alignment (Satellite to Shivranjani)',
    description: 'Tender proposal for heavy vehicular asphalt overlay, high-grade thermo-plastic striping, and retro-reflective pavement markers along 4.2 km corridor.',
    departmentId: 'dept-roads',
    departmentName: 'Road & Infrastructure',
    wardId: 'w9',
    wardName: 'Satellite / Jodhpur',
    createdById: 'u-officer-priya',
    createdByName: 'Er. Priya Sharma',
    assignedOfficerId: 'u-officer-priya',
    assignedOfficerName: 'Er. Priya Sharma',
    priority: 'urgent',
    status: 'under_review',
    currentStage: 2,
    stageName: 'Officer Technical & Scrutiny Review',
    submissionDate: '2026-10-24T09:30:00Z',
    deadlineDate: '2026-10-31T18:00:00Z',
    documentName: 'BRTS_Satellite_BOQ_Drawings.pdf',
    documentSize: '4.8 MB',
    duplicateReference: 'AMC/ENG/2026/SAT-042',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 82,
      riskCategory: 'high',
      expectedCompletionDate: '2026-11-04',
      estimatedDelayDays: 4,
      reasons: [
        'Critical deadline: only 28 hours remaining to SLA target',
        'Technical scrutiny stage has taken 6.0 days (exceeds 48h SLA)',
        'Assigned officer has heavy load (5 active files)'
      ],
      departmentWorkloadIndex: 1.18,
      officerWorkloadIndex: 1.24,
      historicalAvgDays: 8.2,
      recommendedAction: 'Urgent Escalation: Escalate immediately to Department Head / Additional Municipal Commissioner.'
    },
    tags: ['BRTS', 'Tender', 'Roads', 'Smart City']
  },
  {
    id: 'AMC-WS-2026-0089',
    title: 'Kotarpur Water Works 1200mm M.S. Feeder Main Augmentation & Valve Overhaul',
    description: 'Emergency sanction for replacement of corroded butterfly valves and bypass pipeline inter-connections supplying northern residential clusters.',
    departmentId: 'dept-water',
    departmentName: 'Water Supply',
    wardId: 'w1',
    wardName: 'Navrangpura',
    createdById: 'u-officer-dhaval',
    createdByName: 'Er. Dhaval Dave',
    assignedOfficerId: 'u-officer-dhaval',
    assignedOfficerName: 'Er. Dhaval Dave',
    priority: 'high',
    status: 'pending_head_approval',
    currentStage: 3,
    stageName: 'Department Head Sanction',
    submissionDate: '2026-10-22T11:00:00Z',
    deadlineDate: '2026-11-02T18:00:00Z',
    documentName: 'Kotarpur_Valve_Overhaul_Estimate.pdf',
    documentSize: '3.1 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 68,
      riskCategory: 'medium',
      expectedCompletionDate: '2026-11-04',
      estimatedDelayDays: 2,
      reasons: [
        'Awaiting Department Head sanction for 4.5 days',
        'Moderate department queue (3 pending files)'
      ],
      departmentWorkloadIndex: 1.05,
      officerWorkloadIndex: 1.08,
      historicalAvgDays: 6.4,
      recommendedAction: 'Cautionary Notice: Issue SLA alert ping to assigned scrutiny desk to prioritize this docket today.'
    },
    tags: ['Water', 'Kotarpur', 'Infrastructure', 'Pipeline']
  },
  {
    id: 'AMC-TP-2026-0015',
    title: 'Draft Town Planning Scheme No. 49 (Bodakdev North) Land Reconstitution Finalization',
    description: 'Final allocation of reconstituted final plots (F.P.), 12-meter road widening alignments, and reservation of plots for social amenities and public parking.',
    departmentId: 'dept-planning',
    departmentName: 'Town Planning',
    wardId: 'w2',
    wardName: 'Bodakdev',
    createdById: 'u-officer-ankit',
    createdByName: 'Ar. Ankit Parmar',
    assignedOfficerId: 'u-officer-ankit',
    assignedOfficerName: 'Ar. Ankit Parmar',
    priority: 'medium',
    status: 'pending_head_approval',
    currentStage: 3,
    stageName: 'Department Head Sanction',
    submissionDate: '2026-10-15T10:15:00Z',
    deadlineDate: '2026-10-29T18:00:00Z',
    completedDate: undefined,
    documentName: 'TP49_Bodakdev_Form_F_Allotment.pdf',
    documentSize: '12.4 MB',
    duplicateReference: 'AMC/TP/SCHEME/49-BD',
    escalationStatus: 'escalated_head',
    escalationReason: 'SLA Overdue: TP hearing completed but statutory clearance delayed past 14-day threshold.',
    delayAnalysis: {
      riskScore: 94,
      riskCategory: 'high',
      expectedCompletionDate: '2026-11-06',
      estimatedDelayDays: 8,
      reasons: [
        'SLA Breached: Overdue by 1 days',
        'Awaiting Department Head sanction for 8.0 days',
        'High department backlog (4 active files in queue)'
      ],
      departmentWorkloadIndex: 1.15,
      officerWorkloadIndex: 1.16,
      historicalAvgDays: 14.5,
      recommendedAction: 'Action Required: Reassign file to an available secondary officer or invoke fast-track desk.'
    },
    tags: ['TownPlanning', 'TP Scheme', 'Land', 'Bodakdev']
  },
  {
    id: 'AMC-HL-2026-0077',
    title: 'Shahibaug Ward Monsoon Vector Surveillance & Fogging Fleet Deployment',
    description: 'Allocation of 12 thermal fogging units, temephos larvicide barrels, and ward-wide residential breeding site inspection logs.',
    departmentId: 'dept-health',
    departmentName: 'Health',
    wardId: 'w10',
    wardName: 'Shahibaug',
    createdById: 'u-officer-bhavna',
    createdByName: 'Dr. Bhavna Trivedi',
    assignedOfficerId: 'u-officer-bhavna',
    assignedOfficerName: 'Dr. Bhavna Trivedi',
    priority: 'urgent',
    status: 'pending_admin_approval',
    currentStage: 4,
    stageName: 'Final Administrative Approval',
    submissionDate: '2026-10-27T08:00:00Z',
    deadlineDate: '2026-10-31T17:00:00Z',
    documentName: 'Vector_Control_Log_Shahibaug.pdf',
    documentSize: '1.9 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 28,
      riskCategory: 'low',
      expectedCompletionDate: '2026-10-31',
      estimatedDelayDays: 0,
      reasons: [
        'Processing timeline is healthy and within municipal turnaround benchmark'
      ],
      departmentWorkloadIndex: 0.98,
      officerWorkloadIndex: 1.0,
      historicalAvgDays: 4.8,
      recommendedAction: 'Routine tracking: continue normal workflow progression.'
    },
    tags: ['Health', 'VectorControl', 'Monsoon', 'Sanitation']
  },
  {
    id: 'AMC-BP-2026-0112',
    title: 'Commercial Mixed-Use High-Rise Development Permission (Survey 142/2, Bodakdev)',
    description: 'Scrutiny of architectural drawings, GDCR 2024 compliance, FSI 3.6 calculation, and fire NOC for 22-storey commercial tower.',
    departmentId: 'dept-building',
    departmentName: 'Building Permission',
    wardId: 'w2',
    wardName: 'Bodakdev',
    createdById: 'u-officer-sneha',
    createdByName: 'Ar. Sneha Bhatt',
    assignedOfficerId: 'u-officer-sneha',
    assignedOfficerName: 'Ar. Sneha Bhatt',
    priority: 'high',
    status: 'under_review',
    currentStage: 2,
    stageName: 'Officer Technical & Scrutiny Review',
    submissionDate: '2026-10-20T14:30:00Z',
    deadlineDate: '2026-11-05T18:00:00Z',
    documentName: 'Architectural_Plan_GDCR_Submission.pdf',
    documentSize: '18.2 MB',
    duplicateReference: 'ODPS/2026/AMC/BP-112',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 74,
      riskCategory: 'high',
      expectedCompletionDate: '2026-11-09',
      estimatedDelayDays: 4,
      reasons: [
        'Technical scrutiny stage has taken 10.0 days (exceeds 48h SLA)',
        'Complex GDCR cross-verification in progress'
      ],
      departmentWorkloadIndex: 1.12,
      officerWorkloadIndex: 1.15,
      historicalAvgDays: 11.2,
      recommendedAction: 'Urgent Escalation: Escalate immediately to Department Head / Additional Municipal Commissioner.'
    },
    tags: ['BuildingPermission', 'Commercial', 'GDCR', 'HighRise']
  },
  {
    id: 'AMC-DR-2026-0031',
    title: 'Danilimda STP Inflow Sump Desilting & Sewer Line CCTV Robotic Inspection',
    description: 'Contractor clearance for ultrasonic pipeline desilting and video inspection along Narol-Danilimda 900mm trunk sewer main.',
    departmentId: 'dept-drainage',
    departmentName: 'Drainage & Sewerage',
    wardId: 'w4',
    wardName: 'Danilimda',
    createdById: 'u-officer-harish',
    createdByName: 'Er. Harish Solanki',
    assignedOfficerId: 'u-officer-harish',
    assignedOfficerName: 'Er. Harish Solanki',
    priority: 'medium',
    status: 'approved',
    currentStage: 5,
    stageName: 'Approved / Work Order Dispatched',
    submissionDate: '2026-10-10T11:00:00Z',
    deadlineDate: '2026-10-25T18:00:00Z',
    completedDate: '2026-10-23T16:45:00Z',
    documentName: 'Danilimda_Sewer_CCTV_Report.pdf',
    documentSize: '6.4 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 12,
      riskCategory: 'low',
      expectedCompletionDate: '2026-10-23',
      estimatedDelayDays: 0,
      reasons: ['File successfully completed ahead of schedule'],
      departmentWorkloadIndex: 0.95,
      officerWorkloadIndex: 0.90,
      historicalAvgDays: 7.1,
      recommendedAction: 'Completed: File archived in permanent municipal ledger.'
    },
    tags: ['Drainage', 'STP', 'Desilting', 'Danilimda']
  },
  {
    id: 'AMC-SW-2026-0054',
    title: 'Pirana Dumpsite Bio-Mining Phase IV Machinery Maintenance Tender',
    description: 'Procurement of replacement trommel screens, conveyor belts, and dust suppression mist canons for legacy waste processing.',
    departmentId: 'dept-waste',
    departmentName: 'Solid Waste Management',
    wardId: 'w4',
    wardName: 'Danilimda',
    createdById: 'u-officer-priya',
    createdByName: 'Er. Priya Sharma',
    assignedOfficerId: 'u-officer-priya',
    assignedOfficerName: 'Er. Priya Sharma',
    priority: 'high',
    status: 'pending_head_approval',
    currentStage: 3,
    stageName: 'Department Head Sanction',
    submissionDate: '2026-10-25T09:15:00Z',
    deadlineDate: '2026-11-03T18:00:00Z',
    documentName: 'Pirana_Biomining_Trommel_Specs.pdf',
    documentSize: '2.5 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 52,
      riskCategory: 'medium',
      expectedCompletionDate: '2026-11-04',
      estimatedDelayDays: 1,
      reasons: ['Assigned officer has heavy load (5 active files)'],
      departmentWorkloadIndex: 1.05,
      officerWorkloadIndex: 1.24,
      historicalAvgDays: 5.5,
      recommendedAction: 'Cautionary Notice: Issue SLA alert ping to assigned scrutiny desk to prioritize this docket today.'
    },
    tags: ['SolidWaste', 'Pirana', 'Biomining', 'SwachhBharat']
  },
  {
    id: 'AMC-EL-2026-0019',
    title: 'Smart LED Streetlighting Centralized Control & Monitoring System (CCMS) Integration',
    description: 'Installation of 850 feeder-panel IoT controllers across Navrangpura and Paldi wards for automatic dusk-to-dawn dimming.',
    departmentId: 'dept-electrical',
    departmentName: 'Electrical & Street Lighting',
    wardId: 'w1',
    wardName: 'Navrangpura',
    createdById: 'u-officer-harish',
    createdByName: 'Er. Harish Solanki',
    assignedOfficerId: 'u-officer-harish',
    assignedOfficerName: 'Er. Harish Solanki',
    priority: 'low',
    status: 'approved',
    currentStage: 5,
    stageName: 'Approved / Work Order Dispatched',
    submissionDate: '2026-10-12T10:00:00Z',
    deadlineDate: '2026-10-28T18:00:00Z',
    completedDate: '2026-10-26T15:20:00Z',
    documentName: 'CCMS_Feeder_Panel_Sanction.pdf',
    documentSize: '3.4 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 10,
      riskCategory: 'low',
      expectedCompletionDate: '2026-10-26',
      estimatedDelayDays: 0,
      reasons: ['Processing timeline is healthy and within municipal turnaround benchmark'],
      departmentWorkloadIndex: 0.85,
      officerWorkloadIndex: 0.90,
      historicalAvgDays: 4.2,
      recommendedAction: 'Completed: File archived in permanent municipal ledger.'
    },
    tags: ['Electrical', 'SmartLighting', 'IoT', 'EnergyEfficiency']
  },
  {
    id: 'AMC-TR-2026-0027',
    title: 'Commercial Property Tax Special Assessment & GIS Tagging Re-verification',
    description: 'Scrutiny of undeclared commercial carpet area in C.G. Road shopping plazas identified via AMC drone ortho-photo mapping.',
    departmentId: 'dept-tax',
    departmentName: 'Tax & Revenue',
    wardId: 'w1',
    wardName: 'Navrangpura',
    createdById: 'u-officer-priya',
    createdByName: 'Er. Priya Sharma',
    assignedOfficerId: 'u-officer-priya',
    assignedOfficerName: 'Er. Priya Sharma',
    priority: 'medium',
    status: 'under_review',
    currentStage: 2,
    stageName: 'Officer Technical & Scrutiny Review',
    submissionDate: '2026-10-26T11:45:00Z',
    deadlineDate: '2026-11-06T18:00:00Z',
    documentName: 'Drone_Survey_CG_Road_Assessment.pdf',
    documentSize: '5.2 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 35,
      riskCategory: 'low',
      expectedCompletionDate: '2026-11-03',
      estimatedDelayDays: 0,
      reasons: ['Processing timeline is healthy and within municipal turnaround benchmark'],
      departmentWorkloadIndex: 0.95,
      officerWorkloadIndex: 1.20,
      historicalAvgDays: 3.8,
      recommendedAction: 'Routine tracking: continue normal workflow progression.'
    },
    tags: ['PropertyTax', 'Revenue', 'GIS', 'CGRoad']
  },
  {
    id: 'AMC-GP-2026-0008',
    title: 'Sabarmati Riverfront Biodiversity Park Drip Irrigation Network & Miyawaki Afforestation',
    description: 'Procurement sanction for automated micro-drip fertigation system covering 3.5 acres of native botanical species along West Bank.',
    departmentId: 'dept-garden',
    departmentName: 'Garden & Parks',
    wardId: 'w6',
    wardName: 'Paldi',
    createdById: 'u-officer-dhaval',
    createdByName: 'Er. Dhaval Dave',
    assignedOfficerId: 'u-officer-dhaval',
    assignedOfficerName: 'Er. Dhaval Dave',
    priority: 'low',
    status: 'under_review',
    currentStage: 2,
    stageName: 'Officer Technical & Scrutiny Review',
    submissionDate: '2026-10-25T14:00:00Z',
    deadlineDate: '2026-11-08T18:00:00Z',
    documentName: 'Riverfront_Miyawaki_Drip_Drawings.pdf',
    documentSize: '4.1 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 22,
      riskCategory: 'low',
      expectedCompletionDate: '2026-11-02',
      estimatedDelayDays: 0,
      reasons: ['Processing timeline is healthy and within municipal turnaround benchmark'],
      departmentWorkloadIndex: 0.90,
      officerWorkloadIndex: 1.05,
      historicalAvgDays: 5.0,
      recommendedAction: 'Routine tracking: continue normal workflow progression.'
    },
    tags: ['Parks', 'Riverfront', 'Miyawaki', 'Environment']
  },
  {
    id: 'AMC-RD-2026-0043',
    title: 'Maninagar Railway Overbridge (ROB) Expansion Joint Replacement & Load Testing',
    description: 'Structural repair schedule, dynamic load testing telemetry, and traffic diversion protocol during overnight curing window.',
    departmentId: 'dept-roads',
    departmentName: 'Road & Infrastructure',
    wardId: 'w3',
    wardName: 'Maninagar',
    createdById: 'u-officer-harish',
    createdByName: 'Er. Harish Solanki',
    assignedOfficerId: 'u-officer-harish',
    assignedOfficerName: 'Er. Harish Solanki',
    priority: 'urgent',
    status: 'submitted',
    currentStage: 1,
    stageName: 'File Registration & Inward Stamp',
    submissionDate: '2026-10-29T16:00:00Z',
    deadlineDate: '2026-11-03T18:00:00Z',
    documentName: 'Maninagar_ROB_Structural_Test.pdf',
    documentSize: '7.8 MB',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 48,
      riskCategory: 'medium',
      expectedCompletionDate: '2026-11-04',
      estimatedDelayDays: 1,
      reasons: ['Urgent priority file requires immediate clearance to prevent citizen disruption'],
      departmentWorkloadIndex: 1.18,
      officerWorkloadIndex: 0.95,
      historicalAvgDays: 8.2,
      recommendedAction: 'Cautionary Notice: Issue SLA alert ping to assigned scrutiny desk to prioritize this docket today.'
    },
    tags: ['ROB', 'Flyover', 'Safety', 'Maninagar']
  },
  {
    id: 'AMC-BP-2026-0113',
    title: 'Residential Tenement Regularization Application (Plot 88, Ellisbridge)',
    description: 'Impact fee calculation and margin shortfall compound fee verification under Gujarat Regularisation of Unauthorised Development Act.',
    departmentId: 'dept-building',
    departmentName: 'Building Permission',
    wardId: 'w7',
    wardName: 'Ellisbridge',
    createdById: 'u-officer-sneha',
    createdByName: 'Ar. Sneha Bhatt',
    assignedOfficerId: 'u-officer-sneha',
    assignedOfficerName: 'Ar. Sneha Bhatt',
    priority: 'medium',
    status: 'returned',
    currentStage: 2,
    stageName: 'Returned for Applicant Rectification',
    submissionDate: '2026-10-18T10:00:00Z',
    deadlineDate: '2026-11-01T18:00:00Z',
    documentName: 'Impact_Fee_Application_Doc.pdf',
    documentSize: '2.8 MB',
    duplicateReference: 'GRUDA/2026/EL-088',
    escalationStatus: 'normal',
    delayAnalysis: {
      riskScore: 78,
      riskCategory: 'high',
      expectedCompletionDate: '2026-11-08',
      estimatedDelayDays: 7,
      reasons: [
        'File returned to applicant for missing structural stability certificate',
        'Technical scrutiny stage has taken 12.0 days'
      ],
      departmentWorkloadIndex: 1.12,
      officerWorkloadIndex: 1.15,
      historicalAvgDays: 11.2,
      recommendedAction: 'Action Required: Reassign file to an available secondary officer or invoke fast-track desk.'
    },
    tags: ['Regularization', 'ImpactFee', 'Ellisbridge']
  }
];

const SEED_APPROVAL_HISTORY: ApprovalHistoryItem[] = [
  {
    id: 'appr-01',
    fileId: 'AMC-RD-2026-0042',
    stageNumber: 1,
    stageName: 'File Registration & Inward Stamp',
    action: 'submit',
    actorId: 'u-officer-priya',
    actorName: 'Er. Priya Sharma',
    actorRole: 'officer',
    remarks: 'File created and verified against AMC standard schedule of rates (SoR 2025-26). Inward stamp generated.',
    timestamp: '2026-10-24T09:30:00Z'
  },
  {
    id: 'appr-02',
    fileId: 'AMC-RD-2026-0042',
    stageNumber: 1,
    stageName: 'File Registration & Inward Stamp',
    action: 'forward',
    actorId: 'u-officer-priya',
    actorName: 'Er. Priya Sharma',
    actorRole: 'officer',
    remarks: 'Forwarded to Executive Engineer Technical Scrutiny desk.',
    timestamp: '2026-10-24T10:15:00Z'
  },
  {
    id: 'appr-03',
    fileId: 'AMC-WS-2026-0089',
    stageNumber: 1,
    stageName: 'File Registration & Inward Stamp',
    action: 'submit',
    actorId: 'u-officer-dhaval',
    actorName: 'Er. Dhaval Dave',
    actorRole: 'officer',
    remarks: 'Emergency water feeder repair proposal registered.',
    timestamp: '2026-10-22T11:00:00Z'
  },
  {
    id: 'appr-04',
    fileId: 'AMC-WS-2026-0089',
    stageNumber: 2,
    stageName: 'Officer Technical & Scrutiny Review',
    action: 'approve',
    actorId: 'u-officer-dhaval',
    actorName: 'Er. Dhaval Dave',
    actorRole: 'officer',
    remarks: 'Technical hydraulic test reports and pressure simulation models validated. Forwarded to Head of Department for financial sanction.',
    timestamp: '2026-10-25T14:30:00Z'
  },
  {
    id: 'appr-05',
    fileId: 'AMC-TP-2026-0015',
    stageNumber: 1,
    stageName: 'File Registration & Inward Stamp',
    action: 'submit',
    actorId: 'u-officer-ankit',
    actorName: 'Ar. Ankit Parmar',
    actorRole: 'officer',
    remarks: 'TP 49 draft scheme file registered with revenue survey records.',
    timestamp: '2026-10-15T10:15:00Z'
  },
  {
    id: 'appr-06',
    fileId: 'AMC-TP-2026-0015',
    stageNumber: 2,
    stageName: 'Officer Technical & Scrutiny Review',
    action: 'approve',
    actorId: 'u-officer-ankit',
    actorName: 'Ar. Ankit Parmar',
    actorRole: 'officer',
    remarks: 'Plot reconstitution maps and public objections review consolidated. Forwarded to Chief Town Planner.',
    timestamp: '2026-10-21T16:00:00Z'
  },
  {
    id: 'appr-07',
    fileId: 'AMC-DR-2026-0031',
    stageNumber: 4,
    stageName: 'Final Administrative Approval',
    action: 'approve',
    actorId: 'u-admin',
    actorName: 'Vikram Mehta, IAS',
    actorRole: 'admin',
    remarks: 'Approved. Dispatched work order to Municipal Drainage Division IV.',
    timestamp: '2026-10-23T16:45:00Z'
  }
];

const SEED_MOVEMENT_HISTORY: MovementHistoryItem[] = [
  {
    id: 'mov-01',
    fileId: 'AMC-RD-2026-0042',
    fromDeptId: 'dept-roads',
    fromDeptName: 'Road & Infrastructure (Central Inward)',
    toDeptId: 'dept-roads',
    toDeptName: 'Road & Infrastructure (West Zone Scrutiny Desk)',
    fromOfficerId: 'u-officer-priya',
    fromOfficerName: 'Er. Priya Sharma',
    toOfficerId: 'u-officer-priya',
    toOfficerName: 'Er. Priya Sharma',
    action: 'Inward registration & docket transfer',
    remarks: 'Assigned for engineering specification audit',
    timestamp: '2026-10-24T10:15:00Z'
  },
  {
    id: 'mov-02',
    fileId: 'AMC-WS-2026-0089',
    fromDeptId: 'dept-water',
    fromDeptName: 'Water Supply (Technical Cell)',
    toDeptId: 'dept-water',
    toDeptName: 'Water Supply (Superintending Engineer Chamber)',
    fromOfficerId: 'u-officer-dhaval',
    fromOfficerName: 'Er. Dhaval Dave',
    toOfficerId: 'u-head-water',
    toOfficerName: 'Smt. Neha Desai',
    action: 'Transferred for Head Approval',
    remarks: 'Forwarded for Stage 3 sanction',
    timestamp: '2026-10-25T14:30:00Z'
  },
  {
    id: 'mov-03',
    fileId: 'AMC-HL-2026-0077',
    fromDeptId: 'dept-health',
    fromDeptName: 'Health Department (MOH Office)',
    toDeptId: 'all',
    toDeptName: 'Municipal Commissioner Secretariat',
    fromOfficerId: 'u-head-health',
    fromOfficerName: 'Dr. Ketan Shah',
    toOfficerId: 'u-admin',
    toOfficerName: 'Vikram Mehta, IAS',
    action: 'Transferred for Commissioner Clearance',
    remarks: 'Monsoon high-priority clearance',
    timestamp: '2026-10-28T11:00:00Z'
  }
];

const SEED_COMMENTS: FileComment[] = [
  {
    id: 'c-01',
    fileId: 'AMC-RD-2026-0042',
    authorId: 'u-head-roads',
    authorName: 'Er. Rajesh Patel',
    authorRole: 'department_head',
    authorDesignation: 'Chief City Engineer (Roads)',
    comment: 'Priya, please verify whether the proposed bitumen grade VG-40 complies with the updated Indian Roads Congress (IRC) specifications for BRTS heavy axle loads.',
    timestamp: '2026-10-26T11:20:00Z'
  },
  {
    id: 'c-02',
    fileId: 'AMC-RD-2026-0042',
    authorId: 'u-officer-priya',
    authorName: 'Er. Priya Sharma',
    authorRole: 'officer',
    authorDesignation: 'Executive Engineer (West Zone)',
    comment: 'Yes sir, test certificates from LD College of Engineering material testing lab have been attached in Annexure 4.',
    timestamp: '2026-10-26T15:40:00Z'
  },
  {
    id: 'c-03',
    fileId: 'AMC-TP-2026-0015',
    authorId: 'u-admin',
    authorName: 'Vikram Mehta, IAS',
    authorRole: 'admin',
    authorDesignation: 'Municipal Commissioner',
    comment: 'Ensure no encroached water bodies or heritage zones are impacted before putting up for sanction.',
    timestamp: '2026-10-28T16:10:00Z'
  }
];

const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    userId: 'u-head-roads',
    roleTarget: 'department_head',
    departmentId: 'dept-roads',
    title: 'High Delay Risk Alert (82%)',
    message: 'File AMC-RD-2026-0042 (Satellite BRTS) has only 28 hours remaining and high congestion.',
    type: 'high_risk',
    fileId: 'AMC-RD-2026-0042',
    read: false,
    timestamp: '2026-10-30T08:15:00Z'
  },
  {
    id: 'notif-02',
    userId: 'u-admin',
    roleTarget: 'admin',
    title: 'SLA Escalation Received',
    message: 'File AMC-TP-2026-0015 (Bodakdev TP 49) has been escalated to Head level due to 1-day overdue threshold.',
    type: 'escalation',
    fileId: 'AMC-TP-2026-0015',
    read: false,
    timestamp: '2026-10-29T18:05:00Z'
  },
  {
    id: 'notif-03',
    userId: 'u-officer-priya',
    roleTarget: 'officer',
    departmentId: 'dept-roads',
    title: 'New Docket Inwarded',
    message: 'File AMC-RD-2026-0043 (Maninagar ROB) assigned to your scrutiny desk.',
    type: 'assignment',
    fileId: 'AMC-RD-2026-0043',
    read: true,
    timestamp: '2026-10-29T16:05:00Z'
  },
  {
    id: 'notif-04',
    userId: 'u-head-water',
    roleTarget: 'department_head',
    departmentId: 'dept-water',
    title: 'Pending Sanction Request',
    message: 'Er. Dhaval Dave forwarded Kotarpur Feeder Main (AMC-WS-2026-0089) for your sanction.',
    type: 'approval',
    fileId: 'AMC-WS-2026-0089',
    read: false,
    timestamp: '2026-10-25T14:31:00Z'
  }
];

const SEED_ESCALATIONS: EscalationRecord[] = [
  {
    id: 'esc-01',
    fileId: 'AMC-TP-2026-0015',
    fileTitle: 'Draft Town Planning Scheme No. 49 (Bodakdev North)',
    departmentId: 'dept-planning',
    escalatedById: 'u-officer-ankit',
    escalatedByName: 'Ar. Ankit Parmar',
    escalatedToLevel: 'head',
    reason: 'SLA Overdue: TP hearing completed but statutory clearance delayed past 14-day threshold.',
    previousPriority: 'medium',
    timestamp: '2026-10-29T18:05:00Z',
    resolved: false
  }
];

const SEED_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'aud-01',
    actorId: 'u-officer-priya',
    actorName: 'Er. Priya Sharma',
    actorRole: 'officer',
    action: 'FILE_REGISTERED',
    fileId: 'AMC-RD-2026-0042',
    previousStatus: 'NONE',
    newStatus: 'submitted',
    remarks: 'Registered BRTS Corridor Asphalt Resurfacing docket. Inward barcode and QR issued.',
    ipAddress: '10.24.1.88 (AMC West Zone Intranet)',
    timestamp: '2026-10-24T09:30:00Z'
  },
  {
    id: 'aud-02',
    actorId: 'u-officer-priya',
    actorName: 'Er. Priya Sharma',
    actorRole: 'officer',
    action: 'STAGE_ADVANCED',
    fileId: 'AMC-RD-2026-0042',
    previousStatus: 'submitted',
    newStatus: 'under_review',
    remarks: 'Transferred to Stage 2: Technical & Scrutiny Review.',
    ipAddress: '10.24.1.88 (AMC West Zone Intranet)',
    timestamp: '2026-10-24T10:15:00Z'
  },
  {
    id: 'aud-03',
    actorId: 'u-officer-ankit',
    actorName: 'Ar. Ankit Parmar',
    actorRole: 'officer',
    action: 'SLA_ESCALATED',
    fileId: 'AMC-TP-2026-0015',
    previousStatus: 'pending_head_approval',
    newStatus: 'pending_head_approval',
    remarks: 'Escalated to Chief Town Planner Shri Amit Joshi due to SLA breach risk.',
    ipAddress: '10.24.3.42 (AMC Town Planning Cell)',
    timestamp: '2026-10-29T18:05:00Z'
  },
  {
    id: 'aud-04',
    actorId: 'u-admin',
    actorName: 'Vikram Mehta, IAS',
    actorRole: 'admin',
    action: 'FILE_FINAL_APPROVED',
    fileId: 'AMC-DR-2026-0031',
    previousStatus: 'pending_admin_approval',
    newStatus: 'approved',
    remarks: 'Executive sanction granted for Danilimda STP trunk desilting. Work order dispatched.',
    ipAddress: '10.24.0.1 (Municipal Commissioner Secretariat)',
    timestamp: '2026-10-23T16:45:00Z'
  }
];

class DatabaseManager {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadDatabase();
    this.recalculateAllDepartmentStats();
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.departments && parsed.users && parsed.files) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Could not read existing database file, falling back to seed data:', err);
    }

    const initialData: DatabaseSchema = {
      departments: SEED_DEPARTMENTS,
      wards: SEED_WARDS,
      users: SEED_USERS,
      files: SEED_FILES,
      approvalHistory: SEED_APPROVAL_HISTORY,
      movementHistory: SEED_MOVEMENT_HISTORY,
      comments: SEED_COMMENTS,
      notifications: SEED_NOTIFICATIONS,
      escalations: SEED_ESCALATIONS,
      auditLogs: SEED_AUDIT_LOGS,
      nextFileSeq: 114
    };

    this.saveToDisk(initialData);
    return initialData;
  }

  private saveToDisk(dataToSave?: DatabaseSchema) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error persisting database to disk:', err);
    }
  }

  public recalculateAllDepartmentStats() {
    this.data.departments.forEach((dept) => {
      const deptFiles = this.data.files.filter((f) => f.departmentId === dept.id);
      const pendingFiles = deptFiles.filter((f) => !['approved', 'rejected'].includes(f.status));
      const highRisk = pendingFiles.filter((f) => f.delayAnalysis?.riskCategory === 'high');

      dept.totalFiles = deptFiles.length;
      dept.pendingFiles = pendingFiles.length;
      dept.highRiskFiles = highRisk.length;
    });
  }

  public recalculateFileRisk(file: MunicipalFile) {
    const deptPending = this.data.files.filter(
      (f) => f.departmentId === file.departmentId && !['approved', 'rejected'].includes(f.status)
    ).length;

    const officerPending = this.data.files.filter(
      (f) => f.assignedOfficerId === file.assignedOfficerId && !['approved', 'rejected'].includes(f.status)
    ).length;

    const dept = this.data.departments.find((d) => d.id === file.departmentId);
    const histAvg = dept ? dept.avgTurnaroundDays : 7.5;

    file.delayAnalysis = calculateDelayAnalysis(file, deptPending, officerPending, histAvg);
  }

  // GETTERS
  public getUsers() {
    return this.data.users;
  }

  public getUserById(id: string) {
    return this.data.users.find((u) => u.id === id);
  }

  public getUserByEmail(email: string) {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public getDepartments() {
    return this.data.departments;
  }

  public getDepartmentById(id: string) {
    return this.data.departments.find((d) => d.id === id);
  }

  public getWards() {
    return this.data.wards;
  }

  public getFiles() {
    return this.data.files;
  }

  public getFileById(id: string) {
    return this.data.files.find((f) => f.id === id);
  }

  public getApprovalHistory(fileId: string) {
    return this.data.approvalHistory.filter((item) => item.fileId === fileId);
  }

  public getMovementHistory(fileId: string) {
    return this.data.movementHistory.filter((item) => item.fileId === fileId);
  }

  public getComments(fileId: string) {
    return this.data.comments.filter((item) => item.fileId === fileId);
  }

  public getNotifications(userId?: string, role?: string, deptId?: string) {
    return this.data.notifications.filter((n) => {
      if (userId && (n.userId === userId || n.userId === 'all')) return true;
      if (role && n.roleTarget === role) return true;
      if (deptId && n.departmentId === deptId) return true;
      return false;
    });
  }

  public getEscalations() {
    return this.data.escalations;
  }

  public getAuditLogs() {
    return this.data.auditLogs;
  }

  // MUTATIONS
  public createAuditLog(item: Omit<AuditLogItem, 'id' | 'timestamp'>): AuditLogItem {
    const log: AuditLogItem = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      ...item
    };
    // Append-only audit record
    this.data.auditLogs.unshift(log);
    this.saveToDisk();
    return log;
  }

  public createNotification(item: Omit<NotificationItem, 'id' | 'read' | 'timestamp'>): NotificationItem {
    const notif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      read: false,
      timestamp: new Date().toISOString(),
      ...item
    };
    this.data.notifications.unshift(notif);
    this.saveToDisk();
    return notif;
  }

  public markNotificationAsRead(id: string) {
    const notif = this.data.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveToDisk();
    }
    return notif;
  }

  public markAllNotificationsAsRead(userId?: string) {
    this.data.notifications.forEach((n) => {
      if (!userId || n.userId === userId || n.userId === 'all') {
        n.read = true;
      }
    });
    this.saveToDisk();
  }

  public addComment(item: Omit<FileComment, 'id' | 'timestamp'>): FileComment {
    const comment: FileComment = {
      id: `c-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...item
    };
    this.data.comments.push(comment);
    this.saveToDisk();
    return comment;
  }

  public checkDuplicateFile(title: string, departmentId: string, duplicateReference?: string) {
    const cleanTitle = title.trim().toLowerCase();
    const cleanRef = duplicateReference?.trim().toLowerCase();

    return this.data.files.find((f) => {
      if (cleanRef && f.duplicateReference?.toLowerCase() === cleanRef) {
        return true;
      }
      if (f.departmentId === departmentId && f.title.toLowerCase() === cleanTitle) {
        return true;
      }
      return false;
    });
  }

  public generateNextFileId(departmentCode: string): string {
    const year = new Date().getFullYear();
    const seq = this.data.nextFileSeq;
    this.data.nextFileSeq += 1;
    return `AMC-${departmentCode}-${year}-${String(seq).padStart(4, '0')}`;
  }

  public createFile(fileData: Partial<MunicipalFile>, creator: User): MunicipalFile {
    const dept = this.getDepartmentById(fileData.departmentId || 'dept-roads') || this.data.departments[0];
    const fileId = fileData.id || this.generateNextFileId(dept.code);
    const ward = this.getWards().find((w) => w.id === fileData.wardId) || this.data.wards[0];
    const officer = this.getUserById(fileData.assignedOfficerId || '') || creator;

    const newFile: MunicipalFile = {
      id: fileId,
      title: fileData.title || 'Untitled Municipal Docket',
      description: fileData.description || '',
      departmentId: dept.id,
      departmentName: dept.name,
      wardId: ward.id,
      wardName: ward.name,
      createdById: creator.id,
      createdByName: creator.name,
      assignedOfficerId: officer.id,
      assignedOfficerName: officer.name,
      priority: fileData.priority || 'medium',
      status: 'submitted',
      currentStage: 1,
      stageName: 'File Registration & Inward Stamp',
      submissionDate: new Date().toISOString(),
      deadlineDate: fileData.deadlineDate || new Date(Date.now() + 7 * 86400000).toISOString(),
      documentName: fileData.documentName || 'Municipal_Docket_Attachment.pdf',
      documentSize: fileData.documentSize || '2.4 MB',
      documentUrl: fileData.documentUrl || '#',
      duplicateReference: fileData.duplicateReference || undefined,
      delayAnalysis: {
        riskScore: 20,
        riskCategory: 'low',
        expectedCompletionDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        estimatedDelayDays: 0,
        reasons: ['Docket inwarded and queued for initial scrutiny'],
        departmentWorkloadIndex: 1.0,
        officerWorkloadIndex: 1.0,
        historicalAvgDays: dept.avgTurnaroundDays,
        recommendedAction: 'Routine tracking: continue normal workflow progression.'
      },
      escalationStatus: 'normal',
      tags: fileData.tags || [dept.code, ward.name]
    };

    // Calculate initial delay prediction
    this.recalculateFileRisk(newFile);

    this.data.files.unshift(newFile);

    // Initial approval history
    this.data.approvalHistory.push({
      id: `appr-${Date.now()}`,
      fileId: newFile.id,
      stageNumber: 1,
      stageName: 'File Registration & Inward Stamp',
      action: 'submit',
      actorId: creator.id,
      actorName: creator.name,
      actorRole: creator.role,
      remarks: 'Docket registered at AMC Central Inward Desk. Unique QR Code and Inward Tracking token issued.',
      timestamp: new Date().toISOString()
    });

    // Initial movement history
    this.data.movementHistory.push({
      id: `mov-${Date.now()}`,
      fileId: newFile.id,
      fromDeptId: dept.id,
      fromDeptName: `${dept.name} (Inward Counter)`,
      toDeptId: dept.id,
      toDeptName: `${dept.name} (${officer.designation})`,
      fromOfficerId: creator.id,
      fromOfficerName: creator.name,
      toOfficerId: officer.id,
      toOfficerName: officer.name,
      action: 'Initial Inward Assignment',
      remarks: 'Assigned for preliminary scrutiny and physical docket verification.',
      timestamp: new Date().toISOString()
    });

    // Audit log
    this.createAuditLog({
      actorId: creator.id,
      actorName: creator.name,
      actorRole: creator.role,
      action: 'FILE_REGISTERED',
      fileId: newFile.id,
      previousStatus: 'NONE',
      newStatus: 'submitted',
      remarks: `Registered file "${newFile.title}" with priority ${newFile.priority.toUpperCase()}`,
      ipAddress: '10.24.0.12 (AMC Inward Counter)'
    });

    // Notify assigned officer
    if (officer.id !== creator.id) {
      this.createNotification({
        userId: officer.id,
        roleTarget: 'officer',
        departmentId: dept.id,
        title: 'New File Assigned',
        message: `Docket ${newFile.id} (${newFile.title}) assigned to you for scrutiny.`,
        type: 'assignment',
        fileId: newFile.id
      });
    }

    this.recalculateAllDepartmentStats();
    this.saveToDisk();
    return newFile;
  }

  public updateFileWorkflow(
    fileId: string,
    action: 'approve' | 'reject' | 'return' | 'forward',
    actor: User,
    remarks: string,
    forwardToOfficerId?: string,
    forwardReason?: ForwardReason
  ): { file: MunicipalFile; message: string } {
    const file = this.getFileById(fileId);
    if (!file) {
      throw new Error(`File ${fileId} not found`);
    }

    if (action === 'approve' && file.currentStage >= 4 && actor.role !== 'admin') {
      throw new Error('Unauthorized: Only the System Admin can issue final sanction');
    }

    if (action === 'forward') {
      if (!Number.isInteger(file.currentStage) || file.currentStage < 1 || file.currentStage >= 4) {
        throw new Error('This docket has no valid next workflow stage');
      }
      if (!forwardReason || !FORWARD_REASONS.includes(forwardReason)) {
        throw new Error('Select a valid reason for forwarding this docket');
      }
      if (forwardReason === 'Other' && (typeof remarks !== 'string' || !remarks.trim())) {
        throw new Error('Officer remarks are required when the forwarding reason is Other');
      }
    }

    const previousStatus = file.status;
    const previousStageName = file.stageName;
    let nextStage = file.currentStage;
    let nextStatus = file.status;
    let stageName = file.stageName;

    const STAGE_NAMES: Record<number, string> = {
      1: 'File Registration & Inward Stamp',
      2: 'Officer Technical & Scrutiny Review',
      3: 'Department Head Sanction',
      4: 'Final Administrative Approval',
      5: 'Approved / Work Order Dispatched'
    };

    if (action === 'forward') {
      nextStage = file.currentStage + 1;
      if (nextStage === 2) nextStatus = 'under_review';
      if (nextStage === 3) nextStatus = 'pending_head_approval';
      if (nextStage === 4) nextStatus = 'pending_admin_approval';
      stageName = STAGE_NAMES[nextStage];
    } else if (action === 'approve') {
      if (file.currentStage >= 3 && actor.role === 'department_head') {
        // Head approval moves to Stage 4 (Commissioner / Admin)
        nextStage = 4;
        nextStatus = 'pending_admin_approval';
        stageName = STAGE_NAMES[4];
      } else if (file.currentStage >= 4 || actor.role === 'admin') {
        // Final approval
        nextStage = 5;
        nextStatus = 'approved';
        stageName = 'Approved / Sanction Order Issued';
        file.completedDate = new Date().toISOString();
      } else {
        // Officer approval moves to Stage 3 (Head)
        nextStage = 3;
        nextStatus = 'pending_head_approval';
        stageName = STAGE_NAMES[3];
      }
    } else if (action === 'reject') {
      nextStatus = 'rejected';
      stageName = 'Rejected';
      file.completedDate = new Date().toISOString();
    } else if (action === 'return') {
      nextStatus = 'returned';
      stageName = 'Returned for Correction / Query Resolution';
    }

    file.currentStage = nextStage;
    file.status = nextStatus;
    file.stageName = stageName;

    let targetOfficer = file.assignedOfficerName;
    if (forwardToOfficerId) {
      const newOff = this.getUserById(forwardToOfficerId);
      if (newOff) {
        file.assignedOfficerId = newOff.id;
        file.assignedOfficerName = newOff.name;
        targetOfficer = newOff.name;
      }
    }

    // Recalculate predictive risk after workflow progression
    this.recalculateFileRisk(file);

    const forwardingRemarks = action === 'forward' && typeof remarks === 'string'
      ? remarks.trim()
      : remarks;
    const auditRemarks = action === 'forward'
      ? `Forwarding reason: ${forwardReason}${forwardingRemarks ? `\nOfficer remarks: ${forwardingRemarks}` : ''}`
      : remarks || `Workflow status updated to ${nextStatus}`;

    // Approval history record
    this.data.approvalHistory.push({
      id: `appr-${Date.now()}`,
      fileId: file.id,
      stageNumber: nextStage,
      stageName,
      action,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      remarks: action === 'forward'
        ? auditRemarks
        : remarks || `Action: ${action.toUpperCase()} performed by ${actor.name}`,
      timestamp: new Date().toISOString()
    });

    // Movement history
    this.data.movementHistory.push({
      id: `mov-${Date.now()}`,
      fileId: file.id,
      fromDeptId: file.departmentId,
      fromDeptName: file.departmentName,
      toDeptId: file.departmentId,
      toDeptName: file.departmentName,
      fromOfficerId: actor.id,
      fromOfficerName: actor.name,
      toOfficerId: file.assignedOfficerId,
      toOfficerName: file.assignedOfficerName,
      action: action === 'forward' ? 'Forwarded to Next Stage' : `Workflow: ${action.toUpperCase()}`,
      remarks: action === 'forward' ? forwardingRemarks : remarks || `Progressed to ${stageName}`,
      timestamp: new Date().toISOString(),
      actorRole: action === 'forward' ? actor.role : undefined,
      reason: action === 'forward' ? forwardReason : undefined,
      fromStageName: action === 'forward' ? previousStageName : undefined,
      toStageName: action === 'forward' ? stageName : undefined
    });

    // Append-only audit record
    this.createAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: `FILE_${action.toUpperCase()}`,
      fileId: file.id,
      previousStatus,
      newStatus: nextStatus,
      remarks: auditRemarks,
      ipAddress: '10.24.1.45 (AMC Official Intranet)'
    });

    // Notification
    this.createNotification({
      userId: file.createdById,
      roleTarget: 'officer',
      title: `File ${file.id} Status Updated`,
      message: `${actor.name} marked docket as "${stageName}". Action: ${action.toUpperCase()}.`,
      type: 'approval',
      fileId: file.id
    });

    this.recalculateAllDepartmentStats();
    this.saveToDisk();

    return {
      file,
      message: `File ${file.id} successfully updated to "${stageName}"`
    };
  }

  public escalateFile(
    fileId: string,
    actor: User,
    reason: string,
    escalateTo: 'head' | 'commissioner'
  ): MunicipalFile {
    const file = this.getFileById(fileId);
    if (!file) throw new Error('File not found');

    const previousPriority = file.priority;
    file.priority = 'urgent';
    file.escalationStatus = escalateTo === 'head' ? 'escalated_head' : 'escalated_commissioner';
    file.escalationReason = reason;

    // Record escalation
    const escRecord: EscalationRecord = {
      id: `esc-${Date.now()}`,
      fileId: file.id,
      fileTitle: file.title,
      departmentId: file.departmentId,
      escalatedById: actor.id,
      escalatedByName: actor.name,
      escalatedToLevel: escalateTo,
      reason,
      previousPriority,
      timestamp: new Date().toISOString(),
      resolved: false
    };
    this.data.escalations.unshift(escRecord);

    // Audit log
    this.createAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'SLA_ESCALATED',
      fileId: file.id,
      previousStatus: file.status,
      newStatus: file.status,
      remarks: `Escalated to ${escalateTo.toUpperCase()}. Reason: ${reason}`,
      ipAddress: '10.24.2.19 (AMC Municipal Portal)'
    });

    // Notification to Head/Admin
    this.createNotification({
      userId: escalateTo === 'commissioner' ? 'u-admin' : (this.getDepartmentById(file.departmentId)?.headId || 'u-admin'),
      roleTarget: escalateTo === 'commissioner' ? 'admin' : 'department_head',
      title: `Urgent Escalation: ${file.id}`,
      message: `${actor.name} escalated "${file.title}". Reason: ${reason}`,
      type: 'escalation',
      fileId: file.id
    });

    this.recalculateFileRisk(file);
    this.recalculateAllDepartmentStats();
    this.saveToDisk();
    return file;
  }

  public reassignOfficer(fileId: string, newOfficerId: string, actor: User): MunicipalFile {
    const file = this.getFileById(fileId);
    if (!file) throw new Error('File not found');

    const newOfficer = this.getUserById(newOfficerId);
    if (!newOfficer) throw new Error('Officer not found');

    const prevOfficerName = file.assignedOfficerName;
    file.assignedOfficerId = newOfficer.id;
    file.assignedOfficerName = newOfficer.name;

    this.data.movementHistory.push({
      id: `mov-${Date.now()}`,
      fileId: file.id,
      fromDeptId: file.departmentId,
      fromDeptName: file.departmentName,
      toDeptId: file.departmentId,
      toDeptName: file.departmentName,
      fromOfficerId: actor.id,
      fromOfficerName: actor.name,
      toOfficerId: newOfficer.id,
      toOfficerName: newOfficer.name,
      action: 'Officer Reassignment',
      remarks: `Reassigned from ${prevOfficerName} to ${newOfficer.name} to optimize workload balance.`,
      timestamp: new Date().toISOString()
    });

    this.createAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'OFFICER_REASSIGNED',
      fileId: file.id,
      previousStatus: file.status,
      newStatus: file.status,
      remarks: `Reassigned from ${prevOfficerName} to ${newOfficer.name}`,
      ipAddress: '10.24.0.12'
    });

    this.createNotification({
      userId: newOfficer.id,
      roleTarget: 'officer',
      title: 'Workload Docket Transferred',
      message: `File ${file.id} reassigned to your queue by ${actor.name}.`,
      type: 'assignment',
      fileId: file.id
    });

    this.recalculateFileRisk(file);
    this.saveToDisk();
    return file;
  }

  public addUser(userData: Partial<User>, actor: User): User {
    const newUser: User = {
      id: `u-${Date.now()}`,
      name: userData.name || 'New Officer',
      email: userData.email || `user${Date.now()}@amc.gov.in`,
      role: userData.role || 'officer',
      departmentId: userData.departmentId || 'dept-roads',
      departmentName: this.getDepartmentById(userData.departmentId || 'dept-roads')?.name || 'Road & Infrastructure',
      designation: userData.designation || 'Municipal Staff',
      phone: userData.phone || '+91 79 2539 0000',
      active: true
    };

    this.data.users.push(newUser);

    this.createAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'USER_CREATED',
      fileId: 'SYSTEM',
      previousStatus: 'NONE',
      newStatus: 'ACTIVE',
      remarks: `Created user ${newUser.name} (${newUser.role}) in ${newUser.departmentName}`,
      ipAddress: '10.24.0.1'
    });

    this.saveToDisk();
    return newUser;
  }

  public toggleUserActive(userId: string, actor: User): User {
    const user = this.getUserById(userId);
    if (!user) throw new Error('User not found');

    user.active = !user.active;

    this.createAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: user.active ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      fileId: 'SYSTEM',
      previousStatus: user.active ? 'INACTIVE' : 'ACTIVE',
      newStatus: user.active ? 'ACTIVE' : 'INACTIVE',
      remarks: `Admin toggled status of ${user.name} to ${user.active ? 'Active' : 'Inactive'}`,
      ipAddress: '10.24.0.1'
    });

    this.saveToDisk();
    return user;
  }

  public addDepartment(deptData: Partial<Department>, actor: User): Department {
    const newDept: Department = {
      id: `dept-${Date.now()}`,
      code: deptData.code?.toUpperCase() || 'NEW',
      name: deptData.name || 'New Department',
      nameGu: deptData.nameGu || deptData.name || 'નવો વિભાગ',
      nameHi: deptData.nameHi || deptData.name || 'नया विभाग',
      icon: deptData.icon || 'Building',
      headId: deptData.headId || 'u-admin',
      headName: deptData.headName || 'Municipal Commissioner',
      description: deptData.description || 'Municipal department function',
      wardCoverage: deptData.wardCoverage || ['All Wards'],
      totalFiles: 0,
      pendingFiles: 0,
      highRiskFiles: 0,
      avgTurnaroundDays: 7.0
    };

    this.data.departments.push(newDept);

    this.createAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'DEPARTMENT_CREATED',
      fileId: 'SYSTEM',
      previousStatus: 'NONE',
      newStatus: 'CREATED',
      remarks: `Created department ${newDept.name} (${newDept.code})`,
      ipAddress: '10.24.0.1'
    });

    this.saveToDisk();
    return newDept;
  }

  public resetDemoData() {
    this.data = {
      departments: SEED_DEPARTMENTS,
      wards: SEED_WARDS,
      users: SEED_USERS,
      files: SEED_FILES,
      approvalHistory: SEED_APPROVAL_HISTORY,
      movementHistory: SEED_MOVEMENT_HISTORY,
      comments: SEED_COMMENTS,
      notifications: SEED_NOTIFICATIONS,
      escalations: SEED_ESCALATIONS,
      auditLogs: SEED_AUDIT_LOGS,
      nextFileSeq: 114
    };
    this.recalculateAllDepartmentStats();
    this.saveToDisk();
  }
}

export const db = new DatabaseManager();
