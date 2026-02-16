import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'react-qr-code';
import { useUser } from '../contexts/UserContext';
import { useData } from '../contexts/DataContext';
import { useUI } from '../contexts/UIContext';
import { useNotification } from '../contexts/NotificationContext';
import { useLocation } from '../contexts/LocationContext';
import {
    isUrgent, calculateDistance, isSameUser, getCategoryIcon,
    getStableViews, calculateETA, isNewUser
} from '../utils/helpers';
import Countdown from './Countdown';
import api from '../utils/api';

const ListingCard = ({ item }) => {
    const navigate = useNavigate();
    const { user } = useUser();
    const { fetchListings, fetchMyHistory, fetchReports, toggleFavorite, favorites } = useData();
    const { highContrast, buttonStyle, actionButtonStyle, currentBodyStyle } = useUI();
    const { showToast } = useNotification();
    const { location } = useLocation();

    const [showQR, setShowQR] = useState(false);
    const [deliveryProof, setDeliveryProof] = useState('');

    const statusBadgeStyle = (status) => ({ background: status === 'Available' ? '#d4edda' : status === 'Claimed' ? '#fff3cd' : status === 'In Transit' ? '#e2e3ff' : '#d1e7dd', color: status === 'Available' ? '#155724' : status === 'Claimed' ? '#856404' : status === 'In Transit' ? '#4a56a6' : '#0f5132', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85em', fontWeight: 'bold' });
    const infoTagStyle = { background: '#f5f5f5', padding: '5px 10px', borderRadius: '15px', fontSize: '0.85em', color: '#555', border: '1px solid #eee' };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await api.post(`/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setDeliveryProof(res.data.imageUrl);
            showToast("Proof Uploaded!", "success");
        } catch (err) {
            console.error("Upload failed", err);
            showToast("Image upload failed.", "error");
        }
    };

    const updateStatus = async (id, newStatus) => {
        let reason = null;
        if (newStatus === 'Cancelled') {
            reason = prompt("⚠️ Please state the reason for reporting this issue:");
            if (!reason) return;
        } else {
            if (!window.confirm(`Mark as ${newStatus}?`)) return;
        }

        if (newStatus === 'Delivered' && !deliveryProof && user.role === 'Volunteer') {
            return showToast("⚠️ Please upload delivery proof first!", "error");
        }

        try {
            await api.put(`/listings/${id}/status`, { status: newStatus, reason: reason });

            if (newStatus === 'In Transit') showToast("🚚 En Route!", "success");

            fetchListings();
            fetchMyHistory();
            setDeliveryProof('');
        } catch (err) { alert("Update failed."); }
    };

    const deleteListing = async (id) => {
        if (!window.confirm("Delete this donation?")) return;
        try {
            await api.delete(`/listings/${id}`);
            showToast("🗑️ Removed.");
            fetchListings(); fetchMyHistory();
            if (user.role === 'Admin') fetchReports();
        } catch (err) { alert("Error deleting: " + (err.response?.data?.msg || err.message)); }
    };

    const reportListing = async (id) => {
        const reason = prompt("Why are you reporting this?");
        if (!reason) return;
        try {
            await api.post(`/listings/${id}/report`, { reason });
            showToast("✅ Report submitted.");
        } catch (err) { alert("Error submitting report."); }
    };

    const submitRating = async (id, ratingValue) => {
        const feedback = prompt("Optional: Leave a comment:");
        if (!window.confirm(`Rate ${ratingValue} stars?`)) return;
        try {
            await api.put(`/listings/${id}/rate`, { rating: ratingValue, feedback: feedback || '' });
            showToast("Thanks!");
            fetchListings();
        } catch (err) { alert("Error submitting rating."); }
    };

    const openMap = (address) => {
        if (!address) return;
        const url = `http://googleusercontent.com/maps.google.com/search?q=${encodeURIComponent(address)}`;
        window.open(url, '_blank');
    };

    const copyToClipboard = (text) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        showToast("📋 Address Copied!");
    };

    const shareToSocial = (platform) => {
        const text = `Check out this free food: ${item.title} on FoodConnect! 🍲`;
        const url = window.location.href;

        if (navigator.share) {
            navigator.share({ title: item.title, text: text, url: url }).catch(console.error);
            return;
        }

        if (platform === 'whatsapp') window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`);
        if (platform === 'twitter') window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
    };

    const reportTraffic = () => showToast("🚗 Traffic Alert sent to NGO/Donor.", "error");
    const reportArrived = () => showToast("📍 Arrival Notification Sent!", "success");

    const downloadQR = () => {
        const svg = document.getElementById(`qr-${item._id}`);
        if (!svg) return;
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.download = "Pickup_QR.png";
            downloadLink.href = pngFile;
            downloadLink.click();
        };
        img.src = "data:image/svg+xml;base64," + btoa(svgData);
    };

    return (
        <div style={{
            borderBottom: '1px solid #eee',
            padding: '20px 0',
            textAlign: 'left',
            border: isUrgent(item.createdAt, item.expiry_hours) && item.status === 'Available' ? '2px solid #e74c3c' : 'none',
            borderRadius: '8px',
            position: 'relative',
            background: isUrgent(item.createdAt, item.expiry_hours) && item.status === 'Available' ? (highContrast ? '#300' : '#fff5f5') : 'transparent',
            paddingLeft: isUrgent(item.createdAt, item.expiry_hours) && item.status === 'Available' ? '15px' : '0'
        }}>
            {isUrgent(item.createdAt, item.expiry_hours) && item.status === 'Available' && (<div style={{ position: 'absolute', top: '-10px', right: '10px', background: '#e74c3c', color: 'white', padding: '4px 10px', borderRadius: '15px', fontSize: '0.8em', fontWeight: 'bold' }}>🔥 URGENT</div>)}
            <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>

                {item.image && (<img src={item.image} alt={item.title} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #ddd' }} />)}

                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <h3 style={{ margin: '0 0 5px 0' }}>
                                <span style={{ marginRight: '5px' }}>{getCategoryIcon(item.category)}</span>
                                <span style={{ marginRight: '8px', fontSize: '0.8em' }}>{item.isVeg ? '🟢' : '🔴'}</span>
                                {item.title}
                                <span onClick={() => toggleFavorite(item._id || item.id)} style={{ cursor: 'pointer', marginLeft: '10px', fontSize: '1.2em' }}>
                                    {favorites.includes(item._id || item.id) ? '❤️' : '🤍'}
                                </span>
                            </h3>
                            <span style={{ fontSize: '0.8em', color: '#888', display: 'block', marginTop: '3px' }}>
                                by {item.donor ? item.donor.name : 'Unknown'}
                                {item.donor?.isVerified && <span title="Verified" style={{ marginLeft: '4px', color: '#3498db' }}>☑️</span>}
                                {item.donor && isNewUser(item.donor.createdAt) && (<span style={{ background: '#27ae60', color: 'white', padding: '2px 6px', borderRadius: '10px', marginLeft: '5px', fontSize: '0.8em' }}>🌱 New</span>)}
                                {' '}•
                                {item.status !== 'Delivered' && item.status !== 'Cancelled' && (
                                    <Countdown createdAt={item.createdAt} expiryHours={item.expiry_hours} />
                                )}
                                {item.location && location.lat && (<span style={{ marginLeft: '10px', color: '#e67e22', fontWeight: 'bold' }}>📍 {calculateDistance(location.lat, location.lng, item.location.lat, item.location.lng)} km away</span>)}

                                {' '}• 👁️ {getStableViews(item._id || item.id)} views
                            </span>
                        </div>
                        <span style={statusBadgeStyle(item.status)}>{item.status}</span>
                    </div>

                    {user.role === 'Donor' && isSameUser(item.donor, user.id) && item.status === 'Available' && (
                        <button onClick={() => navigate('/donate', { state: { listing: item } })} style={{ fontSize: '0.7em', marginTop: '5px', background: '#eee', border: 'none', cursor: 'pointer', padding: '2px 5px', borderRadius: '3px' }}>✏️ Edit</button>
                    )}

                    <div style={{ margin: '5px 0', fontSize: '0.85em', color: '#27ae60' }}>
                        ❤️ Feeds approx. {Math.ceil(item.quantity * 4)} people
                    </div>

                    <div style={{ display: 'flex', gap: '10px', margin: '15px 0', flexWrap: 'wrap' }}>
                        <span style={infoTagStyle}>📦 {item.quantity} {item.unit}</span>
                        <span style={infoTagStyle}>🕒 {item.expiry_hours}h</span>
                        <span style={{ ...infoTagStyle, background: highContrast ? '#333' : '#e3f2fd', color: highContrast ? '#ffd700' : '#1976d2' }}>🌡️ {item.temperature}</span>
                        {item.requiresRefrigeration && <span style={{ ...infoTagStyle, background: highContrast ? '#333' : '#e3f2fd', color: highContrast ? '#ffd700' : '#2980b9' }}>❄️ Fridge Req.</span>}
                        {item.containerType && <span style={infoTagStyle}>🥡 {item.containerType}</span>}
                    </div>
                    {item.allergens && item.allergens.length > 0 && (<div style={{ width: '100%', marginTop: '8px', color: '#c0392b', fontSize: '0.85em', fontWeight: 'bold' }}>⚠️ Contains: {item.allergens.join(', ')}</div>)}

                    {(item.status === 'Claimed' || item.status === 'In Transit') && (
                        <div style={{ background: highContrast ? '#222' : '#f3e5f5', padding: '15px', borderRadius: '8px', margin: '15px 0', borderLeft: '5px solid #8e44ad' }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#8e44ad' }}>🚚 Logistics</h4>
                            {item.donor && (
                                <p style={{ cursor: 'pointer', textDecoration: 'underline', color: '#c0392b' }} onClick={() => openMap(item.donor.address)}>
                                    📍 From: {item.donor.address}
                                    <button onClick={(e) => { e.stopPropagation(); copyToClipboard(item.donor.address); }} style={{ marginLeft: '5px', border: 'none', background: 'none', cursor: 'pointer' }}>📋</button>
                                </p>
                            )}
                            {item.claimedBy && (
                                <p style={{ cursor: 'pointer', textDecoration: 'underline', color: '#27ae60' }} onClick={() => openMap(item.claimedBy.address)}>
                                    📍 To: {item.claimedBy.name} {item.claimedBy.ngoRegNumber && '✅'}
                                    <button onClick={(e) => { e.stopPropagation(); copyToClipboard(item.claimedBy.address); }} style={{ marginLeft: '5px', border: 'none', background: 'none', cursor: 'pointer' }}>📋</button>
                                </p>
                            )}

                            <p>⏱️ Est. Travel: {calculateETA(calculateDistance(location.lat, location.lng, item.location?.lat, item.location?.lng))}</p>

                            {item.donor?.phone && (
                                <div style={{ marginTop: '10px' }}>
                                    <a href={`tel:${item.donor.phone}`} style={{ textDecoration: 'none', color: 'white', background: '#3498db', padding: '5px 10px', borderRadius: '5px', fontWeight: 'bold' }}>📞 Call Donor</a>
                                </div>
                            )}
                        </div>
                    )}

                    {item.status === 'Claimed' && user.role === 'Volunteer' && (
                        <div style={{ marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            {user.isTrained ? (
                                <>
                                    <button onClick={() => updateStatus(item._id || item.id, 'In Transit')} style={actionButtonStyle('#8e44ad')}>
                                        📷 Pickup
                                    </button>
                                    <button onClick={reportArrived} style={{ ...actionButtonStyle('#34495e'), marginLeft: '5px' }}>I've Arrived</button>
                                </>
                            ) : (
                                <button onClick={() => alert("🔒 Complete safety training in your profile first!")} style={{ ...actionButtonStyle('#ccc'), cursor: 'not-allowed' }}>
                                    🔒 Pickup (Locked)
                                </button>
                            )}
                            <button onClick={() => updateStatus(item._id || item.id, 'Cancelled')} style={{ ...actionButtonStyle('#c0392b'), marginLeft: '10px' }}>⚠️ Report</button>
                        </div>
                    )}

                    {item.status === 'Available' && user.role === 'NGO' && (
                        <button onClick={() => updateStatus(item._id || item.id, 'Claimed')} style={actionButtonStyle('#e67e22')}>
                            ✋ Claim
                        </button>
                    )}

                    {item.status === 'Claimed' && user.role === 'Donor' && isSameUser(item.donor, user.id) && (
                        <button onClick={() => updateStatus(item._id || item.id, 'In Transit')} style={actionButtonStyle('#27ae60')}>
                            📦 Mark Ready for Pickup
                        </button>
                    )}

                    {item.status === 'In Transit' && user.role === 'NGO' && isSameUser(item.claimedBy, user.id) && (
                        <button onClick={() => updateStatus(item._id || item.id, 'Delivered')} style={actionButtonStyle('#27ae60')}>
                            ✅ Confirm Receipt
                        </button>
                    )}

                    {item.status === 'In Transit' && user.role === 'Volunteer' && (
                        <div style={{ marginTop: '10px' }}>
                            <button onClick={reportTraffic} style={{ ...actionButtonStyle('#c0392b'), marginRight: '10px' }}>🚗 Stuck in Traffic</button>
                            <div style={{ marginTop: '5px' }}>
                                <small>Upload Delivery Proof (Required to finish):</small>
                                <input type="file" onChange={handleImageUpload} style={{ fontSize: '0.8em' }} />
                            </div>
                        </div>
                    )}

                    {item.status === 'Delivered' && user.role === 'NGO' && isSameUser(item.claimedBy, user.id) && !item.rating && (
                        <div style={{ marginTop: '15px', background: highContrast ? '#222' : '#fff8e1', padding: '15px', textAlign: 'center', borderRadius: '8px' }}>
                            <p style={{ fontWeight: 'bold', margin: '0 0 10px 0' }}>Rate to Finish:</p>
                            {[1, 2, 3, 4, 5].map(star => (
                                <span key={star} onClick={() => submitRating(item._id || item.id, star)} style={{ cursor: 'pointer', fontSize: '2em', color: '#f1c40f', margin: '0 5px' }}>
                                    ☆
                                </span>
                            ))}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                        {/* Only show delete if strictly own list or logic allows. For now assume passed listing is relevant. */}
                        {(user.id && item.donor && (item.donor._id === user.id || item.donor === user.id)) && item.status === 'Available' && (
                            <button onClick={() => deleteListing(item._id || item.id)} style={{ ...buttonStyle('#e74c3c'), width: 'auto', padding: '8px 15px' }}>🗑️ Delete</button>
                        )}

                        <button onClick={() => reportListing(item._id || item.id)} style={{ ...buttonStyle('transparent'), color: '#999', border: '1px solid #ddd', width: 'auto', padding: '5px 10px', fontSize: '0.8em', marginLeft: 'auto' }}>🚩 Report</button>
                    </div>

                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #eee', display: 'flex', gap: '5px' }}>
                        <button onClick={() => shareToSocial('whatsapp')} style={{ ...buttonStyle('#25D366'), width: 'auto', padding: '5px', fontSize: '0.8em' }}>Share WA</button>
                        <button onClick={() => shareToSocial('twitter')} style={{ ...buttonStyle('#1DA1F2'), width: 'auto', padding: '5px', fontSize: '0.8em' }}>Share TW</button>
                    </div>

                    <div style={{ marginTop: '10px' }}>
                        <button onClick={() => setShowQR(!showQR)} style={{ ...buttonStyle('#34495e'), width: 'auto', padding: '5px 15px', fontSize: '0.8em' }}>{showQR ? '❌ Hide' : '📱 QR'}</button>
                        {showQR && (<div style={{ marginTop: '15px', background: 'white', padding: '20px', borderRadius: '12px', display: 'inline-block', textAlign: 'center' }}><QRCode id={`qr-${item._id}`} value={`PICKUP:${item._id}:${user.id}`} size={120} /><br /><button onClick={downloadQR} style={{ ...buttonStyle('#27ae60'), width: 'auto', marginTop: '10px', fontSize: '0.8em', padding: '5px 10px' }}>💾 Save QR</button></div>)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ListingCard;
