import React, { useState } from 'react';
import { Building2, ChevronDown, Shield, Users2 } from 'lucide-react';
import { useAuth, DEMO_USERS } from '../context/AuthContext.js';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenQRScanner: () => void;
}

type ExpandableRole = 'department_head' | 'officer';

const departmentHeads = DEMO_USERS.filter((user) =>
  ['u-head-roads', 'u-head-water'].includes(user.id)
);
const municipalOfficers = DEMO_USERS.filter((user) =>
  ['u-officer-priya', 'u-officer-bhavna'].includes(user.id)
);
const systemAdmin = DEMO_USERS.find((user) => user.id === 'u-admin');

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { switchDemoUser } = useAuth();
  const [expandedRole, setExpandedRole] = useState<ExpandableRole | null>(null);

  const handleLaunchPersona = async (userId: string) => {
    await switchDemoUser(userId);
    onEnterApp();
  };

  const toggleRole = (role: ExpandableRole) => {
    setExpandedRole((currentRole) => currentRole === role ? null : role);
  };

  const renderUserOptions = (role: ExpandableRole, users: typeof departmentHeads) => {
    const isExpanded = expandedRole === role;
    const optionStyles = role === 'department_head'
      ? 'border-emerald-200 bg-white/75 text-slate-800 hover:border-emerald-300 hover:bg-white focus:ring-emerald-400'
      : 'border-orange-200 bg-white/75 text-slate-800 hover:border-orange-300 hover:bg-white focus:ring-orange-400';
    const optionArrowStyles = role === 'department_head' ? 'text-emerald-700' : 'text-orange-700';

    return (
      <div
        id={`${role}-users`}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!isExpanded}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="space-y-2 border-t border-slate-900/10 px-4 pb-4 pt-3">
            {users.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleLaunchPersona(user.id)}
                tabIndex={isExpanded ? 0 : -1}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium shadow-sm transition duration-200 hover:translate-x-0.5 focus:outline-none focus:ring-2 ${optionStyles}`}
              >
                <span>{user.name}</span>
                <span className={optionArrowStyles} aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f6f7] px-5 py-12 font-sans text-slate-900">
      <div className="w-full max-w-6xl">
        <h1 className="mx-auto max-w-4xl text-center text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Predictive Municipal File Tracking &amp; Approval Management
        </h1>

        <div className="mt-10 grid grid-cols-1 items-start gap-5 md:grid-cols-3">
          {systemAdmin && (
            <button
              type="button"
              onClick={() => handleLaunchPersona(systemAdmin.id)}
              className="group flex min-h-[220px] w-full flex-col rounded-2xl border border-violet-200 bg-[#f0ebfb] p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-400"
            >
              <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-200 bg-violet-100 text-violet-700 transition duration-200 group-hover:scale-105">
                <Shield className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-violet-900">
                System Admin
              </span>
              <span className="mt-auto self-end text-violet-700 transition duration-200 group-hover:translate-x-1" aria-hidden="true">↗</span>
            </button>
          )}

          <section className="group min-h-[220px] overflow-hidden rounded-2xl border border-emerald-200 bg-[#eaf6ef] shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
            <button
              type="button"
              onClick={() => toggleRole('department_head')}
              aria-expanded={expandedRole === 'department_head'}
              aria-controls="department_head-users"
              className="flex min-h-[220px] w-full flex-col p-6 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500"
            >
              <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-100 text-emerald-700 transition duration-200 group-hover:scale-105">
                <Building2 className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="flex w-full items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-900">
                  Department Head
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-emerald-700 transition-transform duration-300 ${
                    expandedRole === 'department_head' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>
            {renderUserOptions('department_head', departmentHeads)}
          </section>

          <section className="group min-h-[220px] overflow-hidden rounded-2xl border border-orange-200 bg-[#fff1e7] shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-300 hover:shadow-md">
            <button
              type="button"
              onClick={() => toggleRole('officer')}
              aria-expanded={expandedRole === 'officer'}
              aria-controls="officer-users"
              className="flex min-h-[220px] w-full flex-col p-6 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-500"
            >
              <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-200 bg-orange-100 text-orange-700 transition duration-200 group-hover:scale-105">
                <Users2 className="h-8 w-8" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="flex w-full items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-orange-900">
                  Municipal Officer
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-orange-700 transition-transform duration-300 ${
                    expandedRole === 'officer' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>
            {renderUserOptions('officer', municipalOfficers)}
          </section>
        </div>
      </div>
    </main>
  );
};
