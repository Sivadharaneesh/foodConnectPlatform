import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';

const StatsDashboard = () => {
    const { stats } = useData();
    const { highContrast } = useUI();
    const [showStats, setShowStats] = useState(true);

    const statBoxStyle = (background, highContrast) => ({ flex: 1, background: background, color: highContrast ? '#ffd700' : 'white', border: highContrast ? '1px solid #ffd700' : 'none', padding: '20px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.15)' });

    return (
        <div>
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                <button onClick={() => setShowStats(!showStats)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: highContrast ? '#ffd700' : '#555', textDecoration: 'underline' }}>
                    {showStats ? 'Hide Stats ▲' : 'Show Stats ▼'}
                </button>
            </div>

            {showStats && (
                <div style={{ display: 'flex', gap: '20px', marginBottom: '25px', flexWrap: 'wrap' }}>
                    <div style={statBoxStyle(highContrast ? '#333' : 'linear-gradient(135deg, #27ae60, #2ecc71)', highContrast)}><h2>{stats.total_donations}</h2><p>Active</p></div>
                    <div style={statBoxStyle(highContrast ? '#333' : 'linear-gradient(135deg, #e67e22, #f39c12)', highContrast)}><h2>{stats.meals_saved}</h2><p>Saved</p></div>
                    <div style={statBoxStyle(highContrast ? '#333' : 'linear-gradient(135deg, #8e44ad, #9b59b6)', highContrast)}><h2>{(stats.meals_saved * 0.25).toFixed(1)}kg</h2><p>Diverted</p></div>
                    <div style={statBoxStyle(highContrast ? '#333' : 'linear-gradient(135deg, #2c3e50, #34495e)', highContrast)}><h2>{stats.co2_saved} kg</h2><p>CO2 Saved</p></div>
                    <div style={statBoxStyle(highContrast ? '#333' : 'linear-gradient(135deg, #2980b9, #3498db)', highContrast)}><h2>{stats.meals_saved * 800}L</h2><p>Water Saved</p></div>
                </div>
            )}
        </div>
    );
};

export default StatsDashboard;
