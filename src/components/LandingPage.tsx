import React from 'react';
import {
  Shield,
  TrendingUp,
  QrCode,
  ClockAlert,
  ArrowRight,
  CheckCircle2,
  Building2,
  FileText,
  AlertTriangle,
  Users2,
  ChevronRight,
  Scale,
  Sparkles
} from 'lucide-react';
import { useAuth, DEMO_USERS } from '../context/AuthContext.js';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenQRScanner: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenQRScanner }) => {
  const { t, switchDemoUser } = useAuth();

  const handleLaunchPersona = async (userId: string) => {
    await switchDemoUser(userId);
    onEnterApp();
  };

  const workflowStages = [
    {
      step: '01',
      title: 'Docket Registration',
      subtitle: 'Central Inward Counter',
      desc: 'Automatic unique File ID generation (e.g. AMC-RD-2026-0042), digital inward stamp, document attachment, and scannable QR token generation.'
    },
    {
      step: '02',
      title: 'Technical Scrutiny',
      subtitle: 'Municipal Officer Review',
      desc: 'Engineering verification against Standard Schedule of Rates (SoR), site inspection notes, GDCR validation, and predictive delay risk calculation.'
    },
    {
      step: '03',
      title: 'Department Sanction',
      subtitle: 'Head of Department (HOD)',
      desc: 'Financial and administrative appraisal by Superintending/Chief Engineers. Approval, query return, or workflow forwarding.'
    },
    {
      step: '04',
      title: 'Executive Clearance',
      subtitle: 'Municipal Commissioner / Admin',
      desc: 'High-value tender sanction, policy concurrence, and final executive sign-off with append-only audit trail.'
    },
    {
      step: '05',
      title: 'Work Order & Dispatch',
      subtitle: 'Citizen / Contractor Archive',
      desc: 'Sanction order issued, digital work order dispatch, and permanent archival in AMC e-Governance repository.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Civic Banner */}
      <div className="bg-[#0B2545] text-white border-b border-[#134074]">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-amber-300">અમદાવાદ મ્યુનિસિપલ કોર્પોરેશન</span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-200">Ahmedabad Municipal Corporation (AMC)</span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span>Seva First Innovation Challenge • Problem Statement PS000020</span>
            <span className="hidden sm:inline bg-blue-900/80 px-2 py-0.5 rounded text-[11px] text-blue-200 border border-blue-700">
              Smart Cities & Urban Governance
            </span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      {/* Main Navigation Bar */}
<nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
  <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
    <a href="#home" className="font-bold text-[#0B2545] text-lg">
      Municipal SmartTrack
    </a>

    <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
      <a href="#home" className="text-slate-600 hover:text-blue-700">Home</a>
      <a href="#features" className="text-slate-600 hover:text-blue-700">Features</a>
      <a href="#workflow" className="text-slate-600 hover:text-blue-700">Workflow</a>
      <a href="#about" className="text-slate-600 hover:text-blue-700">About</a>
    </div>
  </div>
</nav>
      <div id="home" className="bg-gradient-to-b from-[#0B2545] via-[#134074] to-[#0B2545] text-white py-14 px-4 relative overflow-hidden">
        {/* Subtle geometric grid background */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#93c5fd_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-400/30 text-blue-200 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>SmartTrack Predictive Urban Governance Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Predictive Municipal File Tracking & Approval Management
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto">
              Transforming file dockets, infrastructure tenders, and citizen services across Ahmedabad Municipal Corporation with transparent rule-based delay forecasting, scannable QR tracking, and proactive SLA escalation.
            </p>

            {/* Quick Actions */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onEnterApp}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 group cursor-pointer"
              >
                <span>Launch Municipal Dashboard</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenQRScanner}
                className="bg-[#134074] hover:bg-[#1B4D89] text-white font-medium text-sm px-5 py-3 rounded-xl border border-blue-400/30 hover:border-blue-400/60 transition-all flex items-center gap-2 cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-amber-300" />
                <span>Track via QR Code</span>
              </button>

            </div>
          </div>
{/* Prototype Transparency / Trust Block */}
<div id="about" className="mt-8 rounded-2xl border border-amber-300/30 bg-amber-400/10 p-5 sm:p-6 scroll-mt-20">
  <div className="flex items-start gap-3">
    <div className="w-10 h-10 shrink-0 rounded-lg bg-amber-400/15 flex items-center justify-center">
      <Shield className="w-5 h-5 text-amber-300" />
    </div>

    <div>
      <h3 className="text-base font-bold text-white">
        About This Prototype
      </h3>

      <p className="text-sm text-blue-100 leading-relaxed mt-2">
        Municipal SmartTrack is an academic prototype developed
        to demonstrate predictive municipal file tracking and
        approval management workflows.
      </p>

      <p className="text-sm text-amber-200 leading-relaxed mt-2">
        All records and workflow data displayed are simulated
        for academic and demonstration purposes. This platform
        is not an official Ahmedabad Municipal Corporation
        service and does not display live AMC records.
      </p>
    </div>
  </div>
</div>
          {/* 1-Click Role Login Persona Cards (For SFIC Judges & Evaluators) */}
          <div className="mt-12 pt-8 border-t border-blue-800/60">
            <div className="text-center mb-6">
              <span className="text-xs uppercase tracking-wider text-blue-300 font-bold">
                1-Click Role-Based Demo Accounts (SFIC Evaluation Portal)
              </span>
              <p className="text-xs text-slate-300 mt-1">
                Select any verified demo municipal role to test role permissions, department boundaries, and approval stages:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Persona 1: Admin */}
              <div
                onClick={() => handleLaunchPersona('u-admin')}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-blue-400/30 hover:border-blue-300 rounded-xl p-5 cursor-pointer transition-all hover:-translate-y-1 group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-amber-300">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-600/40 text-blue-200">
                    System Admin
                  </span>
                </div>
                <div className="font-bold text-base text-white group-hover:text-blue-200 transition-colors">
                  Vikram Mehta, IAS
                </div>
                <div className="text-xs text-blue-200 mt-0.5">Municipal Commissioner</div>
                <div className="text-xs text-slate-300 mt-2 line-clamp-2">
                  System-wide oversight across all 10 departments, user & department management, executive final sanctions, and audit logs.
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-amber-300 font-medium">
                  <span>Login as Admin</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Persona 2: Department Head */}
              <div
                onClick={() => handleLaunchPersona('u-head-roads')}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-blue-400/30 hover:border-blue-300 rounded-xl p-5 cursor-pointer transition-all hover:-translate-y-1 group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/30 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-600/40 text-emerald-200">
                    Department Head
                  </span>
                </div>
                <div className="font-bold text-base text-white group-hover:text-blue-200 transition-colors">
                  Er. Rajesh Patel
                </div>
                <div className="text-xs text-emerald-200 mt-0.5">Chief City Engineer (Roads)</div>
                <div className="text-xs text-slate-300 mt-2 line-clamp-2">
                  Access locked strictly to Road & Infrastructure department files, Stage 3 financial sanction, return for query, and department workload monitoring.
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-amber-300 font-medium">
                  <span>Login as Dept Head</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Persona 3: Municipal Officer */}
              <div
                onClick={() => handleLaunchPersona('u-officer-priya')}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-blue-400/30 hover:border-blue-300 rounded-xl p-5 cursor-pointer transition-all hover:-translate-y-1 group"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
                    <Users2 className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-600/40 text-purple-200">
                    Municipal Officer
                  </span>
                </div>
                <div className="font-bold text-base text-white group-hover:text-blue-200 transition-colors">
                  Er. Priya Sharma
                </div>
                <div className="text-xs text-purple-200 mt-0.5">Executive Engineer (Scrutiny)</div>
                <div className="text-xs text-slate-300 mt-2 line-clamp-2">
                  Assigned docket scrutiny, technical verification, file forwarding, remarks documentation, and internal query resolution.
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-amber-300 font-medium">
                  <span>Login as Officer</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Core Innovation Highlights (PS000020 Focus) */}
      <div id = "features" className="py-12 px-4 max-w-6xl mx-auto w-full scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Smart India Hackathon Feature Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Engineered for Municipal Speed, Transparency & Accountability
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">
              Predictive Delay Forecasting
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transparent rule-based delay probability engine factoring in departmental queue depth, officer workload, waiting duration, and historical turnaround.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">
              Scannable QR File Tracking
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every registered docket gets an instantaneous high-resolution QR sticker linking to the live movement timeline with strict role-based access safeguards.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <ClockAlert className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">
              Proactive SLA Escalation
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Automated reminders and 1-click escalation to Department Heads and Municipal Commissioner whenever SLA thresholds are in jeopardy of breaching.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <Scale className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1">
              Append-Only Audit Trail
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Chronological immutable audit records of all logins, file movements, approvals, and returns, preventing retro-active tampering.
            </p>
          </div>
        </div>
      </div>

      {/* 5-Stage Municipal Workflow */}
      <div id="workflow" className="bg-slate-100 py-12 px-4 border-y border-slate-200 scroll-mt-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              End-to-End Governance Lifecycle
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Fixed Predefined 5-Stage Approval Workflow
            </h2>
            <p className="text-xs text-slate-600 mt-2">
              Every file moves sequentially through structured scrutiny checkpoints with mandatory remarks and timestamps:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {workflowStages.map((stage, idx) => (
              <div
                key={stage.step}
                className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      Stage {stage.step}
                    </span>
                    {idx < 4 && (
                      <span className="hidden lg:inline text-slate-300 font-bold">→</span>
                    )}
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{stage.title}</h4>
                  <div className="text-[11px] font-semibold text-blue-700 mt-0.5">
                    {stage.subtitle}
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto bg-[#0B2545] text-slate-300 py-8 px-4 text-xs border-t border-[#134074]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <div className="font-bold text-white text-sm">
              Ahmedabad Municipal Corporation (AMC) • SmartTrack
            </div>
            <div>
              Mahanagar Seva Sadan, Sardar Patel Bhavan, Danapith, Ahmedabad - 380001
            </div>
            <div className="text-slate-400">
              Citizen Helpline: 155303 • Comprehensive Complaint Redressal System (CCRS)
            </div>
          </div>

          <div className="text-center md:text-right space-y-1 text-slate-400">
            <div>Seva First Innovation Challenge (SFIC) Prototype Submission</div>
            <div className="text-amber-300 font-mono">Problem Statement: PS000020</div>
            <div>All simulated municipal records strictly for academic and demonstration purposes.</div>
          </div>
        </div>
      </footer>
    </div>
  );
};
