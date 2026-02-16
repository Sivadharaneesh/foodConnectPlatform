import React from 'react';

const PackModal = ({ onClose }) => {
    return (
        <div className="pack-modal" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="pack-content" style={{ background: 'white', padding: '30px', borderRadius: '15px', maxWidth: '400px', color: 'black', textAlign: 'center' }}>
                <h3>📦 Packing Tips</h3>
                <ul style={{ textAlign: 'left' }}>
                    <li>Use leak-proof containers for curries.</li>
                    <li>Double-bag liquids.</li>
                    <li>Label allergens clearly.</li>
                </ul>
                <button onClick={onClose} style={{ width: '100%', padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', fontSize: '1em' }}>Close</button>
            </div>
        </div>
    );
};

export default PackModal;
