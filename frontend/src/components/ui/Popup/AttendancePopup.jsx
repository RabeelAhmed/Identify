import React, { useEffect } from 'react';
import styles from './AttendancePopup.module.css';

export const AttendancePopup = ({ candidateName, onDismiss }) => {
  
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 4000); 
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className={styles.popupWrapper}>
      <div className={styles.popup} role="status" aria-live="polite">
        <div className={styles.iconMatch}>
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <div className={styles.details}>
          <span className={styles.title}>Attendance Marked</span>
          <span className={styles.desc}><strong>{candidateName}</strong> is present.</span>
        </div>
        <button className={styles.closeBtn} onClick={onDismiss} aria-label="Dismiss">✕</button>
      </div>
    </div>
  );
};
