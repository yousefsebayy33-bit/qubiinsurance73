
import React, { useEffect, Suspense, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import { ToastProvider } from './components/ToastProvider';
import useAppStore from './store/useAppStore';
import { Loader2, Moon, Sun } from 'lucide-react';
import ErrorBoundary from './components/ErrorBoundary';
import FloatingAICopilot from './components/FloatingAICopilot';

const AttendanceManager = React.lazy(() => import('./components/AttendanceManager'));
const AttendanceAnalyzer = React.lazy(() => import('./components/AttendanceAnalyzer'));
const EmployeeList = React.lazy(() => import('./components/EmployeeList'));
const AIReport = React.lazy(() => import('./components/AIReport'));
const MonthlyShiftSchedule = React.lazy(() => import('./components/MonthlyShiftSchedule'));
const SafeManagement = React.lazy(() => import('./components/SafeManagement'));
const ExcessCustody = React.lazy(() => import('./components/ExcessCustody'));
const DocumentArchive = React.lazy(() => import('./components/DocumentArchive'));
const AuditLog = React.lazy(() => import('./components/AuditLog'));
const SmartAuditor = React.lazy(() => import('./components/SmartAuditor'));
const ExcelAnalysis = React.lazy(() => import('./components/ExcelAnalysis'));
const WordAnalysis = React.lazy(() => import('./components/WordAnalysis'));
const EmployeePerformance = React.lazy(() => import('./components/EmployeePerformance'));
const CredentialForm = React.lazy(() => import('./components/CredentialForm'));
const CasualLeaveForm = React.lazy(() => import('./components/CasualLeaveForm'));
const AnnualLeaveForm = React.lazy(() => import('./components/AnnualLeaveForm'));
const WorkResumptionForm = React.lazy(() => import('./components/WorkResumptionForm'));
const PaymentVoucherForm = React.lazy(() => import('./components/PaymentVoucherForm'));
const BillsDueForm = React.lazy(() => import('./components/BillsDueForm'));
const OvertimeForm = React.lazy(() => import('./components/OvertimeForm'));
const OvertimeHoursForm = React.lazy(() => import('./components/OvertimeHoursForm'));
const MonthlyReportForm = React.lazy(() => import('./components/MonthlyReportForm'));
const DailyClosingDemo = React.lazy(() => import('./components/DailyClosingDemo'));
const DailyClosingForm = React.lazy(() => import('./components/DailyClosingForm'));
const MoneyReceiptForm = React.lazy(() => import('./components/MoneyReceiptForm'));
const BankDepositG4Form = React.lazy(() => import('./components/BankDepositG4Form'));
const NotesForm = React.lazy(() => import('./components/NotesForm'));
const CashForm = React.lazy(() => import('./components/CashForm'));
const EmployeeClosingForm = React.lazy(() => import('./components/EmployeeClosingForm'));
const EmployeeCashClosingForm = React.lazy(() => import('./components/EmployeeCashClosingForm'));
const FinalDailyAmountForm = React.lazy(() => import('./components/FinalDailyAmountForm'));
const DuplicateForm = React.lazy(() => import('./components/DuplicateForm'));
const DailyFundForm = React.lazy(() => import('./components/DailyFundForm'));
const UniversalAnalyzer = React.lazy(() => import('./components/UniversalAnalyzer'));
const NewsCenter = React.lazy(() => import('./components/NewsCenter'));
const SystemBaseline = React.lazy(() => import('./components/SystemBaseline'));
const SmartEmailGenerator = React.lazy(() => import('./components/SmartEmailGenerator'));
const SystemSettingsComponent = React.lazy(() => import('./components/SystemSettings'));
const TeamHub = React.lazy(() => import('./components/TeamHub'));
const ProfessionalDocEditor = React.lazy(() => import('./components/ProfessionalDocEditor'));
const AgentCommandCenter = React.lazy(() => import('./components/AgentCommandCenter'));
const EmployeeAppraisal = React.lazy(() => import('./components/EmployeeAppraisal'));
const HRModule = React.lazy(() => import('./components/HRModule'));
const CentralArchiveHub = React.lazy(() => import('./components/CentralArchiveHub').then(m => ({ default: m.CentralArchiveHub })));
const FaceAttendance = React.lazy(() => import('./components/FaceAttendance'));

const adjustColor = (color: string, amount: number) => {
    try {
        return '#' + color.replace(/^#/, '').replace(/../g, c => ('0'+Math.min(255, Math.max(0, parseInt(c, 16) + amount)).toString(16)).substr(-2));
    } catch {
        return color;
    }
}

const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center h-full w-full min-h-[400px] text-slate-400">
    <Loader2 size={48} className="animate-spin text-indigo-500 mb-4" />
    <p className="font-bold text-sm">جاري تحميل الوحدة...</p>
  </div>
);

const TabRenderer: React.FC = () => {
    const activeTab = useAppStore(state => state.activeTab);
    const lang = useAppStore(state => state.lang);
    const user = useAppStore(state => state.user);
    const allEmployees = useAppStore(state => state.allEmployees);
    const systemSettings = useAppStore(state => state.systemSettings);
    const records = useAppStore(state => state.records);
    const annualLeaves = useAppStore(state => state.annualLeaves);
    const dateRange = useAppStore(state => state.dateRange);
    const setDateRange = useAppStore(state => state.setDateRange);
    const initialFormData = useAppStore(state => state.initialFormData);

    if (!user) return null;

    const props = {
        lang, user, employees: allEmployees, systemSettings, records, 
        annualLeaves, dateRange, setDateRange,
        initialData: initialFormData,
        onUpdateRecord: useAppStore.getState().handleUpdateRecord,
        onDeleteRecord: useAppStore.getState().handleDeleteRecord,
        onAddEmployee: useAppStore.getState().handleAddEmployee,
        onEditEmployee: useAppStore.getState().handleEditEmployee,
        onRemoveEmployee: useAppStore.getState().handleRemoveEmployee,
        onSaveDocument: useAppStore.getState().handleSaveDocument,
        onClearRecords: useAppStore.getState().handleClearRecords,
        onClearEmployees: useAppStore.getState().handleClearEmployees,
        handleUpdateSettings: useAppStore.getState().handleUpdateSettings,
        setActiveTab: useAppStore.getState().setActiveTab
    };

    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'faceAttendance': return <FaceAttendance />;
      case 'teamHub': return <TeamHub />;
      case 'hrModule': return <HRModule {...props} />;
      case 'attendance': return <AttendanceManager {...props} />;
      case 'attendanceAnalyzer': return <AttendanceAnalyzer />;
      case 'employees': return <EmployeeList {...props} />;
      case 'monthlyShift': return <MonthlyShiftSchedule {...props} />;
      case 'safeManagement': return <SafeManagement {...props} />;
      case 'excessCustody': return <ExcessCustody {...props} />;
      case 'centralArchive': return <CentralArchiveHub />;
      case 'archive': return <DocumentArchive />;
      case 'systemSettings': return <SystemSettingsComponent settings={systemSettings} onUpdate={props.handleUpdateSettings} lang={lang} />;
      case 'systemBaseline': return <SystemBaseline {...props} />;
      case 'smartAuditor': return <SmartAuditor {...props} />;
      case 'auditLogs': return <AuditLog />;
      case 'insights': return <AIReport />;
      case 'agentConsole': return <AgentCommandCenter />;
      case 'casualLeave': return <CasualLeaveForm {...props} />;
      case 'annualLeave': return <AnnualLeaveForm {...props} />;
      case 'workResumption': return <WorkResumptionForm {...props} />;
      case 'paymentVoucher': return <PaymentVoucherForm {...props} />;
      case 'billsDue': return <BillsDueForm {...props} />;
      case 'overtimeForm': return <OvertimeForm {...props} />;
      case 'overtimeHours': return <OvertimeHoursForm {...props} employees={allEmployees} lang={lang} systemSettings={systemSettings} user={user!} onSaveDocument={props.onSaveDocument} initialData={initialFormData} />;
      case 'monthlyReport': return <MonthlyReportForm {...props} employees={allEmployees} records={records} annualLeaves={annualLeaves} lang={lang} dateRange={dateRange} systemSettings={systemSettings} onSaveDocument={props.onSaveDocument} initialData={initialFormData} />;
      case 'dailyClosingDemo': return <DailyClosingDemo {...props} />;
      case 'dailyClosingForm': return <DailyClosingForm {...props} />;
      case 'moneyReceipt': return <MoneyReceiptForm {...props} />;
      case 'bankDepositG4': return <BankDepositG4Form {...props} />;
      case 'notesForm': return <NotesForm {...props} />;
      case 'cashForm': return <CashForm />;
      case 'employeeClosing': return <EmployeeClosingForm {...props} />;
      case 'employeeCashClosing': return <EmployeeCashClosingForm {...props} />;
      case 'finalDailyAmount': return <FinalDailyAmountForm {...props} />;
      case 'duplicateForm': return <DuplicateForm {...props} />;
      case 'dailyFund': return <DailyFundForm {...props} />;
      case 'universalAnalyzer': return <UniversalAnalyzer />;
      case 'newsCenter': return <NewsCenter />;
      case 'excelAnalysis': return <ExcelAnalysis {...props} />;
      case 'wordAnalysis': return <WordAnalysis />;
      case 'employeePerformance': return <EmployeePerformance lang={lang} systemSettings={systemSettings} user={user!} onNavigate={props.setActiveTab} />;
      case 'employeeAppraisal': return <EmployeeAppraisal employees={allEmployees} lang={lang} systemSettings={systemSettings} />;
      case 'credentialForm': return <CredentialForm />;
      case 'emailGenerator': return <SmartEmailGenerator />;
      case 'profDocEditor': return <ProfessionalDocEditor />;
      default: return <Dashboard />;
    }
};

const AppContent: React.FC = () => {
    const user = useAppStore(state => state.user);
    const loading = useAppStore(state => state.loading);
    const lang = useAppStore(state => state.lang);
    const setLang = useAppStore(state => state.setLang);
    const darkMode = useAppStore(state => state.darkMode);
    const toggleDarkMode = useAppStore(state => state.toggleDarkMode);
    const initAuthListener = useAppStore(state => state.initAuthListener);
    const initDataListeners = useAppStore(state => state.initDataListeners);
    const systemSettings = useAppStore(state => state.systemSettings);

    const isRTL = lang === 'ar';
    const listenersRef = useRef(false);

    useEffect(() => {
        const unsubAuth = initAuthListener();
        return () => unsubAuth();
    }, [initAuthListener]);

    useEffect(() => {
        if (!user?.uid || listenersRef.current) return;
        listenersRef.current = true;
        const unsubData = initDataListeners();
        return () => {
            unsubData();
            listenersRef.current = false;
        };
    }, [user?.uid, initDataListeners]);

    useEffect(() => {
        const root = document.documentElement;
        if (systemSettings.globalFontScale) root.style.setProperty('--app-font-scale', String(systemSettings.globalFontScale));
        if (systemSettings.fontFamily) root.style.setProperty('--app-font-family', systemSettings.fontFamily);
        if (systemSettings.primaryColor) {
            root.style.setProperty('--app-primary', systemSettings.primaryColor);
            root.style.setProperty('--app-primary-hover', adjustColor(systemSettings.primaryColor, -20));
        }
    }, [systemSettings]);

    useEffect(() => {
        if (darkMode) document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
    }, [darkMode]);

    if (loading) return null;
    if (!user) return <Login />;

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 font-cairo transition-colors duration-300" dir={isRTL ? 'rtl' : 'ltr'}>
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 z-20 print:hidden shadow-sm">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-black uppercase transition-all hover:bg-slate-200 dark:hover:bg-slate-700">{lang === 'ar' ? 'English' : 'العربية'}</button>
                        <button onClick={toggleDarkMode} className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-amber-400 rounded-lg transition-all hover:scale-110 active:scale-95 shadow-sm">{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex flex-col items-end">
                            <span className="text-xs font-black text-slate-800 dark:text-white uppercase">{user?.displayName}</span>
                            <span className={`text-[9px] font-bold uppercase tracking-tighter ${user.isOfflineMode ? 'text-amber-500' : 'text-emerald-500 animate-pulse'}`}>{user.isOfflineMode ? 'Preview Mode' : 'Cloud Active'}</span>
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
                    <Suspense fallback={<LoadingFallback />}>
                        <TabRenderer />
                    </Suspense>
                </main>
            </div>
            <FloatingAICopilot />
        </div>
    );
};

const App: React.FC = () => (
    <ErrorBoundary><ToastProvider><AppContent /></ToastProvider></ErrorBoundary>
);

export default App;
