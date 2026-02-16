import React from 'react';
import { getDonorBadge } from '../../utils/helpers';

const CertificateModal = ({ onClose, user, listingCount }) => {
    return (
        <div className="pack-modal" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.9)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="cert-modal" style={{ background: 'white', padding: '40px', borderRadius: '15px', maxWidth: '500px', color: 'black', textAlign: 'center', border: '10px solid #f1c40f' }}>
                <h2 className="cert-title" style={{ fontFamily: 'serif', color: '#2c3e50', fontSize: '2em', marginBottom: '10px' }}>Certificate of Appreciation</h2>
                <p style={{ fontSize: '1.2em' }}>This certifies that</p>
                <div className="cert-name" style={{ fontSize: '2.5em', fontWeight: 'bold', color: '#27ae60', margin: '20px 0', fontFamily: 'cursive' }}>{user.name}</div>
                <p style={{ fontSize: '1.2em' }}>Has been awarded the rank of</p>
                <h3 style={{ color: '#f39c12', fontSize: '1.8em' }}>{getDonorBadge(listingCount)}</h3>
                <p style={{ fontStyle: 'italic', color: '#777' }}>For their outstanding contribution to reducing food waste.</p>
                <button onClick={onClose} style={{ width: '100%', padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', fontSize: '1em' }}>Close</button>
            </div>
        </div>
    );
};

export default CertificateModal;
