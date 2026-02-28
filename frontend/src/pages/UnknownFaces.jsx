import React, { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

const UnknownFaces = () => {
  const [faces, setFaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFaces();
  }, []);

  const fetchFaces = async () => {
    try {
      const res = await axiosClient.get('/analytics/unknown-faces');
      setFaces(res.data);
    } catch (error) {
      console.error('Error fetching unknown faces:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading logs...</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Security Alerts: Unknown Faces</h1>
        <p className="text-slate-500 dark:text-slate-400">Total logged: {faces.length}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {faces.map((face) => (
          <div key={face._id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-red-100 dark:border-red-900 overflow-hidden">
            <div className="aspect-square bg-slate-100 dark:bg-slate-900 relative">
              <img 
                src={face.imagePath} 
                alt="Unknown individual" 
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                Unverified
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Logged At</p>
              <p className="text-sm text-slate-800 dark:text-slate-200 font-semibold mb-2">
                {new Date(face.timestamp).toLocaleString()}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                Session ID: {face.sessionId}
              </p>
            </div>
          </div>
        ))}

        {faces.length === 0 && (
          <div className="col-span-full py-20 text-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-medium text-slate-600 dark:text-slate-300">No Unknown Faces Logged</h3>
            <p className="text-slate-400 mt-2">All scanned faces have been successfully identified.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnknownFaces;
