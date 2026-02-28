import React from 'react';
import { Outlet, Link, useNavigate, Navigate } from 'react-router-dom';
import { CameraIcon, UsersIcon, ChartBarIcon, ArrowLeftOnRectangleIcon, DocumentTextIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../hooks/useTheme';

const Layout = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-700 dark:bg-indigo-900 text-white flex flex-col shadow-lg transition-colors duration-300">
        <div className="p-6 flex items-center justify-center border-b border-indigo-600">
          <h1 className="text-2xl font-bold tracking-wider">IDentify</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
            <ChartBarIcon className="w-6 h-6" />
            <span>Dashboard</span>
          </Link>
          <Link to="/students" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
            <UsersIcon className="w-6 h-6" />
            <span>Register Student</span>
          </Link>
          <Link to="/attendance" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
            <CameraIcon className="w-6 h-6" />
            <span>Live Attendance</span>
          </Link>
          <Link to="/reports" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
            <DocumentTextIcon className="w-6 h-6" />
            <span>Reports</span>
          </Link>

          {userInfo.role === 'Admin' && (
            <>
              <div className="pt-4 pb-2 px-3 text-xs font-semibold text-indigo-300 uppercase tracking-wider">
                Admin Controls
              </div>
              <Link to="/admin" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
                <ChartBarIcon className="w-6 h-6" />
                <span>Analytics</span>
              </Link>
              <Link to="/unknown-faces" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
                <UsersIcon className="w-6 h-6" />
                <span>Security Alerts</span>
              </Link>
              <Link to="/audit-logs" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
                <DocumentTextIcon className="w-6 h-6" />
                <span>Audit Logs</span>
              </Link>
              <Link to="/settings" className="flex items-center space-x-3 p-3 rounded-lg hover:bg-indigo-600 transition">
                <CameraIcon className="w-6 h-6" />
                <span>System Settings</span>
              </Link>
            </>
          )}
        </nav>
        <div className="p-4 border-t border-indigo-600">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 p-3 w-full rounded-lg hover:bg-indigo-600 transition text-red-200"
          >
            <ArrowLeftOnRectangleIcon className="w-6 h-6" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200 dark:border-slate-700">
          <h2 className="text-3xl font-semibold text-gray-800 dark:text-gray-100">Welcome, {userInfo.name}</h2>
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
            </button>
            <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-100 rounded-full text-sm font-medium">
              {userInfo.role}
            </span>
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
              {userInfo.name.charAt(0)}
            </div>
          </div>
        </header>
        
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
