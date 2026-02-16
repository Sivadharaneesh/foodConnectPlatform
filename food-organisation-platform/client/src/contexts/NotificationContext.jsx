import React, { createContext, useState, useContext, useCallback } from 'react';

const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
    const [toast, setToast] = useState(null);
    const [appNotifications, setAppNotifications] = useState([]);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);

    const showToast = useCallback((msg, type = 'success') => {
        setToast({ msg, type });
        setAppNotifications(prev => [{ msg, time: new Date() }, ...prev]);
        setTimeout(() => setToast(null), 3000);
    }, []);

    return (
        <NotificationContext.Provider value={{
            toast,
            showToast,
            appNotifications,
            showNotifDropdown,
            setShowNotifDropdown,
            setAppNotifications
        }}>
            {children}
            {/* Render Toast here or in App structure. 
                If we render here, it wraps children. 
                Let's return just logic if we want flexibility, 
                but usually Provider renders the global toast. 
            */}
        </NotificationContext.Provider>
    );
};
