import React from 'react';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';
import ListingCard from '../components/ListingCard';

const History = () => {
    const { myListings, fetchMyHistory } = useData();
    const { t, currentCardStyle, buttonStyle } = useUI();

    return (
        <div className="card" style={currentCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>{t.history}</h2>
                <button onClick={fetchMyHistory} style={{ ...buttonStyle('#95a5a6'), width: 'auto', padding: '8px 15px', fontSize: '0.9em' }}>{t.refresh}</button>
            </div>

            {myListings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    <p>No history yet.</p>
                </div>
            ) : (
                myListings.map(item => (
                    <ListingCard key={item._id || item.id} item={item} />
                ))
            )}
        </div>
    );
};

export default History;
