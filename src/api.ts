import {
  ApprovalHistoryItem,
  AuditLogItem,
  DashboardStats,
  Department,
  FileComment,
  ForwardReason,
  MovementHistoryItem,
  MunicipalFile,
  NotificationItem,
  OfficerWorkloadItem,
  User,
  Ward
} from './types.js';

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
  // Auth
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

  // Metadata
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

  // Files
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
    forwardToOfficerId?: string,
    forwardReason?: ForwardReason
  ): Promise<{ file: MunicipalFile; message: string }> {
    return request(`/api/files/${fileId}/action`, {
      method: 'POST',
      body: JSON.stringify({ action, remarks, forwardToOfficerId, forwardReason })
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

  // QR & Tracking
  async getFileQR(fileId: string): Promise<{ fileId: string; trackingUrl: string; qrDataUrl: string; generatedAt: string }> {
    return request(`/api/files/${fileId}/qr`);
  },

  async getPublicTracking(fileId: string): Promise<any> {
    return request(`/api/public/track/${fileId}`);
  },

  // Dashboard & Metrics
  async getDashboardStats(): Promise<DashboardStats> {
    return request<DashboardStats>('/api/dashboard/stats');
  },

  // Notifications
  async getNotifications(): Promise<NotificationItem[]> {
    return request<NotificationItem[]>('/api/notifications');
  },

  async markNotificationRead(id: string): Promise<void> {
    await request(`/api/notifications/${id}/read`, { method: 'PUT' });
  },

  async markAllNotificationsRead(): Promise<void> {
    await request('/api/notifications/mark-all-read', { method: 'POST' });
  },

  // Workload
  async getWorkload(): Promise<OfficerWorkloadItem[]> {
    return request<OfficerWorkloadItem[]>('/api/workload');
  },

  // Audit Logs
  async getAuditLogs(filters: { fileId?: string; action?: string; search?: string } = {}): Promise<AuditLogItem[]> {
    const params = new URLSearchParams();
    if (filters.fileId) params.set('fileId', filters.fileId);
    if (filters.action) params.set('action', filters.action);
    if (filters.search) params.set('search', filters.search);
    return request<AuditLogItem[]>(`/api/audit-logs?${params.toString()}`);
  },

  // Reports
  async getReportsSummary(): Promise<any> {
    return request('/api/reports/summary');
  },

  // Reset Demo
  async resetDemo(): Promise<{ success: boolean; message: string }> {
    return request('/api/demo/reset', { method: 'POST' });
  }
};
