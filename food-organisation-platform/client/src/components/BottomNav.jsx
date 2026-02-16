import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';
import { useUI } from '../contexts/UIContext';

const BottomNav = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useUser();
    const { t, highContrast } = useUI();

    const tabs = [
        { id: 'feed', icon: '🏠', label: t.feed, path: '/feed' },
        { id: 'donate', icon: '🍲', label: t.donate, path: '/donate', role: 'Donor' },
        { id: 'history', icon: '📜', label: t.history, path: '/history', role: 'Donor' }, // And Volunteer/NGO?
        { id: 'saved', icon: '❤️', label: t.saved, path: '/saved' },
        { id: 'profile', icon: '👤', label: t.profile, path: '/profile' },
    ];

    if (user.role === 'Admin') {
        tabs.push({ id: 'admin', icon: '🛡️', label: 'Admin', path: '/admin' });
    }

    // Filter tabs based on role if needed (e.g. Donate only for Donors usually, but maybe everyone can see the page)
    // The Donate page handles role checks for posting.

    const activeTabStyle = { color: '#3498db', fontWeight: 'bold' };
    const inactiveTabStyle = { color: '#777' };

    return (
        <div style={{
            position: 'fixed', bottom: 0, left: 0, width: '100%',
            background: highContrast ? '#000' : 'white',
            borderTop: '1px solid #ccc',
            display: 'flex', justifyContent: 'space-around',
            padding: '10px 0', zIndex: 1000,
            boxShadow: '0 -2px 10px rgba(0,0,0,0.1)'
        }}>
            {tabs.map(tab => (
                <div
                    key={tab.id}
                    onClick={() => navigate(tab.path)}
                    style={{
                        cursor: 'pointer', textAlign: 'center', flex: 1,
                        ...(location.pathname.startsWith(tab.path) ? activeTabStyle : inactiveTabStyle)
                    }}
                >
                    <div style={{ fontSize: '1.5em', marginBottom: '2px' }}>{tab.icon}</div>
                    <div style={{ fontSize: '0.7em', textTransform: 'uppercase' }}>{tab.label}</div>
                </div>
            ))}
        </div>
    );
};

export default BottomNav;
