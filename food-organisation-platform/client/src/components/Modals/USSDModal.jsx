import React from 'react';

const USSDModal = ({ onClose }) => {
    return (
        <div className="pack-modal" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="pack-content" style={{ background: 'white', padding: '30px', borderRadius: '15px', maxWidth: '400px', color: 'black', textAlign: 'center' }}>
                <h3>📱 Offline USSD Codes</h3>
                <p>Donate: *123*1#</p>
                <p>Volunteer: *123*2#</p>
                <button onClick={onClose} style={{ width: '100%', padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', fontSize: '1em' }}>Close</button>
            </div>
        </div>
    );
};

export default USSDModal;
