import React from 'react';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';
import ListingCard from '../components/ListingCard';

const Feed = () => {
    const {
        listings,
        searchTerm, setSearchTerm,
        recentSearches, addRecentSearch,
        filterCategory, setFilterCategory,
        filterVeg, setFilterVeg,
        sortMethod, setSortMethod,
        fetchListings
    } = useData();

    const { t, highContrast, currentCardStyle, inputStyle, buttonStyle } = useUI();

    return (
        <div className="card" style={currentCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>{t.feed}</h2>
                <button onClick={fetchListings} style={{ ...buttonStyle('#95a5a6'), width: 'auto', padding: '8px 15px', fontSize: '0.9em' }}>{t.refresh}</button>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '25px', background: highContrast ? '#222' : '#f8f9fa', padding: '15px', borderRadius: '8px', flexWrap: 'wrap', border: highContrast ? '1px solid #ffd700' : 'none' }}>
                <div style={{ flex: 2 }}>
                    <input placeholder={t.search} value={searchTerm} onChange={e => { setSearchTerm(e.target.value); addRecentSearch(e.target.value); }} style={{ ...inputStyle, background: 'white' }} />
                    {recentSearches.length > 0 && !searchTerm && <div style={{ fontSize: '0.8em', marginTop: '5px', color: '#777' }}>Recent: {recentSearches.map(s => <span key={s} onClick={() => setSearchTerm(s)} style={{ cursor: 'pointer', textDecoration: 'underline', marginRight: '5px' }}>{s}</span>)}</div>}
                </div>

                <select onChange={e => setSortMethod(e.target.value)} style={{ ...inputStyle, flex: 1, background: 'white' }}>
                    <option value="newest">Sort: Newest</option>
                    <option value="closest">Sort: Closest Distance</option>
                    <option value="expiry">Sort: Expiring Soon</option>
                </select>

                <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ ...inputStyle, flex: 1, background: 'white' }}><option value="All">All Categories</option><option value="Cooked">Cooked</option><option value="Raw">Raw</option><option value="Bakery">Bakery</option></select>
                <select value={filterVeg} onChange={e => setFilterVeg(e.target.value)} style={{ ...inputStyle, flex: 1, background: 'white' }}><option value="All">Any Diet</option><option value="Veg">🟢 Veg Only</option><option value="Non-Veg">🔴 Non-Veg</option></select>
            </div>

            {listings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <h3>😕 No Food Found</h3>
                    <p>Try adjusting filters or checking back later.</p>
                </div>
            ) : (
                listings.map(item => (
                    <ListingCard key={item._id || item.id} item={item} />
                ))
            )}
        </div>
    );
};

export default Feed;
