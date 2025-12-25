import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    read: boolean;
    type: 'success' | 'info' | 'warning';
}

const NotificationContext = createContext<{
    notifications: Notification[];
    unreadCount: number;
    pushNotification: (title: string, message: string, type?: 'success' | 'info' | 'warning') => void;
    markAsRead: () => void;
}>({
    notifications: [],
    unreadCount: 0,
    pushNotification: () => {},
    markAsRead: () => {}
});

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentToast, setCurrentToast] = useState<Notification | null>(null);

    const pushNotification = (title: string, message: string, type: 'success' | 'info' | 'warning' = 'info') => {
        const newNotification: Notification = {
            id: Date.now().toString(),
            title,
            message,
            time: "Just now",
            read: false,
            type
        };

        setNotifications(prev => [newNotification, ...prev]);
        setCurrentToast(newNotification);

        // Play a sound
        const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-software-interface-start-2574.mp3');
        audio.volume = 0.5;
        audio.play().catch(e => console.log("Audio play failed (interaction required)"));

        // Hide toast after 4 seconds
        setTimeout(() => {
            setCurrentToast(null);
        }, 4000);
    };

    const markAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, pushNotification, markAsRead }}>
            {children}
            {/* Simulated Mobile Push Notification Toast */}
            {currentToast && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-[100] animate-slide-down">
                    <div className="bg-white/90 dark:bg-surface-dark/95 backdrop-blur-md border border-border-light dark:border-border-dark rounded-2xl shadow-2xl p-4 flex items-start gap-4">
                        <div className={`p-2 rounded-full shrink-0 ${
                            currentToast.type === 'success' ? 'bg-green-100 text-green-600' : 
                            currentToast.type === 'warning' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                            <span className="material-symbols-outlined">
                                {currentToast.type === 'success' ? 'check_circle' : currentToast.type === 'warning' ? 'warning' : 'notifications'}
                            </span>
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-text-main-light dark:text-white text-sm">{currentToast.title}</h4>
                            <p className="text-text-muted-light text-xs mt-0.5 line-clamp-2">{currentToast.message}</p>
                        </div>
                        <span className="text-[10px] text-text-muted-light font-bold">Now</span>
                    </div>
                </div>
            )}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);
