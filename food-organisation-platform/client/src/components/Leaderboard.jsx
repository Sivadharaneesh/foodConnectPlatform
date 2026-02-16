import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';

const Leaderboard = () => {
    const { leaderboard } = useData();
    const { currentCardStyle, highContrast } = useUI();
    const [leaderboardTab, setLeaderboardTab] = useState('donors');

    return (
        <div className="card" style={currentCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', margin: '0 0 15px 0' }}>🏆 Leaderboard</h3>
                <select onChange={(e) => setLeaderboardTab(e.target.value)} style={{ padding: '5px', height: '35px' }}><option value="donors">Top Donors</option><option value="volunteers">Top Volunteers</option></select>
            </div>
            {leaderboard.length === 0 ? <p style={{ color: '#888' }}>No data yet.</p> : (
                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'separate', borderSpacing: '0 5px' }}>
                    <tbody>
                        {leaderboard.map((donor, index) => (
                            <tr key={index} style={{ background: index === 0 ? (highContrast ? '#333' : '#fffbe6') : 'transparent', color: highContrast ? '#ffd700' : 'inherit' }}>
                                <td style={{ fontWeight: 'bold', padding: '8px' }}>{index === 0 ? '🥇' : index + 1 + '.'}</td>
                                <td style={{ padding: '8px' }}>{donor.name}</td>
                                <td style={{ textAlign: 'right', fontWeight: 'bold', padding: '8px', color: highContrast ? '#ffd700' : '#27ae60' }}>{donor.count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default Leaderboard;
