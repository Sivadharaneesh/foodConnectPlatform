import React from 'react';

const SafetyModal = ({ onClose }) => {
    return (
        <div className="safety-modal" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '15px', maxWidth: '400px', textAlign: 'center', color: 'black' }}>
                <h3>🌡️ Food Safety Guide</h3>
                <p><strong>Hot Food:</strong> Keep above 60°C.</p>
                <p><strong>Cold Food:</strong> Keep below 5°C.</p>
                <p><strong>Danger Zone:</strong> Bacteria grows fast between 5°C - 60°C.</p>
                <button onClick={onClose} style={{ width: '100%', padding: '12px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', fontSize: '1em' }}>Got it</button>
            </div>
        </div>
    );
};

export default SafetyModal;
