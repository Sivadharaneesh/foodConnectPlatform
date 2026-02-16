import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useNotification } from './NotificationContext';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
    const { showToast } = useNotification();

    const [user, setUser] = useState({
        id: null,
        name: '',
        role: '',
        phone: '',
        address: '',
        isVerified: false,
        isTrained: false,
        credits: 0,
        ngoCapacity: { fridge: '', dryStorage: '' },
        notifications: { email: true, sms: false },
        verificationDocument: '',
        servedGroups: 'General',
        isAvailable: false
    });

    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUserData = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const res = await api.get('/auth/me');
            setUser(res.data);
            localStorage.setItem('user_credits', res.data.credits || 0);
            console.log("👤 User data refreshed");
        } catch (err) {
            console.error("Failed to refresh user data", err);
            // Optionally logout if token is invalid
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const savedId = localStorage.getItem('user_id');
        const token = localStorage.getItem('token');

        if (savedId && token) {
            const safeParse = (key) => {
                try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return {}; }
            };

            setUser({
                id: savedId,
                role: localStorage.getItem('user_role'),
                name: localStorage.getItem('user_name'),
                phone: localStorage.getItem('user_phone') || '',
                address: localStorage.getItem('user_address') || '',
                isVerified: localStorage.getItem('user_verified') === 'true',
                isTrained: localStorage.getItem('user_trained') === 'true',
                credits: parseInt(localStorage.getItem('user_credits') || '0'),
                ngoCapacity: safeParse('user_capacity'),
                notifications: safeParse('user_notifs'),
                verificationDocument: localStorage.getItem('user_doc') || '',
                servedGroups: localStorage.getItem('user_servedGroups') || 'General',
                isAvailable: localStorage.getItem('user_available') === 'true'
            });
        }
        fetchUserData();
    }, [fetchUserData]);

    const handleAuthSuccess = (data) => {
        const { user: userData, token } = data;
        setUser(userData);
        localStorage.setItem('token', token);
        localStorage.setItem('user_id', userData.id);
        localStorage.setItem('user_role', userData.role);
        localStorage.setItem('user_name', userData.name);
        localStorage.setItem('user_phone', userData.phone || '');
        localStorage.setItem('user_address', userData.address || '');
        localStorage.setItem('user_verified', userData.isVerified);
        localStorage.setItem('user_trained', userData.isTrained);
        localStorage.setItem('user_credits', userData.credits || 0);
        localStorage.setItem('user_doc', userData.verificationDocument || '');
        localStorage.setItem('user_capacity', JSON.stringify(userData.ngoCapacity || {}));
        localStorage.setItem('user_notifs', JSON.stringify(userData.notifications || {}));
        localStorage.setItem('user_servedGroups', userData.servedGroups || 'General');
    };

    const login = async (email, password) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            handleAuthSuccess(res.data);
            showToast(`✅ Login successful!`);
            return true;
        } catch (err) {
            alert("Login failed. " + (err.response?.data?.msg || ""));
            return false;
        }
    };

    const register = async (userData) => {
        try {
            const res = await api.post('/auth/register', userData);
            handleAuthSuccess(res.data);
            showToast(`✅ Registration successful! Welcome Email Sent.`);
            return true;
        } catch (err) {
            console.error("Registration Error:", err);
            alert("Registration failed: " + (err.response?.data?.msg || err.message));
            return false;
        }
    };

    const logout = () => {
        localStorage.clear();
        setUser({ id: null, name: '', role: '', phone: '', address: '' });
        window.location.reload();
    };

    const updateUserProfile = async (updateData) => {
        try {
            const res = await api.put('/auth/update', updateData);
            const updatedUser = { ...user, ...res.data };
            setUser(updatedUser);
            handleAuthSuccess({ user: updatedUser, token: localStorage.getItem('token') });
            showToast("✅ Profile Updated!");
            return true;
        } catch (err) {
            alert("Error updating profile.");
            return false;
        }
    };

    const fetchAllUsers = async () => {
        try {
            const res = await api.get('/auth/all-users');
            setAllUsers(res.data);
        } catch (err) { console.error("Admin Access Required"); }
    };

    const verifyUser = async (id) => {
        try {
            await api.put(`/auth/verify/${id}`);
            showToast("User Verified!");
            fetchAllUsers();
        } catch (err) {
            console.error("VERIFY ERROR:", err);
            showToast("Failed to verify: " + (err.response?.data?.msg || err.message), "error");
        }
    };

    const trainUser = async () => {
        try {
            await api.put('/auth/train');
            setUser(prev => ({ ...prev, isTrained: true }));
            localStorage.setItem('user_trained', 'true');
        } catch (err) {
            console.error("Training error", err);
        }
    };

    return (
        <UserContext.Provider value={{
            user,
            setUser,
            login,
            register,
            logout,
            updateUserProfile,
            allUsers,
            fetchAllUsers,
            verifyUser,
            trainUser,
            handleAuthSuccess,
            loading,
            fetchUserData
        }}>
            {children}
        </UserContext.Provider>
    );
};
