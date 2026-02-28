import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { Activity } from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axiosClient.get('/analytics/audit-logs');
      setLogs(res.data);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading logs...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex items-center gap-3">
        <Activity className="w-8 h-8 text-indigo-500" />
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">System Audit Logs</h1>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">Timestamp</th>
                <th className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">User</th>
                <th className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">Role</th>
                <th className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">Action</th>
                <th className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-200">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-6 py-4 whitespace-nowrap text-xs">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">
                    {log.userId?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium 
                      ${log.userId?.role === 'Admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30'}
                    `}>
                      {log.userId?.role || 'Deleted User'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{log.action}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap overflow-hidden text-ellipsis max-w-xs text-slate-500">
                     {log.details}
                  </td>
                </tr>
              ))}
              
              {logs.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                    No activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;
