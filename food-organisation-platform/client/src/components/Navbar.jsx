import React from 'react';
import { useUI } from '../contexts/UIContext';
import { useNotification } from '../contexts/NotificationContext';

const Navbar = () => {
  const {
    lang, setLang,
    highContrast, setHighContrast,
    liteMode, setLiteMode,
    cycleFontSize,
    isRTL, setIsRTL
  } = useUI();

  const {
    appNotifications,
    showNotifDropdown, setShowNotifDropdown
  } = useNotification();

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>

      {/* NOTIFICATION BELL */}
      <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setShowNotifDropdown(!showNotifDropdown)}>
        <span style={{ fontSize: '1.5em' }}>🔔</span>
        {appNotifications.length > 0 && <span style={{ position: 'absolute', top: -5, right: -5, background: 'red', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.7em', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{appNotifications.length}</span>}
        {showNotifDropdown && (
          <div style={{ position: 'absolute', top: '100%', left: 0, background: 'white', border: '1px solid #ccc', borderRadius: '8px', width: '250px', zIndex: 1000, color: 'black', textAlign: 'left' }}>
            <div style={{ padding: '10px', fontWeight: 'bold', borderBottom: '1px solid #eee' }}>Notifications</div>
            {appNotifications.length === 0 ? <div style={{ padding: '10px', color: '#777' }}>No new alerts</div> :
              appNotifications.map((n, i) => (
                <div key={i} style={{ padding: '10px', borderBottom: '1px solid #eee', fontSize: '0.9em' }}>
                  {n.msg} <br /> <small style={{ color: '#888' }}>{n.time.toLocaleTimeString()}</small>
                </div>
              ))
            }
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button onClick={cycleFontSize} style={{ background: '#3498db', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}>
          A+
        </button>

        <button onClick={() => setLiteMode(!liteMode)} style={{ background: liteMode ? '#2ecc71' : '#eee', color: 'black', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}>
          {liteMode ? '⚡ Lite ON' : '📷 Lite OFF'}
        </button>

        <button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} style={{ background: highContrast ? '#ffd700' : '#eee', color: highContrast ? 'black' : 'black', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}>
          {lang === 'en' ? '🇮🇳 Hindi' : '🇺🇸 English'}
        </button>
        <button onClick={() => setHighContrast(!highContrast)} style={{ background: highContrast ? '#fff' : '#2c3e50', color: highContrast ? '#000' : '#fff', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}>
          {highContrast ? '☀️ Normal' : '🌗 High Contrast'}
        </button>
        <button onClick={() => setIsRTL(!isRTL)} style={{ background: '#eee', color: 'black', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}>
          {isRTL ? 'LTR' : 'RTL'}
        </button>
      </div>
    </div>
  );
};

export default Navbar;