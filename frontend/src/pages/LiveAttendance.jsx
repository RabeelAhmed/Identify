import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import axiosClient from '../api/axiosClient';
import { AttendancePopup } from '../components/ui/Popup/AttendancePopup';
import { Scan } from 'lucide-react';

const LiveAttendance = () => {
  const webcamRef = useRef(null);
  const timerRef = useRef(null);
  const [isLive, setIsLive] = useState(false);
  const [logs, setLogs] = useState([]);
  const [popupCandidate, setPopupCandidate] = useState(null);

  const addLog = (msg, type) => {
    setLogs(prev => [{ time: new Date().toLocaleTimeString(), msg, type }, ...prev].slice(0, 10));
  };

  const dataURLtoFile = (dataurl, filename) => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const processFrame = useCallback(async () => {
    if (!webcamRef.current) return;
    
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    const file = dataURLtoFile(imageSrc, 'frame.jpg');
    const formData = new FormData();
    formData.append('frame', file);

    try {
      const { data } = await axiosClient.post('/attendance/mark', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (data.newAttendances && data.newAttendances.length > 0) {
        const newAtt = data.newAttendances[0];
        
        if (newAtt.name === 'Unknown') {
           addLog(`Unknown Face Detected`, 'error');
           setIsLive(false);
        } else {
           addLog(`Attendance marked: ${newAtt.name}`, 'success');
           setPopupCandidate(newAtt.name || newAtt.studentId);
           setIsLive(false);
        }
        
      } else if (data.recognizedFaces && data.recognizedFaces.some(f => f.student_id !== 'unknown')) {
        addLog(`Face recognized (already marked)`, 'info');
        setIsLive(false);
      }

    } catch (error) {
      console.error(error);
      addLog(error.response?.data?.message || 'Processing failed', 'error');
    }
  }, [webcamRef]);

  useEffect(() => {
    if (isLive) {
      timerRef.current = setInterval(processFrame, 3000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    
    return () => clearInterval(timerRef.current);
  }, [isLive, processFrame]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
      {popupCandidate && (
        <AttendancePopup 
          candidateName={popupCandidate} 
          onDismiss={() => setPopupCandidate(null)} 
        />
      )}

      {/* Camera View */}
      <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-3">
            Scanner
            {isLive && (
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
          </h2>
          <div className="flex gap-4 items-center">
            <button 
              onClick={() => setIsLive(!isLive)}
              className={`px-6 py-2 rounded-full text-white font-medium transition ${
                isLive ? 'bg-red-500 hover:bg-red-600' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {isLive ? 'Stop Camera' : 'Start Camera'}
            </button>
          </div>
        </div>

        <div className="flex-1 rounded-xl overflow-hidden bg-black relative flex items-center justify-center min-h-[400px]">
          {isLive ? (
            <>
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover"
                videoConstraints={{ facingMode: "user" }}
              />
              {/* Overlays */}
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                 {/* Bounding Box Frame */}
                 <div className="w-64 h-64 border-2 border-indigo-500/50 rounded-lg relative overflow-hidden">
                    {/* Scanner line animation */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-transparent to-indigo-500/20 shadow-[0_4px_10px_rgba(99,102,241,0.5)] animate-scan"></div>
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-indigo-400"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-indigo-400"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-indigo-400"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-indigo-400"></div>
                 </div>
              </div>
            </>
          ) : (
            <div className="text-center">
              <Scan size={48} className="mx-auto text-slate-400 mb-4 opacity-50" />
              <p className="text-slate-400 dark:text-slate-500">Camera is resting. Click "Start Camera" to begin scanning.</p>
            </div>
          )}
        </div>
      </div>

      {/* Activity Log */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex flex-col max-h-[600px]">
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 border-b border-gray-200 dark:border-slate-700 pb-2">Event Logs</h3>
        
        <div className="flex-1 overflow-y-auto space-y-3">
          {logs.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center italic mt-10">No events...</p>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className={`p-3 rounded-lg border text-sm flex gap-3 ${
                log.type === 'success' ? 'bg-green-50 dark:bg-green-900/30 border-green-100 dark:border-green-800 text-green-800 dark:text-green-300' 
                : log.type === 'error' ? 'bg-red-50 dark:bg-red-900/30 border-red-100 dark:border-red-800 text-red-800 dark:text-red-300'
                : 'bg-blue-50 dark:bg-blue-900/30 border-blue-100 dark:border-blue-800 text-blue-800 dark:text-blue-300'
              }`}>
                <span className="text-xs opacity-75 shrink-0 mt-0.5">{log.time}</span>
                <div className="flex-1 font-medium">{log.msg}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveAttendance;
