import React, { useEffect, useState } from 'react';
import styles from './Toast.module.css';

export const Toast = ({ 
  message, 
  type = 'error', 
  duration = 5000, 
  onClose 
}) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => handleClose(), duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(onClose, 300); // Wait for slide-out animation to finish
  };

  return (
    <div
      className={`${styles.toast} ${styles[type]} ${isClosing ? styles.closing : ''}`}
      role="alert"
      aria-live={type === 'error' ? 'assertive' : 'polite'}
    >
      <div className={styles.content}>{message}</div>
      <button 
        aria-label="Close error message" 
        onClick={handleClose} 
        className={styles.closeBtn}
      >
        ×
      </button>
    </div>
  );
};
