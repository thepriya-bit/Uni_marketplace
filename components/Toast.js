'use client';
import { useState, useEffect, useCallback } from 'react';

let toastId = 0;
const listeners = new Set();

export function toast(message, type = 'info') {
  const id = ++toastId;
  listeners.forEach(fn => fn({ id, message, type }));
  setTimeout(() => listeners.forEach(fn => fn({ id, remove: true })), 3500);
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (t) => {
      if (t.remove) {
        setToasts(prev => prev.filter(x => x.id !== t.id));
      } else {
        setToasts(prev => [...prev, t]);
      }
    };
    listeners.add(handler);
    return () => listeners.delete(handler);
  }, []);

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {icons[t.type]} {t.message}
        </div>
      ))}
    </div>
  );
}
