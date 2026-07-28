import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';

const Toast = () => {
  const { notification } = useContext(AppContext);

  if (!notification) return null;

  const { message, type } = notification;

  const typeStyles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-800/30 dark:text-emerald-300',
    error: 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-800/30 dark:text-rose-300',
    warning: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/30 dark:border-amber-800/30 dark:text-amber-300',
    info: 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/30 dark:border-indigo-800/30 dark:text-indigo-300'
  };

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    error: <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    info: <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
  };

  return (
    <div className="fixed z-50 flex items-center w-full max-w-sm gap-3 p-4 border rounded-xl shadow-xl bottom-5 right-5 glass-card animate-float">
      <div className={`flex items-center justify-center p-2 rounded-lg ${typeStyles[type] || typeStyles.info}`}>
        {icons[type] || icons.info}
      </div>
      <div className="flex-1 text-sm font-medium">{message}</div>
    </div>
  );
};

export default Toast;
