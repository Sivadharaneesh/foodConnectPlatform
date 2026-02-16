import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useUser } from './UserContext';
import { useLocation } from './LocationContext';
import { calculateDistance } from '../utils/helpers';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const { user } = useUser();
    const { location } = useLocation();

    const [listings, setListings] = useState([]);
    const [myListings, setMyListings] = useState([]);
    const [stats, setStats] = useState({ total_donations: 0, meals_saved: 0, co2_saved: 0 });
    const [leaderboard, setLeaderboard] = useState([]);
    const [reportedItems, setReportedItems] = useState([]);

    // Search & Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [filterVeg, setFilterVeg] = useState('All');
    const [sortMethod, setSortMethod] = useState('newest');
    const [recentSearches, setRecentSearches] = useState(JSON.parse(localStorage.getItem('recent_searches') || '[]'));
    const [favorites, setFavorites] = useState(JSON.parse(localStorage.getItem('user_favorites') || '[]'));

    const fetchListings = useCallback(async () => {
        try {
            const cached = localStorage.getItem('cached_listings');
            if (cached) setListings(JSON.parse(cached));

            const res = await api.get('/listings/', {
                params: { search: searchTerm, category: filterCategory, filterVeg: filterVeg }
            });

            let data = res.data;
            if (sortMethod === 'closest' && location.lat) {
                data.sort((a, b) => {
                    const distA = parseFloat(calculateDistance(location.lat, location.lng, a.location?.lat, a.location?.lng));
                    const distB = parseFloat(calculateDistance(location.lat, location.lng, b.location?.lat, b.location?.lng));
                    return distA - distB;
                });
            } else if (sortMethod === 'expiry') {
                data.sort((a, b) => a.expiry_hours - b.expiry_hours);
            }
            setListings(data);
            localStorage.setItem('cached_listings', JSON.stringify(data));
        } catch (err) { console.error("Error fetching listings", err); }
    }, [searchTerm, filterCategory, filterVeg, sortMethod, location]);

    const fetchStats = useCallback(async () => {
        try {
            const resStats = await api.get('/stats/');
            setStats(resStats.data);
            const resLeader = await api.get('/stats/leaderboard');

            const stableLeaderboard = resLeader.data.sort((a, b) => {
                if (b.count !== a.count) {
                    return b.count - a.count;
                }
                return a.name.localeCompare(b.name);
            });

            setLeaderboard(stableLeaderboard);
        } catch (err) { console.error("Error fetching stats", err); }
    }, []);

    const fetchMyHistory = useCallback(async () => {
        if (!user.id) return;
        try {
            const res = await api.get('/listings/history');
            setMyListings(res.data);
        } catch (err) { console.error("Error loading history"); }
    }, [user.id]);

    const fetchReports = async () => {
        try {
            const res = await api.get('/listings/admin/reports');
            setReportedItems(res.data);
        } catch (err) { console.error(err); }
    };

    const toggleFavorite = (id) => {
        let newFavs;
        if (favorites.includes(id)) {
            newFavs = favorites.filter(fid => fid !== id);
        } else {
            newFavs = [...favorites, id];
        }
        setFavorites(newFavs);
        localStorage.setItem('user_favorites', JSON.stringify(newFavs));
    };

    const addRecentSearch = (term) => {
        if (term.length > 3 && !recentSearches.includes(term)) {
            const newSearches = [term, ...recentSearches].slice(0, 5);
            setRecentSearches(newSearches);
            localStorage.setItem('recent_searches', JSON.stringify(newSearches));
        }
    };

    useEffect(() => {
        fetchListings();
        fetchStats();
    }, [fetchListings, fetchStats]);

    useEffect(() => {
        if (user.id) fetchMyHistory();
    }, [user.id, fetchMyHistory]);

    return (
        <DataContext.Provider value={{
            listings,
            myListings,
            stats,
            leaderboard,
            reportedItems,
            fetchListings,
            fetchStats,
            fetchMyHistory,
            fetchReports,
            searchTerm, setSearchTerm,
            filterCategory, setFilterCategory,
            filterVeg, setFilterVeg,
            sortMethod, setSortMethod,
            recentSearches, addRecentSearch,
            favorites, toggleFavorite
        }}>
            {children}
        </DataContext.Provider>
    );
};
