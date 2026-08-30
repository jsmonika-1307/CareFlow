import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { useRole } from './context/RoleContext';

import Auth from './pages/Auth';
import { PatientOverview } from './pages/patient/PatientOverview';
import { PatientIntake } from './pages/patient/PatientIntake';
import { PatientPrescriptions } from './pages/patient/PatientPrescriptions';
import { PatientHealthStory } from './pages/patient/PatientHealthStory';
import { MedicalHistory } from './pages/patient/MedicalHistory';
import { MyReports } from './pages/patient/MyReports';
import { MyAppointments } from './pages/patient/MyAppointments';
import { MyDoctors } from './pages/patient/MyDoctors';
import { MyHospitals } from './pages/patient/MyHospitals';
import { PatientNotifications } from './pages/patient/PatientNotifications';

import { AssistantDashboard } from './pages/assistant/AssistantDashboard';
import { AssistantPatients } from './pages/assistant/AssistantPatients';
import { AssistantQueue } from './pages/assistant/AssistantQueue';
import { AssistantAppointments } from './pages/assistant/AssistantAppointments';
import { AssistantIntakeMonitor } from './pages/assistant/AssistantIntakeMonitor';
import { AssistantDocuments } from './pages/assistant/AssistantDocuments';
import { AssistantPriorityAlerts } from './pages/assistant/AssistantPriorityAlerts';

import { DoctorDashboard } from './pages/doctor/DoctorDashboard';
import { DoctorClinicalWorkspace } from './pages/doctor/DoctorClinicalWorkspace';
import { DoctorPatients } from './pages/doctor/DoctorPatients';
import { DoctorQueue } from './pages/doctor/DoctorQueue';
import { DoctorPatientStories } from './pages/doctor/DoctorPatientStories';
import { DoctorAIInsights } from './pages/doctor/DoctorAIInsights';
import { DoctorReports } from './pages/doctor/DoctorReports';
import { DoctorPrescriptions } from './pages/doctor/DoctorPrescriptions';
import { DoctorAppointments } from './pages/doctor/DoctorAppointments';

import { AuditTrail } from './pages/AuditTrail';
import { Settings } from './pages/Settings';

import './styles/global.css';
import './styles/sidebar.css';
import './styles/topbar.css';
import './styles/pages/dashboard.css';
import './styles/pages/newcase.css';
import './styles/pages/evidence.css';
import './styles/pages/audit.css';
import './styles/pages/settings.css';

const Layout = ({ children }) => {
  const location = useLocation();
  const { role, isAuthenticated } = useRole();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  // Do not wrap Auth Portal with Sidebar/Topbar layout
  if (!isAuthenticated && location.pathname === '/') {
    return <>{children}</>;
  }

  const getHeaderTitles = () => {
    if (role === 'patient') {
      switch (location.pathname) {
        case '/patient':
        case '/patient/overview':
          return { title: 'Patient Health Portal', subtitle: 'Overview, appointment status & quick actions' };
        case '/patient/intake':
          return { title: 'AI Health Intake', subtitle: 'Conversational case-taking & report extraction' };
        case '/patient/health-story':
          return { title: 'My Verified Health Story', subtitle: 'End-to-end evidence timeline from patient voice to doctor record' };
        case '/patient/history':
          return { title: 'Medical History', subtitle: 'Comprehensive history of conditions, surgeries, allergies & medications' };
        case '/patient/reports':
          return { title: 'My Medical Reports', subtitle: 'Diagnostic labs, scan results & AI OCR extraction' };
        case '/patient/prescriptions':
          return { title: 'My Prescriptions', subtitle: 'Real-time doctor-verified prescription records' };
        case '/patient/appointments':
          return { title: 'My Appointments', subtitle: 'Upcoming and past consultation schedule' };
        case '/patient/doctors':
          return { title: 'My Doctors', subtitle: 'Assigned physicians, specialists & care team' };
        case '/patient/hospitals':
          return { title: 'My Hospitals', subtitle: 'Primary and affiliated medical centers' };
        case '/patient/notifications':
          return { title: 'Notifications Center', subtitle: 'Real-time health alerts, appointment reminders & updates' };
        case '/settings':
          return { title: 'Patient Settings & Consent', subtitle: 'Profile, language options, privacy & consent management' };
        default:
          return { title: 'Patient Health Portal', subtitle: 'CareFlow AI Medical Portal' };
      }
    } else if (role === 'assistant') {
      switch (location.pathname) {
        case '/medical-assistant':
        case '/assistant/dashboard':
          return { title: 'Assistant Flow Workspace', subtitle: 'First-Come-First-Serve queue & patient assistance' };
        case '/medical-assistant/queue':
        case '/assistant/queue':
          return { title: 'Patient Queue Management', subtitle: 'Token numbers, arrivals & clinician routing' };
        default:
          return { title: 'Medical Assistant Workspace', subtitle: 'OPD Flow & Patient Assistance' };
      }
    } else {
      switch (location.pathname) {
        case '/doctor':
        case '/doctor/dashboard':
          return { title: 'Clinician Workspace & Patients', subtitle: 'OPD active cases, waiting queue & clinical decisions' };
        case '/doctor/clinical-workspace':
          return { title: 'Evidence Review & Verification Workspace', subtitle: '3-column evidence matching, fact verification & prescription builder' };
        default:
          return { title: 'Doctor Workspace', subtitle: 'Clinical Verification & Verified Records' };
      }
    }
  };

  const { title, subtitle } = getHeaderTitles();

  return (
    <div className="app-container">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Topbar title={title} subtitle={subtitle} onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
};

const RootRedirect = () => {
  const { isAuthenticated, role } = useRole();

  if (!isAuthenticated) {
    return <Auth />;
  }

  if (role === 'patient') return <Navigate to="/patient/overview" replace />;
  if (role === 'assistant') return <Navigate to="/medical-assistant" replace />;
  if (role === 'doctor') return <Navigate to="/doctor" replace />;
  return <Navigate to="/patient/overview" replace />;
};

export const App = () => {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          {/* Root route: Auth Portal if logged out, or Redirect to Role Dashboard */}
          <Route path="/" element={<RootRedirect />} />

          {/* Patient Routes */}
          <Route path="/patient" element={<ProtectedRoute allowedRoles={['patient']}><PatientOverview /></ProtectedRoute>} />
          <Route path="/patient/overview" element={<ProtectedRoute allowedRoles={['patient']}><PatientOverview /></ProtectedRoute>} />
          <Route path="/patient/intake" element={<ProtectedRoute allowedRoles={['patient']}><PatientIntake /></ProtectedRoute>} />
          <Route path="/patient/health-story" element={<ProtectedRoute allowedRoles={['patient']}><PatientHealthStory /></ProtectedRoute>} />
          <Route path="/patient/history" element={<ProtectedRoute allowedRoles={['patient']}><MedicalHistory /></ProtectedRoute>} />
          <Route path="/patient/reports" element={<ProtectedRoute allowedRoles={['patient']}><MyReports /></ProtectedRoute>} />
          <Route path="/patient/prescriptions" element={<ProtectedRoute allowedRoles={['patient']}><PatientPrescriptions /></ProtectedRoute>} />
          <Route path="/patient/appointments" element={<ProtectedRoute allowedRoles={['patient']}><MyAppointments /></ProtectedRoute>} />
          <Route path="/patient/doctors" element={<ProtectedRoute allowedRoles={['patient']}><MyDoctors /></ProtectedRoute>} />
          <Route path="/patient/hospitals" element={<ProtectedRoute allowedRoles={['patient']}><MyHospitals /></ProtectedRoute>} />
          <Route path="/patient/notifications" element={<ProtectedRoute allowedRoles={['patient']}><PatientNotifications /></ProtectedRoute>} />

          {/* Medical Assistant Routes */}
          <Route path="/medical-assistant" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantDashboard /></ProtectedRoute>} />
          <Route path="/medical-assistant/queue" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantQueue /></ProtectedRoute>} />
          <Route path="/medical-assistant/patients" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantPatients /></ProtectedRoute>} />
          <Route path="/medical-assistant/appointments" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantAppointments /></ProtectedRoute>} />
          <Route path="/medical-assistant/add-patient" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantPatients /></ProtectedRoute>} />
          <Route path="/medical-assistant/intake-monitor" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantIntakeMonitor /></ProtectedRoute>} />
          <Route path="/medical-assistant/documents" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantDocuments /></ProtectedRoute>} />
          <Route path="/medical-assistant/priority-alerts" element={<ProtectedRoute allowedRoles={['assistant']}><AssistantPriorityAlerts /></ProtectedRoute>} />
          
          {/* Assistant Compatibility Routes */}
          <Route path="/assistant/dashboard" element={<Navigate to="/medical-assistant" replace />} />
          <Route path="/assistant/queue" element={<Navigate to="/medical-assistant/queue" replace />} />
          <Route path="/assistant/patients" element={<Navigate to="/medical-assistant/patients" replace />} />

          {/* Doctor Routes */}
          <Route path="/doctor" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/doctor/dashboard" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/doctor/patients" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPatients /></ProtectedRoute>} />
          <Route path="/doctor/patients/:patientId" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorClinicalWorkspace /></ProtectedRoute>} />
          <Route path="/doctor/clinical-workspace" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorClinicalWorkspace /></ProtectedRoute>} />
          <Route path="/doctor/queue" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorQueue /></ProtectedRoute>} />
          <Route path="/doctor/patient-stories" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPatientStories /></ProtectedRoute>} />
          <Route path="/doctor/ai-insights" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAIInsights /></ProtectedRoute>} />
          <Route path="/doctor/reports" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorReports /></ProtectedRoute>} />
          <Route path="/doctor/prescriptions" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorPrescriptions /></ProtectedRoute>} />
          <Route path="/doctor/appointments" element={<ProtectedRoute allowedRoles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />

          {/* Shared Routes */}
          <Route path="/audit-trail" element={<ProtectedRoute allowedRoles={['doctor', 'assistant']}><AuditTrail /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute allowedRoles={['patient', 'assistant', 'doctor']}><Settings /></ProtectedRoute>} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
};

export default App;
