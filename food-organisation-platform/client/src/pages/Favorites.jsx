import React from 'react';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';
import ListingCard from '../components/ListingCard';

const Favorites = () => {
    const { listings, favorites } = useData();
    const { t, currentCardStyle } = useUI();

    const favoriteListings = listings.filter(item => favorites.includes(item._id || item.id));

    return (
        <div className="card" style={currentCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>{t.saved}</h2>
            </div>

            {favoriteListings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <p>No saved items.</p>
                </div>
            ) : (
                favoriteListings.map(item => (
                    <ListingCard key={item._id || item.id} item={item} />
                ))
            )}
        </div>
    );
};

export default Favorites;
