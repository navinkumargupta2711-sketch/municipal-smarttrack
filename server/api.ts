import express, { Request, Response } from 'express';
import QRCode from 'qrcode';
import { db } from './db.js';
import { FORWARD_REASONS, User, UserRole } from './types.js';

export const apiRouter = express.Router();

// Helper middleware: extract mock session/auth token
// In our demo full-stack architecture, frontend sends `Authorization: Bearer <userId>`
function getAuthenticatedUser(req: Request): User | null {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  return db.getUserById(token) || null;
}

function requireAuth(req: Request, res: Response, next: Function) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized: Valid AMC session required' });
  }
  (req as any).user = user;
  next();
}

function requireAdmin(req: Request, res: Response, next: Function) {
  const user = (req as any).user as User;
  if (user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: System Administrator access required' });
  }
  next();
}

// ----------------------------------------------------
// AUTHENTICATION ENDPOINTS
// ----------------------------------------------------
apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid AMC credentials' });
  }

  if (!user.active) {
    return res.status(403).json({ error: 'This municipal staff account is inactive. Please contact System Administrator.' });
  }

  // Token is user ID in our demo session architecture
  const token = user.id;

  // Audit login
  db.createAuditLog({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: 'USER_LOGIN',
    fileId: 'AUTH',
    previousStatus: 'OFFLINE',
    newStatus: 'ONLINE',
    remarks: `User logged in from ${req.ip || '10.24.0.1'}`,
    ipAddress: req.ip || '10.24.0.1'
  });

  return res.json({
    user,
    token,
    message: `Welcome back, ${user.name}`
  });
});

apiRouter.get('/auth/me', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  res.json({ user });
});

apiRouter.post('/auth/logout', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  db.createAuditLog({
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action: 'USER_LOGOUT',
    fileId: 'AUTH',
    previousStatus: 'ONLINE',
    newStatus: 'OFFLINE',
    remarks: 'User signed out',
    ipAddress: req.ip || '10.24.0.1'
  });
  res.json({ success: true });
});

// ----------------------------------------------------
// DEPARTMENTS & WARDS
// ----------------------------------------------------
apiRouter.get('/departments', (req: Request, res: Response) => {
  db.recalculateAllDepartmentStats();
  res.json(db.getDepartments());
});

apiRouter.post('/departments', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const newDept = db.addDepartment(req.body, user);
  res.status(201).json(newDept);
});

apiRouter.get('/wards', (_req: Request, res: Response) => {
  res.json(db.getWards());
});

// ----------------------------------------------------
// USERS
// ----------------------------------------------------
apiRouter.get('/users', requireAuth, (req: Request, res: Response) => {
  const { departmentId, role } = req.query;
  let users = db.getUsers();

  if (departmentId && departmentId !== 'all') {
    users = users.filter((u) => u.departmentId === departmentId || u.role === 'admin');
  }
  if (role) {
    users = users.filter((u) => u.role === role);
  }

  res.json(users);
});

apiRouter.post('/users', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const newUser = db.addUser(req.body, user);
  res.status(201).json(newUser);
});

apiRouter.put('/users/:id/toggle-active', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  try {
    const updated = db.toggleUserActive(req.params.id, user);
    res.json(updated);
  } catch (err: any) {
    res.status(404).json({ error: err.message });
  }
});

// ----------------------------------------------------
// FILES & WORKFLOW MANAGEMENT
// ----------------------------------------------------
apiRouter.get('/files', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const { department, status, priority, stage, search, assignedTo, overdue, risk } = req.query;

  let files = db.getFiles();

  // Role-based authorization filter:
  // Admin sees all departments
  // Department Head sees only their department
  // Municipal Officer sees either their department or specifically assigned files
  if (user.role === 'department_head') {
    files = files.filter((f) => f.departmentId === user.departmentId);
  } else if (user.role === 'officer') {
    // Officers can view department files and their own assigned files
    if (department && department !== 'all') {
      files = files.filter((f) => f.departmentId === department);
    } else {
      files = files.filter((f) => f.departmentId === user.departmentId || f.assignedOfficerId === user.id);
    }
  } else if (department && department !== 'all') {
    files = files.filter((f) => f.departmentId === department);
  }

  // Filters
  if (status) {
    files = files.filter((f) => f.status === status);
  }
  if (priority) {
    files = files.filter((f) => f.priority === priority);
  }
  if (stage) {
    files = files.filter((f) => f.currentStage === Number(stage));
  }
  if (assignedTo) {
    files = files.filter((f) => f.assignedOfficerId === assignedTo);
  }
  if (risk) {
    files = files.filter((f) => f.delayAnalysis?.riskCategory === risk);
  }
  if (overdue === 'true') {
    const now = new Date();
    files = files.filter((f) => !['approved', 'rejected'].includes(f.status) && new Date(f.deadlineDate) < now);
  }

  // Search filter (by file ID, title, tags, or description)
  if (search && typeof search === 'string') {
    const term = search.trim().toLowerCase();
    files = files.filter(
      (f) =>
        f.id.toLowerCase().includes(term) ||
        f.title.toLowerCase().includes(term) ||
        f.description.toLowerCase().includes(term) ||
        f.assignedOfficerName.toLowerCase().includes(term) ||
        f.wardName.toLowerCase().includes(term) ||
        f.tags.some((t) => t.toLowerCase().includes(term))
    );
  }

  res.json(files);
});

apiRouter.post('/files/check-duplicate', requireAuth, (req: Request, res: Response) => {
  const { title, departmentId, duplicateReference } = req.body;
  if (!title || !departmentId) {
    return res.status(400).json({ error: 'Title and Department are required' });
  }

  const dup = db.checkDuplicateFile(title, departmentId, duplicateReference);
  if (dup) {
    return res.json({
      isDuplicate: true,
      duplicateFile: {
        id: dup.id,
        title: dup.title,
        status: dup.status,
        departmentName: dup.departmentName,
        submissionDate: dup.submissionDate
      }
    });
  }

  return res.json({ isDuplicate: false });
});

apiRouter.post('/files', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const { title, departmentId, priority } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'File title is mandatory' });
  }
  if (!departmentId) {
    return res.status(400).json({ error: 'Department selection is mandatory' });
  }

  // Check role authorization: Department head and officer can only create files in authorized dept or assigned
  if (user.role === 'department_head' && user.departmentId !== departmentId) {
    return res.status(403).json({ error: 'Department Heads can only register dockets for their own department' });
  }

  try {
    const createdFile = db.createFile(req.body, user);
    res.status(201).json(createdFile);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Could not register file' });
  }
});

apiRouter.get('/files/:id', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const file = db.getFileById(req.params.id);

  if (!file) {
    return res.status(404).json({ error: 'File docket not found' });
  }

  // Authorization check
  if (user.role === 'department_head' && file.departmentId !== user.departmentId) {
    return res.status(403).json({ error: 'Access denied: File belongs to another department' });
  }

  // Ensure delay risk is fresh
  db.recalculateFileRisk(file);

  const approvalHistory = db.getApprovalHistory(file.id);
  const movementHistory = db.getMovementHistory(file.id);
  const comments = db.getComments(file.id);

  res.json({
    file,
    approvalHistory,
    movementHistory,
    comments
  });
});

apiRouter.post('/files/:id/action', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const { action, remarks, forwardToOfficerId, forwardReason } = req.body;

  if (!action || !['approve', 'reject', 'return', 'forward'].includes(action)) {
    return res.status(400).json({ error: 'Valid action required: approve, reject, return, or forward' });
  }

  if ((action === 'reject' || action === 'return') && (!remarks || !remarks.trim())) {
    return res.status(400).json({ error: `Mandatory reason/remarks required when action is ${action.toUpperCase()}` });
  }

  const file = db.getFileById(req.params.id);
  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }

  if (action === 'forward') {
    if (!FORWARD_REASONS.includes(forwardReason)) {
      return res.status(400).json({ error: 'Select a valid reason for forwarding this docket' });
    }
    if (forwardReason === 'Other' && (typeof remarks !== 'string' || !remarks.trim())) {
      return res.status(400).json({ error: 'Officer remarks are required when the forwarding reason is Other' });
    }
    if (!Number.isInteger(file.currentStage) || file.currentStage < 1 || file.currentStage >= 4) {
      return res.status(400).json({ error: 'This docket has no valid next workflow stage' });
    }
  }

  if (action === 'approve' && file.currentStage >= 4 && user.role !== 'admin') {
    return res.status(403).json({
      error: 'Unauthorized: Only the System Admin can issue final sanction'
    });
  }

  // Check role permissions:
  // - Admin: can approve, reject, return, or forward any file, including final sanction
  // - Dept Head: can approve, reject, return, or forward files in their department, except final sanction
  // - Officer: can forward or return assigned files, with approval limited to earlier stages
  // - Final sanction is restricted to System Admin
  if (user.role === 'officer') {
    if (file.assignedOfficerId !== user.id && file.departmentId !== user.departmentId) {
      return res.status(403).json({ error: 'Permission denied: You are not assigned to this file' });
    }
    if (action === 'approve' && file.currentStage >= 3) {
      return res.status(403).json({ error: 'Department Head or Municipal Commissioner approval required for this stage' });
    }
  } else if (user.role === 'department_head') {
    if (file.departmentId !== user.departmentId) {
      return res.status(403).json({ error: 'Permission denied: File belongs to another department' });
    }
  }

  try {
    const result = db.updateFileWorkflow(req.params.id, action, user, remarks, forwardToOfficerId, forwardReason);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/files/:id/escalate', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const { reason, escalateTo } = req.body;

  if (!reason || !reason.trim()) {
    return res.status(400).json({ error: 'Escalation justification reason is mandatory' });
  }

  try {
    const file = db.escalateFile(req.params.id, user, reason, escalateTo || 'head');
    res.json({ success: true, file, message: `File escalated to ${escalateTo || 'head'}` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/files/:id/reassign', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const { newOfficerId } = req.body;

  if (!newOfficerId) {
    return res.status(400).json({ error: 'New officer ID is required' });
  }

  if (user.role === 'officer') {
    return res.status(403).json({ error: 'Only Department Heads or System Admins can reassign file dockets' });
  }

  try {
    const updated = db.reassignOfficer(req.params.id, newOfficerId, user);
    res.json({ success: true, file: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.post('/files/:id/comments', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const { comment } = req.body;

  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: 'Comment body cannot be blank' });
  }

  const file = db.getFileById(req.params.id);
  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }

  const newComment = db.addComment({
    fileId: file.id,
    authorId: user.id,
    authorName: user.name,
    authorRole: user.role,
    authorDesignation: user.designation,
    comment: comment.trim()
  });

  res.status(201).json(newComment);
});

// ----------------------------------------------------
// QR CODE GENERATION & PUBLIC TRACKING
// ----------------------------------------------------
apiRouter.get('/files/:id/qr', async (req: Request, res: Response) => {
  const fileId = req.params.id;
  const file = db.getFileById(fileId);
  if (!file) {
    return res.status(404).json({ error: 'File not found' });
  }

  try {
    // Generate QR payload containing tracking link and signature
    const appUrl = process.env.APP_URL || 'https://amc-smarttrack.gujarat.gov.in';
    const trackingUrl = `${appUrl}/track/${encodeURIComponent(fileId)}`;

    // Generate high resolution PNG data URL
    const qrDataUrl = await QRCode.toDataURL(trackingUrl, {
      errorCorrectionLevel: 'H',
      margin: 2,
      scale: 8,
      color: {
        dark: '#0B2545',
        light: '#FFFFFF'
      }
    });

    res.json({
      fileId,
      trackingUrl,
      qrDataUrl,
      generatedAt: new Date().toISOString()
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Public / citizen-safe tracking lookup endpoint (does not leak internal confidential salary/vendor data)
apiRouter.get('/public/track/:id', (req: Request, res: Response) => {
  const file = db.getFileById(req.params.id);
  if (!file) {
    return res.status(404).json({ error: 'File not found in municipal registry' });
  }

  const movements = db.getMovementHistory(file.id);
  const approvals = db.getApprovalHistory(file.id);

  // Return public safe projection
  res.json({
    id: file.id,
    title: file.title,
    departmentName: file.departmentName,
    wardName: file.wardName,
    status: file.status,
    currentStage: file.currentStage,
    stageName: file.stageName,
    submissionDate: file.submissionDate,
    deadlineDate: file.deadlineDate,
    completedDate: file.completedDate,
    escalationStatus: file.escalationStatus,
    delayRiskCategory: file.delayAnalysis?.riskCategory || 'low',
    timeline: movements.map((m) => ({
      action: m.action,
      fromDept: m.fromDeptName,
      toDept: m.toDeptName,
      timestamp: m.timestamp
    }))
  });
});

// ----------------------------------------------------
// DASHBOARD & ANALYTICS STATS
// ----------------------------------------------------
apiRouter.get('/dashboard/stats', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  let files = db.getFiles();

  // If user is department head, limit dashboard stats to their department
  if (user.role === 'department_head') {
    files = files.filter((f) => f.departmentId === user.departmentId);
  }

  const now = new Date();

  const totalFiles = files.length;
  const approvedFiles = files.filter((f) => f.status === 'approved').length;
  const rejectedFiles = files.filter((f) => f.status === 'rejected').length;
  const pendingFiles = files.filter((f) => !['approved', 'rejected'].includes(f.status)).length;
  const overdueFiles = files.filter(
    (f) => !['approved', 'rejected'].includes(f.status) && new Date(f.deadlineDate) < now
  ).length;
  const highRiskFiles = files.filter(
    (f) => !['approved', 'rejected'].includes(f.status) && f.delayAnalysis?.riskCategory === 'high'
  ).length;

  // Status breakdown for Pie/Donut Chart
  const statusCounts = {
    submitted: files.filter((f) => f.status === 'submitted').length,
    under_review: files.filter((f) => f.status === 'under_review').length,
    pending_head_approval: files.filter((f) => f.status === 'pending_head_approval').length,
    pending_admin_approval: files.filter((f) => f.status === 'pending_admin_approval').length,
    approved: approvedFiles,
    rejected: rejectedFiles,
    returned: files.filter((f) => f.status === 'returned').length,
  };

  // Department-wise pending files
  const departments = db.getDepartments();
  const departmentPendingChart = departments.map((d) => {
    const deptAll = db.getFiles().filter((f) => f.departmentId === d.id);
    const deptPending = deptAll.filter((f) => !['approved', 'rejected'].includes(f.status)).length;
    const deptHighRisk = deptAll.filter(
      (f) => !['approved', 'rejected'].includes(f.status) && f.delayAnalysis?.riskCategory === 'high'
    ).length;
    return {
      departmentId: d.id,
      code: d.code,
      name: d.name,
      pending: deptPending,
      highRisk: deptHighRisk,
      total: deptAll.length,
    };
  });

  // Priority alerts (Files overdue or due within 48 hours)
  const priorityAlerts = files
    .filter((f) => !['approved', 'rejected'].includes(f.status))
    .sort((a, b) => (b.delayAnalysis?.riskScore || 0) - (a.delayAnalysis?.riskScore || 0))
    .slice(0, 5);

  // Upcoming deadlines (next 7 days)
  const upcomingDeadlines = files
    .filter((f) => !['approved', 'rejected'].includes(f.status))
    .sort((a, b) => new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime())
    .slice(0, 5);

  // Recent audit activities
  const recentActivities = db.getAuditLogs().slice(0, 8);

  res.json({
    kpis: {
      totalFiles,
      pendingFiles,
      approvedFiles,
      rejectedFiles,
      overdueFiles,
      highRiskFiles,
    },
    statusCounts,
    departmentPendingChart,
    priorityAlerts,
    upcomingDeadlines,
    recentActivities,
  });
});

// ----------------------------------------------------
// NOTIFICATIONS
// ----------------------------------------------------
apiRouter.get('/notifications', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  const notifs = db.getNotifications(user.id, user.role, user.departmentId);
  res.json(notifs);
});

apiRouter.put('/notifications/:id/read', requireAuth, (req: Request, res: Response) => {
  const updated = db.markNotificationAsRead(req.params.id);
  res.json(updated || { success: true });
});

apiRouter.post('/notifications/mark-all-read', requireAuth, (req: Request, res: Response) => {
  const user = (req as any).user as User;
  db.markAllNotificationsAsRead(user.id);
  res.json({ success: true });
});

// ----------------------------------------------------
// WORKLOAD MANAGEMENT
// ----------------------------------------------------
apiRouter.get('/workload', requireAuth, (_req: Request, res: Response) => {
  const officers = db.getUsers().filter((u) => u.role === 'officer');
  const files = db.getFiles();

  const officerWorkload = officers.map((officer) => {
    const assignedFiles = files.filter((f) => f.assignedOfficerId === officer.id);
    const pending = assignedFiles.filter((f) => !['approved', 'rejected'].includes(f.status)).length;
    const completed = assignedFiles.filter((f) => ['approved', 'rejected'].includes(f.status)).length;
    const highRisk = assignedFiles.filter(
      (f) => !['approved', 'rejected'].includes(f.status) && f.delayAnalysis?.riskCategory === 'high'
    ).length;

    let capacityStatus: 'Optimal' | 'Heavy' | 'Overloaded' = 'Optimal';
    if (pending >= 5) capacityStatus = 'Overloaded';
    else if (pending >= 3) capacityStatus = 'Heavy';

    return {
      officerId: officer.id,
      name: officer.name,
      designation: officer.designation,
      departmentId: officer.departmentId,
      departmentName: officer.departmentName,
      totalAssigned: assignedFiles.length,
      pendingFiles: pending,
      completedFiles: completed,
      highRiskFiles: highRisk,
      capacityStatus,
    };
  });

  res.json(officerWorkload);
});

// ----------------------------------------------------
// AUDIT LOGS
// ----------------------------------------------------
apiRouter.get('/audit-logs', requireAuth, (req: Request, res: Response) => {
  const { fileId, action, search } = req.query;
  let logs = db.getAuditLogs();

  if (fileId) {
    logs = logs.filter((l) => l.fileId === fileId);
  }
  if (action) {
    logs = logs.filter((l) => l.action === action);
  }
  if (search && typeof search === 'string') {
    const term = search.toLowerCase();
    logs = logs.filter(
      (l) =>
        l.fileId.toLowerCase().includes(term) ||
        l.actorName.toLowerCase().includes(term) ||
        l.remarks.toLowerCase().includes(term) ||
        l.action.toLowerCase().includes(term)
    );
  }

  res.json(logs);
});

// ----------------------------------------------------
// REPORTS & CSV EXPORT
// ----------------------------------------------------
apiRouter.get('/reports/summary', requireAuth, (_req: Request, res: Response) => {
  const files = db.getFiles();
  const depts = db.getDepartments();

  const departmentMetrics = depts.map((d) => {
    const deptFiles = files.filter((f) => f.departmentId === d.id);
    const approved = deptFiles.filter((f) => f.status === 'approved').length;
    const pending = deptFiles.filter((f) => !['approved', 'rejected'].includes(f.status)).length;
    const overdue = deptFiles.filter(
      (f) => !['approved', 'rejected'].includes(f.status) && new Date(f.deadlineDate) < new Date()
    ).length;
    const complianceRate = deptFiles.length > 0 ? Math.round(((deptFiles.length - overdue) / deptFiles.length) * 100) : 100;

    return {
      departmentId: d.id,
      name: d.name,
      total: deptFiles.length,
      approved,
      pending,
      overdue,
      complianceRate,
      avgTurnaroundDays: d.avgTurnaroundDays,
    };
  });

  res.json({
    totalFiles: files.length,
    approvedCount: files.filter((f) => f.status === 'approved').length,
    rejectedCount: files.filter((f) => f.status === 'rejected').length,
    pendingCount: files.filter((f) => !['approved', 'rejected'].includes(f.status)).length,
    departmentMetrics,
  });
});

apiRouter.get('/reports/export-csv', requireAuth, (_req: Request, res: Response) => {
  const files = db.getFiles();

  // Generate CSV rows
  const headers = [
    'File ID',
    'Title',
    'Department',
    'Ward',
    'Status',
    'Current Stage',
    'Priority',
    'Assigned Officer',
    'Submission Date',
    'Deadline Date',
    'Delay Risk Score (%)',
    'Delay Risk Category',
    'Escalation Status',
  ];

  const rows = files.map((f) => [
    `"${f.id}"`,
    `"${f.title.replace(/"/g, '""')}"`,
    `"${f.departmentName}"`,
    `"${f.wardName}"`,
    `"${f.status}"`,
    `"${f.stageName}"`,
    `"${f.priority}"`,
    `"${f.assignedOfficerName}"`,
    `"${f.submissionDate}"`,
    `"${f.deadlineDate}"`,
    f.delayAnalysis?.riskScore || 0,
    `"${f.delayAnalysis?.riskCategory || 'low'}"`,
    `"${f.escalationStatus}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=amc_smarttrack_files_${Date.now()}.csv`);
  res.send(csvContent);
});

// ----------------------------------------------------
// DEMO RESET
// ----------------------------------------------------
apiRouter.post('/demo/reset', requireAuth, requireAdmin, (_req: Request, res: Response) => {
  db.resetDemoData();
  res.json({ success: true, message: 'Municipal SmartTrack demo dataset reset successfully' });
});

