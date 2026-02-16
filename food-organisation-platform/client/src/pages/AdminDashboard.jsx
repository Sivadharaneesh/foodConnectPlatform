import React, { useEffect } from 'react';
import { useUser } from '../contexts/UserContext';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';
import api from '../utils/api';

const AdminDashboard = () => {
    const { allUsers, fetchAllUsers, verifyUser } = useUser();
    const { reportedItems, fetchReports, fetchListings } = useData();
    const { currentCardStyle, buttonStyle } = useUI();

    useEffect(() => {
        fetchAllUsers();
        fetchReports();
    }, [fetchAllUsers, fetchReports]);

    const deleteListing = async (id) => {
        if (!window.confirm("Delete this donation?")) return;
        try {
            await api.delete(`/listings/${id}`); // Using api helper
            fetchListings();
            fetchReports();
        } catch (err) { alert("Error deleting: " + (err.response?.data?.msg || err.message)); }
    };

    return (
        <div className="card" style={currentCardStyle}>
            <h3>🛡️ Admin Dashboard</h3>
            <p>Verify Users & Documents</p>
            {allUsers.map(u => (
                <div key={u._id} style={{ borderBottom: '1px solid #eee', padding: '10px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <strong>{u.name}</strong> ({u.role}) <br />
                        {u.verificationDocument ? <a href={u.verificationDocument} target="_blank" rel="noreferrer" style={{ color: 'blue' }}>📄 View Doc</a> : <span style={{ color: 'red' }}>No Doc</span>}
                    </div>
                    {u.isVerified ? <span style={{ color: 'green', fontWeight: 'bold' }}>Verified</span> : <button onClick={() => verifyUser(u._id)} style={{ background: '#27ae60', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer' }}>Approve</button>}
                </div>
            ))}

            <h3 style={{ marginTop: '30px', borderTop: '2px solid #eee', paddingTop: '20px' }}>🚩 Reported Content</h3>
            {reportedItems.length === 0 ? <p>No issues reported.</p> : (
                reportedItems.map(item => (
                    <div key={item._id} style={{ background: '#fff5f5', padding: '10px', marginBottom: '10px', borderRadius: '5px', borderLeft: '4px solid #c0392b' }}>
                        <strong>{item.title}</strong> (Posted by: {item.donor.name})
                        <br />
                        <span style={{ color: '#c0392b' }}>Reason: {item.reports[0].reason}</span>
                        <div style={{ marginTop: '10px' }}>
                            <button onClick={() => deleteListing(item._id)} style={{ ...buttonStyle('#c0392b'), width: 'auto', padding: '5px 10px', fontSize: '0.8em' }}>🗑️ Delete Item</button>
                            <button onClick={() => alert("Warning sent to user.")} style={{ ...buttonStyle('#f39c12'), width: 'auto', padding: '5px 10px', fontSize: '0.8em', marginLeft: '10px' }}>⚠️ Warn User</button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default AdminDashboard;
