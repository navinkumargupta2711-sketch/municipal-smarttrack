export type SupportedLanguage = 'en' | 'gu' | 'hi';

export interface Translations {
  // App & Org
  appName: string;
  orgName: string;
  tagline: string;
  problemStatement: string;
  
  // Navigation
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

  // Actions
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

  // Roles
  roleAdmin: string;
  roleHead: string;
  roleOfficer: string;

  // KPIs
  kpiTotalFiles: string;
  kpiPendingFiles: string;
  kpiApprovedFiles: string;
  kpiRejectedFiles: string;
  kpiOverdueFiles: string;
  kpiHighRisk: string;

  // Statuses
  statusSubmitted: string;
  statusUnderReview: string;
  statusPendingHead: string;
  statusPendingAdmin: string;
  statusApproved: string;
  statusRejected: string;
  statusReturned: string;

  // Priority
  prioUrgent: string;
  prioHigh: string;
  prioMedium: string;
  prioLow: string;

  // Predictive
  predictiveTitle: string;
  predictiveSubtitle: string;
  riskScore: string;
  expectedCompletion: string;
  delayDuration: string;
  delayReasons: string[];
  recommendedAction: string;
  demoModelNotice: string;

  // Common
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
    delayReasons: ['Department queue depth', 'Scrutiny backlog', 'Officer capacity limit'],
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
    delayReasons: ['વિભાગમાં વધુ ફાઇલોનો ભરાવો', 'ચકાસણીમાં વિલંબ', 'અધિકારી પર વધુ વર્કલોડ'],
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
    delayReasons: ['विभाग में फ़ाइलों का भारी दबाव', 'समीक्षा में देरी', 'अधिकारी कार्यभार सीमा'],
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
