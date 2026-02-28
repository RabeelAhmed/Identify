import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import axiosClient from '../api/axiosClient';
import { CameraIcon, XMarkIcon, PhotoIcon } from '@heroicons/react/24/outline';

const RegisterStudent = () => {
  const webcamRef = useRef(null);
  const [formData, setFormData] = useState({ name: '', rollNo: '', className: '' });
  const [images, setImages] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const capture = useCallback(() => {
    if (images.length >= 10) return;
    const imageSrc = webcamRef.current.getScreenshot();
    setImages(prev => [...prev, imageSrc]);
  }, [webcamRef, images]);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => {
          if (prev.length >= 10) return prev;
          return [...prev, reader.result];
        });
      };
      reader.readAsDataURL(file);
    });
    
    e.target.value = null; // Reset input
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length < 5) {
      setMessage('Please capture at least 5 images for better accuracy.');
      return;
    }
    setLoading(true);
    setMessage('');

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('rollNo', formData.rollNo);
    submitData.append('className', formData.className);

    images.forEach((img, i) => {
      submitData.append('images', dataURLtoFile(img, `face_${i}.jpg`));
    });

    try {
      await axiosClient.post('/students/register', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('Student registered successfully!');
      setFormData({ name: '', rollNo: '', className: '' });
      setImages([]);
      setIsCapturing(false);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to register student');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 max-w-5xl mx-auto transition-colors">
      <div className="mb-8 border-b border-gray-200 dark:border-slate-700 pb-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Register New Student</h2>
        <p className="text-gray-500 dark:text-gray-400">Capture face samples to train the AI model.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl mb-6 ${message.includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Form and Preview */}
        <div className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <input 
                required type="text" 
                className="w-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Roll Number</label>
                <input 
                  required type="text"
                  className="w-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                  value={formData.rollNo} onChange={e => setFormData({...formData, rollNo: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class</label>
                <input 
                  required type="text"
                  className="w-full border border-gray-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
                  value={formData.className} onChange={e => setFormData({...formData, className: e.target.value})}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-slate-700 mt-6">
              <button 
                type="submit" 
                disabled={loading || images.length < 5}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-lg shadow-md transition disabled:opacity-50 flex justify-center"
              >
                {loading ? 'Processing & Training AI...' : 'Register Student'}
              </button>
            </div>
          </form>

          {/* Image Previews */}
          {images.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Captured Samples ({images.length}/10) - Need at least 5</h4>
              <div className="grid grid-cols-5 gap-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-md overflow-hidden border border-gray-200 dark:border-slate-600 group">
                    <img src={img} alt={`sample-${idx}`} className="object-cover w-full h-full" />
                    <button 
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                    >
                      <XMarkIcon className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Camera Section */}
        <div className="bg-gray-50 dark:bg-slate-900/50 rounded-2xl p-6 border border-gray-200 dark:border-slate-700 flex flex-col justify-center items-center text-center h-min transition-colors">
          {isCapturing ? (
            <div className="w-full">
              <div className="rounded-xl overflow-hidden shadow-sm bg-black aspect-video relative">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full object-cover"
                />
              </div>
              <div className="mt-6 flex justify-between items-center">
                <button 
                  type="button"
                  onClick={() => setIsCapturing(false)}
                  className="px-4 py-2 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition font-medium text-sm whitespace-nowrap"
                >
                  Turn Off Camera
                </button>
                <div className="flex space-x-2 overflow-x-auto">
                  <label className="flex items-center space-x-2 px-4 sm:px-6 py-2 bg-teal-600 text-white rounded-full hover:bg-teal-700 transition shadow-md cursor-pointer whitespace-nowrap">
                    <PhotoIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Upload</span>
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleFileUpload}
                    />
                  </label>
                  <button 
                    type="button"
                    onClick={capture}
                    disabled={images.length >= 10}
                    className="flex items-center space-x-2 px-4 sm:px-6 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition shadow-md disabled:bg-indigo-400 whitespace-nowrap"
                  >
                    <CameraIcon className="w-5 h-5" />
                    <span className="hidden sm:inline">Capture</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12">
              <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-500 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <CameraIcon className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 dark:text-gray-100 mb-2">Webcam is Inactive</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-xs mx-auto">
                Turn on your camera to capture multiple angles, or upload existing photos of the student's face for AI training.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button 
                  type="button"
                  onClick={() => setIsCapturing(true)}
                  className="px-6 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition font-medium shadow-sm flex items-center"
                >
                  <CameraIcon className="w-5 h-5 mr-2" />
                  Start Camera
                </button>
                <label className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium shadow-sm cursor-pointer flex items-center">
                  <PhotoIcon className="w-5 h-5 mr-2" />
                  <span>Upload Photos</span>
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterStudent;
