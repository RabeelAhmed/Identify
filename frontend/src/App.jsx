import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RegisterStudent from './pages/RegisterStudent';
import LiveAttendance from './pages/LiveAttendance';
import Reports from './pages/Reports';
import AdminDashboard from './pages/AdminDashboard';
import UnknownFaces from './pages/UnknownFaces';
import SystemSettings from './pages/SystemSettings';
import AuditLogs from './pages/AuditLogs';

import { useTheme } from './hooks/useTheme';

import { ToastProvider } from './components/ui/Toast/ToastProvider';

function App() {
  useTheme(); // Initialize theme on app load

  return (
    <ToastProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<RegisterStudent />} />
            <Route path="attendance" element={<LiveAttendance />} />
            <Route path="reports" element={<Reports />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="unknown-faces" element={<UnknownFaces />} />
            <Route path="settings" element={<SystemSettings />} />
            <Route path="audit-logs" element={<AuditLogs />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
