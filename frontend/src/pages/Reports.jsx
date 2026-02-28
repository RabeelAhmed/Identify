import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const Reports = () => {
  const [monthAttendance, setMonthAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [monthRes, studentsRes] = await Promise.all([
          axiosClient.get('/attendance/month'),
          axiosClient.get('/students'),
        ]);
        setMonthAttendance(monthRes.data);
        setStudents(studentsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute per-student stats
  const studentStats = students.map((s) => {
    const records = monthAttendance.filter((a) => a.studentId?._id === s._id || a.studentId === s._id);
    const present = records.filter((r) => r.status === 'Present').length;
    // Unique days in month attendance so far
    const uniqueDays = new Set(monthAttendance.map((a) => a.date)).size || 1;
    const pct = Math.round((present / uniqueDays) * 100);
    return { ...s, present, uniqueDays, pct };
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Attendance Reports</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Monthly overview – {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-20">Loading reports...</p>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
          <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-700">
            <thead className="bg-gray-50 dark:bg-slate-900/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Roll No</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Class</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Days Present</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Attendance %</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-800 divide-y divide-gray-100 dark:divide-slate-700">
              {studentStats.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-gray-400 dark:text-gray-500 italic">No students registered yet.</td>
                </tr>
              ) : (
                studentStats.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm">
                          {s.name.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-800 dark:text-gray-200">{s.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{s.rollNo}</td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{s.className}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300 font-medium">{s.present} / {s.uniqueDays}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-gray-200 dark:bg-slate-700 rounded-full h-2 max-w-[120px]">
                          <div
                            className={`h-2 rounded-full ${s.pct >= 75 ? 'bg-green-500' : s.pct >= 50 ? 'bg-yellow-400' : 'bg-red-500'}`}
                            style={{ width: `${Math.min(s.pct, 100)}%` }}
                          />
                        </div>
                        <span className={`text-sm font-semibold ${s.pct >= 75 ? 'text-green-600' : s.pct >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {s.pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Reports;
