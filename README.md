# Municipal SmartTrack – Ahmedabad Municipal Corporation (AMC)
### Predictive Municipal File Tracking & Approval Management Platform
**Seva first innovation challenge (sfic)• Problem Statement PS000020**  
**Domain:** Smart Cities & Urban Governance  

---

## 🏛️ Project Overview
**Municipal SmartTrack** is an enterprise e-governance platform designed for the **Ahmedabad Municipal Corporation (AMC)** to streamline municipal file tracking, eliminate bureaucratic delays, and enforce strict SLA compliance across 10 administrative portfolios and 15 wards.

### Key Capabilities
- **Predictive Delay Intelligence (PS000020 Highlight):** Transparent rule-based algorithmic model calculating delay probability (0–100%), estimated SLA delay, diagnostic bottlenecks, and actionable administrative mitigations.
- **Interactive What-If Simulation Sandbox:** Live simulation tool allowing jury and administrators to test workload surges (+15 dockets) and staffing shortages.
- **Fixed Predefined 5-Stage Approval Pipeline:** Sequential approval checkpoints (Inward Registration $\rightarrow$ Technical Scrutiny $\rightarrow$ HOD Sanction $\rightarrow$ Final Administrative Sanction $\rightarrow$ Work Order Dispatched).
- **Scannable QR File Tracking:** Automatic QR code generation for every registered docket linking to live movement milestones with authentication-safeguarded internal remarks.
- **SLA Monitoring & Multi-Level Escalation:** Tiered SLAs (48h Urgent, 5-day High, 10-day Standard, 15-day Routine) with 1-click escalation to Department Heads and Municipal Commissioner.
- **Multilingual Interface:** Instant switching across **English**, **Gujarati (ગુજરાતી)**, and **Hindi (हिंदी)**.
- **Immutable Append-Only Audit Trail:** Tamper-proof logging of all file movements, status transitions, IP stamps, and user actions.
- **CSV Data Export:** One-click download of all docket records for analytical reporting.

---

## 👥 Demo Personas & Login Credentials
The system comes pre-populated with realistic demo data across AMC departments. You can log in with:

| Persona / Role | Name & Designation | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- | :--- |
| **System Administrator** | Vikram Mehta, IAS (Municipal Commissioner) | `admin@amc.gov.in` | `admin123` | Full access across all 10 departments, audit logs, user management, and final clearances. |
| **Department Head (Roads)** | Er. Rajesh Patel (Chief City Engineer) | `head.roads@amc.gov.in` | `head123` | Road & Infrastructure jurisdiction, financial sanctions, and return for query. |
| **Department Head (Water)** | Smt. Neha Desai (Superintending Engineer) | `head.water@amc.gov.in` | `head123` | Water Supply files and distribution schemes. |
| **Municipal Officer** | Er. Priya Sharma (Executive Engineer) | `officer.patel@amc.gov.in` | `officer123` | Technical scrutiny, docket review, remarks, and forwarding. |
| **Municipal Officer (Health)** | Dr. Bhavna Trivedi (Health Inspector) | `officer.trivedi@amc.gov.in` | `officer123` | Vector control, sanitation inspection logs, and health files. |

> *Quick Switch:* Use the **Switch Demo Persona** buttons in the top header bar to switch roles instantly with one click without typing credentials.

---

## 🚀 Local Development Setup (VS Code)

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.0.0 or higher)
- [npm](https://www.npmjs.com/) (version 9.0.0 or higher)

### Installation & Run Steps
1. **Extract the ZIP file** to your preferred folder.
2. **Open the folder in VS Code**:
   ```bash
   cd municipal-smarttrack
   code .
   ```
3. **Install Dependencies**:
   ```bash
   npm install
   ```
4. **Create Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
5. **Run the Full-Stack Application**:
   ```bash
   npm run dev
   ```
6. **Open in Browser**:
   Navigate to [http://localhost:3000](http://localhost:3000).

---

## 📁 Project Directory Structure
```
├── data/
│   └── smarttrack_db.json         # Persistent JSON database with realistic AMC seed dockets
├── server/
│   ├── types.ts                   # Backend TypeScript interfaces and data contracts
│   ├── predictiveEngine.ts        # Algorithmic delay risk & SLA calculation engine
│   ├── db.ts                      # Persistent database manager & append-only audit trail
│   └── api.ts                     # Express REST API routes (/api/*)
├── src/
│   ├── components/
│   │   ├── Header.tsx             # Top bar, multilingual switcher, notification dropdown, demo switcher
│   │   ├── Sidebar.tsx            # Collapsible navigation sidebar
│   │   ├── LandingPage.tsx        # High-impact landing page with 1-click persona launchers
│   │   ├── DepartmentSelection.tsx# 10 AMC departments & role boundary indicator
│   │   ├── Dashboard.tsx          # Executive dashboard with SVG charts & KPI cards
│   │   ├── FileManager.tsx        # Docket directory with search, filters & table view
│   │   ├── NewFileModal.tsx       # Inward docket registration with duplicate checking
│   │   ├── FileDetailModal.tsx    # 5-tab docket inspector (Workflow, Delay AI, Timeline, QR, Comments)
│   │   ├── QRScannerModal.tsx     # Virtual QR viewfinder scanner & direct lookup
│   │   ├── PredictiveDelayCenter.tsx # Dedicated PS000020 delay intelligence & what-if sandbox
│   │   ├── SLAMonitoring.tsx      # SLA tiers, overdue warnings, and escalation registry
│   │   ├── WorkloadManagement.tsx # Officer caseloads, capacity status & reassignments
│   │   ├── ReportsAnalytics.tsx   # Statistical performance breakdown & CSV export
│   │   ├── AuditLogsView.tsx      # Immutable append-only municipal audit trail
│   │   ├── CalendarView.tsx       # Milestone calendar for SLA deadlines
│   │   └── UserDeptManagement.tsx # Admin portal for staff, departments, and demo reset
│   ├── context/
│   │   └── AuthContext.tsx        # Role-based auth state & language context
│   ├── types.ts                   # Frontend TypeScript definitions
│   ├── translations.ts            # English, Gujarati & Hindi localization dictionary
│   ├── api.ts                     # REST API client wrapper
│   ├── App.tsx                    # Main application router and state management
│   ├── main.tsx                   # React 19 root entry point
│   └── index.css                  # Global Tailwind CSS styles
├── server.ts                      # Full-stack Express server mounting Vite middlewares
├── package.json                   # Dependencies & build scripts
├── tsconfig.json                  # TypeScript compiler settings
└── vite.config.ts                 # Vite bundler configuration
```

---

## 🛠️ Technology Stack
- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide React Icons
- **Backend:** Node.js, Express.js REST APIs
- **Database:** Persistent schema store (`/data/smarttrack_db.json`) with transactional updates
- **Tooling:** Vite, `tsx`, `qrcode` generator

---

## 📜 License
Developed for Smart India Hackathon (SIH) under Ahmedabad Municipal Corporation (AMC) governance guidelines.
