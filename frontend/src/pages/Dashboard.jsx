import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [stats, setStats] = useState({ present: 0, totalStudents: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [todayRes, studentsRes] = await Promise.all([
          axiosClient.get('/attendance/today'),
          axiosClient.get('/students')
        ]);
        
        setStats({
          present: todayRes.data.length,
          totalStudents: studentsRes.data.length
        });
      } catch (error) {
        console.error('Error fetching dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const chartData = {
    labels: ['Today'],
    datasets: [
      {
        label: 'Present Students',
        data: [stats.present],
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
        borderRadius: 8,
      },
      {
        label: 'Absent Students',
        data: [Math.max(0, stats.totalStudents - stats.present)],
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderRadius: 8,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
      title: { display: true, text: 'Daily Attendance Status' },
    },
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-center justify-center space-y-2 hover:shadow-md transition">
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">Total Students</p>
          <h3 className="text-4xl font-bold text-gray-800 dark:text-gray-100">{loading ? '...' : stats.totalStudents}</h3>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-center justify-center space-y-2 hover:shadow-md transition">
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">Present Today</p>
          <h3 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">{loading ? '...' : stats.present}</h3>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-center justify-center space-y-2 hover:shadow-md transition">
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium uppercase tracking-wider">Attendance Rate</p>
          <h3 className="text-4xl font-bold text-green-500 dark:text-green-400">
            {loading ? '...' : (stats.totalStudents ? Math.round((stats.present / stats.totalStudents) * 100) : 0)}%
          </h3>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
        <div className="h-80 w-full max-w-3xl mx-auto">
          {loading ? (
            <div className="h-full flex items-center justify-center"><p className="text-gray-400">Loading chart...</p></div>
          ) : (
            <Bar data={chartData} options={chartOptions} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
