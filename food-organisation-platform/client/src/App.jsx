import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Providers
import { NotificationProvider, useNotification } from './contexts/NotificationContext';
import { LocationProvider } from './contexts/LocationContext';
import { UIProvider, useUI } from './contexts/UIContext';
import { UserProvider, useUser } from './contexts/UserContext';
import { DataProvider } from './contexts/DataContext';

// Components
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import StatsDashboard from './components/StatsDashboard';
import Leaderboard from './components/Leaderboard';
import USSDModal from './components/Modals/USSDModal';
import GuideModal from './components/Modals/GuideModal';
import SafetyModal from './components/Modals/SafetyModal';

// Pages
import Feed from './pages/Feed';
import Donate from './pages/Donate';
import History from './pages/History';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import AdminDashboard from './pages/AdminDashboard';

// Utils
import { fixLeafletIcons } from './utils/mapSetup';

// Fix Icons
fixLeafletIcons();

const AppContent = () => {
    const { user, loading } = useUser();
    const { currentBodyStyle, showHelp, setShowHelp, showTerms, setShowTerms, showPrivacy, setShowPrivacy } = useUI();
    const { showNotifDropdown, setShowNotifDropdown } = useNotification();
    const location = useLocation();

    // Close dropdowns on route change
    useEffect(() => {
        setShowNotifDropdown(false);
    }, [location.pathname, setShowNotifDropdown]);

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>Loading...</div>;

    if (!user.id) {
        return (
            <div style={currentBodyStyle}>
                <div style={{ maxWidth: '500px', margin: '0 auto', padding: '20px' }}>
                    <h1 style={{ textAlign: 'center', color: '#2c3e50' }}>♻️ FoodConnect</h1>
                    <Auth />
                </div>
            </div>
        );
    }

    return (
        <div style={{ ...currentBodyStyle, paddingBottom: '80px' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '15px' }}>
                <header>
                    <h1 style={{ textAlign: 'center', margin: '10px 0', color: currentBodyStyle.color || '#2c3e50', fontSize: '1.8em' }}>
                        ♻️ FoodConnect
                    </h1>
                    <Navbar />
                </header>

                {/* Show Stats and Leaderboard only on Feed page for cleaner look, or keep them accessible? 
                    Original app showed them always or conditionally. 
                    Let's show Stats on Feed and Profile? 
                    Actually, let's keep Stats on Feed only or Top level. 
                    Let's put StatsDashboard above Routes so it's always visible or just on dashboard.
                    For now, I'll put it on the Feed page directly? 
                    Wait, I didn't put it in Feed.jsx.
                    I'll put it here.
                */}

                {location.pathname === '/feed' && <StatsDashboard />}

                <div style={{ marginTop: '20px' }}>
                    <Routes>
                        <Route path="/" element={<Navigate to="/feed" />} />
                        <Route path="/feed" element={<>
                            <Feed />
                            <div style={{ marginTop: '20px' }}><Leaderboard /></div>
                        </>} />
                        <Route path="/donate" element={<Donate />} />
                        <Route path="/history" element={<History />} />
                        <Route path="/saved" element={<Favorites />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/admin" element={user.role === 'Admin' ? <AdminDashboard /> : <Navigate to="/feed" />} />
                        <Route path="*" element={<Navigate to="/feed" />} />
                    </Routes>
                </div>

                <BottomNav />

                {/* Global Modals */}
                {showHelp && <GuideModal onClose={() => setShowHelp(false)} />}
                {/* Add USSD Button or Modal somewhere if needed. Maybe in Settings/Navbar via UIContext? */}
            </div>
        </div>
    );
};

const App = () => {
    return (
        <NotificationProvider>
            <LocationProvider>
                <UIProvider>
                    <UserProvider>
                        <DataProvider>
                            <Router>
                                <AppContent />
                            </Router>
                        </DataProvider>
                    </UserProvider>
                </UIProvider>
            </LocationProvider>
        </NotificationProvider>
    );
};

export default App;