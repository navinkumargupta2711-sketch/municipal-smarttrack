import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types.js';
import { SupportedLanguage, translations, Translations } from '../translations.js';
import { api, setToken } from '../api.js';

export interface DemoUserOption {
  id: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  departmentName: string;
  email: string;
  description: string;
}

export const DEMO_USERS: DemoUserOption[] = [
  {
    id: 'u-admin',
    name: 'Vikram Mehta, IAS',
    role: 'admin',
    roleLabel: 'System Administrator',
    departmentName: 'AMC Headquarters',
    email: 'admin@amc.gov.in',
    description: 'System-wide access to all 10 departments, audit logs, and final approvals.'
  },
  {
    id: 'u-head-roads',
    name: 'Er. Rajesh Patel',
    role: 'department_head',
    roleLabel: 'Department Head',
    departmentName: 'Road & Infrastructure',
    email: 'head.roads@amc.gov.in',
    description: 'Manages road tenders, sanctions, and departmental workload.'
  },
  {
    id: 'u-head-water',
    name: 'Smt. Neha Desai',
    role: 'department_head',
    roleLabel: 'Department Head',
    departmentName: 'Water Supply',
    email: 'head.water@amc.gov.in',
    description: 'Approves water pipeline sanctions and distribution schemes.'
  },
  {
    id: 'u-officer-priya',
    name: 'Er. Priya Sharma',
    role: 'officer',
    roleLabel: 'Municipal Officer',
    departmentName: 'Road & Infrastructure',
    email: 'officer.patel@amc.gov.in',
    description: 'Technical scrutiny, docket review, remarks, and forwarding.'
  },
  {
    id: 'u-officer-bhavna',
    name: 'Dr. Bhavna Trivedi',
    role: 'officer',
    roleLabel: 'Municipal Officer',
    departmentName: 'Health',
    email: 'officer.trivedi@amc.gov.in',
    description: 'Sanitary inspection logs, vector control, and public health files.'
  }
];

interface AuthContextType {
  user: User | null;
  loading: boolean;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: Translations;
  selectedDepartment: string;
  setSelectedDepartment: (deptId: string) => void;
  switchDemoUser: (userId: string) => Promise<void>;
  login: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshCurrentUser: () => Promise<void>;
  isPermittedDepartment: (deptId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    return (localStorage.getItem('amc_smarttrack_lang') as SupportedLanguage) || 'en';
  });
  const [selectedDepartment, setSelectedDepartmentState] = useState<string>('all');

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('amc_smarttrack_lang', lang);
  };

  const setSelectedDepartment = (deptId: string) => {
    if (!user) return;
    // Enforce role boundary
    if (user.role === 'department_head') {
      setSelectedDepartmentState(user.departmentId);
    } else {
      setSelectedDepartmentState(deptId);
    }
  };

  const isPermittedDepartment = (deptId: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'department_head') return user.departmentId === deptId;
    if (user.role === 'officer') return user.departmentId === deptId || deptId === 'all';
    return false;
  };

  const refreshCurrentUser = async () => {
    try {
      const u = await api.getCurrentUser();
      setUser(u);
      if (u.role === 'department_head') {
        setSelectedDepartmentState(u.departmentId);
      }
    } catch (err) {
      console.warn('No active session, defaulting to demo admin');
      // Default to demo admin for seamless SIH judging
      await switchDemoUser('u-admin');
    } finally {
      setLoading(false);
    }
  };

  const switchDemoUser = async (userId: string) => {
    setLoading(true);
    try {
      setToken(userId);
      const u = await api.getCurrentUser();
      setUser(u);
      if (u.role === 'department_head') {
        setSelectedDepartmentState(u.departmentId);
      } else {
        setSelectedDepartmentState('all');
      }
    } catch (err) {
      console.error('Failed to switch demo user:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string) => {
    setLoading(true);
    try {
      const res = await api.login(email);
      setUser(res.user);
      if (res.user.role === 'department_head') {
        setSelectedDepartmentState(res.user.departmentId);
      } else {
        setSelectedDepartmentState('all');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
  };

  useEffect(() => {
    refreshCurrentUser();
  }, []);

  const t = translations[language] || translations.en;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        language,
        setLanguage,
        t,
        selectedDepartment,
        setSelectedDepartment,
        switchDemoUser,
        login,
        logout,
        refreshCurrentUser,
        isPermittedDepartment
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
