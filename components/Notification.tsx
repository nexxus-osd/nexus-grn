import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'info';

export interface NotificationItem {
  id: string;
  message: string;
  type: NotificationType;
}

interface NotificationToastProps {
  notification: NotificationItem;
  onClose: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(notification.id), 5000);
    return () => clearTimeout(timer);
  }, [notification.id, onClose]);

  const styles = {
    success: 'bg-emerald-500 text-white shadow-emerald-500/20',
    error: 'bg-rose-500 text-white shadow-rose-500/20',
    info: 'bg-indigo-600 text-white shadow-indigo-600/20'
  };

  const icons = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info
  };

  const Icon = icons[notification.type];

  return (
    <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl ${styles[notification.type]} animate-in slide-in-from-right-full fade-in duration-300 pointer-events-auto min-w-[320px]`}>
      <div className="p-2 bg-white/10 rounded-xl">
        <Icon size={20} />
      </div>
      <div className="flex-1">
         <h4 className="text-[9px] font-black uppercase tracking-widest opacity-75 mb-0.5">Nexus Notification</h4>
         <p className="text-xs font-bold leading-tight">{notification.message}</p>
      </div>
      <button onClick={() => onClose(notification.id)} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"><X size={14}/></button>
    </div>
  );
};

export const NotificationContainer: React.FC<{ notifications: NotificationItem[], onClose: (id: string) => void }> = ({ notifications, onClose }) => {
  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
      {notifications.map(n => (
        <NotificationToast key={n.id} notification={n} onClose={onClose} />
      ))}
    </div>
  );
};
