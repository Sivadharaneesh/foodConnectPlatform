import React from 'react';

const GuideModal = ({ onClose }) => {
    return (
        <div className="safety-modal" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '15px', maxWidth: '400px', textAlign: 'center', color: 'black' }}>
                <h3>📘 How to Donate</h3>
                <p>1. Tap "Donate" & fill details.</p>
                <p>2. Upload a clear photo.</p>
                <p>3. Wait for NGO to claim.</p>
                <button onClick={onClose} style={{ width: '100%', padding: '12px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', fontSize: '1em' }}>Close Guide</button>
            </div>
        </div>
    );
};

export default GuideModal;
