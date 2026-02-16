import React, { useState, useEffect } from 'react';
import { useUser } from '../contexts/UserContext';
import { useUI } from '../contexts/UIContext';
import { useData } from '../contexts/DataContext';
import { useNotification } from '../contexts/NotificationContext';
import UserAvatar from '../components/UserAvatar';
import { getDonorBadge } from '../utils/helpers';
import api from '../utils/api';
import CertificateModal from '../components/Modals/CertificateModal';

const Profile = () => {
    const { user, logout, updateUserProfile, trainUser } = useUser();
    const { myListings } = useData();
    const { t, highContrast, currentCardStyle, inputStyle, buttonStyle } = useUI();
    const { showToast } = useNotification();

    // Edit State
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [editAddress, setEditAddress] = useState('');
    const [editFridge, setEditFridge] = useState('');
    const [editDry, setEditDry] = useState('');
    const [editNotifEmail, setEditNotifEmail] = useState(true);
    const [editNotifSMS, setEditNotifSMS] = useState(false);
    const [verificationDoc, setVerificationDoc] = useState('');
    const [editServedGroups, setEditServedGroups] = useState('General');
    const [volunteerSchedule, setVolunteerSchedule] = useState('');
    const [volunteerAvailable, setVolunteerAvailable] = useState(false);

    // Initial State load
    useEffect(() => {
        if (user) {
            setEditName(user.name);
            setEditPhone(user.phone);
            setEditAddress(user.address);
            setEditFridge(user.ngoCapacity?.fridge || '');
            setEditDry(user.ngoCapacity?.dryStorage || '');
            setEditNotifEmail(user.notifications?.email || false);
            setEditNotifSMS(user.notifications?.sms || false);
            setVerificationDoc(user.verificationDocument || '');
            setEditServedGroups(user.servedGroups || 'General');
            setVolunteerSchedule(user.volunteerSchedule || '');
            setVolunteerAvailable(user.isAvailable || false);
        }
    }, [user]);

    const [showQuiz, setShowQuiz] = useState(false);
    const [quizScore, setQuizScore] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [showCertificate, setShowCertificate] = useState(false);

    const safetyQuiz = [
        { q: "Food must be picked up within...", options: ["24 Hours", "1 Hour", "1 Week"], a: "1 Hour" },
        { q: "If the food smells bad, you should...", options: ["Deliver it anyway", "Throw it away", "Report it & Cancel"], a: "Report it & Cancel" },
        { q: "How should you transport hot food?", options: ["In an insulated bag", "In open air", "With ice packs"], a: "In an insulated bag" }
    ];

    const handleQuizAnswer = (answer) => {
        let score = quizScore;
        if (answer === safetyQuiz[currentQuestion].a) {
            score += 1;
        }
        setQuizScore(score);

        if (currentQuestion + 1 < safetyQuiz.length) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            finishQuiz(score);
        }
    };

    const finishQuiz = async (finalScore) => {
        if (finalScore === safetyQuiz.length) {
            await trainUser();
            showToast("🎉 Congratulations! You are now a Certified Volunteer.");
            setShowQuiz(false);
        } else {
            alert("❌ You failed. You need 100% to pass safety training. Try again.");
            setQuizScore(0);
            setCurrentQuestion(0);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('image', file);
        try {
            const res = await api.post(`/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setVerificationDoc(res.data.imageUrl);
            showToast("Document Uploaded!", "success");
        } catch (err) { showToast("Upload failed", "error"); }
    };

    const handleUpdate = async () => {
        const success = await updateUserProfile({
            name: editName, phone: editPhone, address: editAddress,
            ngoCapacity: { fridge: editFridge, dryStorage: editDry },
            notifications: { email: editNotifEmail, sms: editNotifSMS },
            verificationDocument: verificationDoc,
            servedGroups: editServedGroups,
            volunteerSchedule: volunteerSchedule
        });
        if (success) setIsEditingProfile(false);
    };

    const deactivateAccount = async () => {
        if (!window.confirm("Are you sure? This will deactivate your account immediately.")) return;
        try {
            await api.put(`/auth/deactivate`);
            alert("Account deactivated.");
            logout();
        } catch (err) { alert("Error deactivating account."); }
    };

    const calculateMyRating = () => {
        if (user.role !== 'Donor') return null;
        const myItems = myListings.filter(item => item.donor && (item.donor._id === user.id || item.donor === user.id));
        const ratedItems = myItems.filter(item => item.rating > 0);

        if (ratedItems.length === 0) return 'No ratings yet';
        const total = ratedItems.reduce((acc, curr) => acc + curr.rating, 0);
        const avg = total / ratedItems.length;
        return avg.toFixed(1) + ' ★';
    };

    const shareImpact = () => {
        const myCount = myListings.filter(item => item.donor && (item.donor._id === user.id || item.donor === user.id)).length;
        const badge = getDonorBadge(myCount);
        const text = `I'm a ${badge} on FoodConnect! I've donated ${myCount} meals.`;
        navigator.clipboard.writeText(text);
        showToast("📋 Impact stats copied to clipboard!");
    };


    return (
        <div className="card" style={currentCardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    <UserAvatar name={user.name} />
                    <h3>{t.welcome}, {user.name} {user.isVerified && <span title="Verified User" style={{ marginLeft: '5px', color: '#3498db', fontSize: '0.9em' }}>☑️</span>}</h3>
                </div>
                <button onClick={logout} style={{ ...buttonStyle('#e74c3c'), width: 'auto', padding: '8px 20px' }}>{t.logout}</button>
            </div>
            <div style={{ background: highContrast ? '#222' : '#f8f9fa', padding: '15px', borderRadius: '8px', border: highContrast ? '1px solid #ffd700' : 'none' }}>
                {!isEditingProfile ? (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h4>👤 Your Profile</h4>
                            <button onClick={() => setIsEditingProfile(true)} style={{ ...buttonStyle(highContrast ? '#444' : '#3498db'), width: 'auto', padding: '5px 15px', fontSize: '0.8em' }}>✏️ Edit</button>
                        </div>
                        <p style={{ margin: '5px 0', fontSize: '0.9em' }}><strong>Phone:</strong> {user.phone}</p>
                        <p style={{ margin: '5px 0', fontSize: '0.9em' }}><strong>Address:</strong> {user.address}</p>

                        <div style={{ margin: '10px 0', padding: '10px', background: 'linear-gradient(to right, #6dd5fa, #2980b9)', color: 'white', borderRadius: '8px', fontWeight: 'bold' }}>
                            🌱 Sustainability Credits: {user.credits || 0}
                        </div>

                        {calculateMyRating() < 3 && user.role === 'Donor' && <div style={{ background: '#ffcccc', color: 'red', padding: '5px', borderRadius: '5px', fontSize: '0.9em', marginTop: '5px' }}>⚠️ Warning: Low Rating!</div>}

                        <div style={{ background: '#eee', height: '8px', width: '100%', margin: '10px 0', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ width: '40%', background: '#27ae60', height: '100%' }}></div>
                        </div>
                        <small style={{ display: 'block', marginBottom: '10px', color: '#777' }}>40 points to next rank</small>

                        <div style={{ marginTop: '10px' }}><strong>Status:</strong> {user.isVerified ? <span style={{ color: 'green', marginLeft: '5px' }}>✅ Verified</span> : <span style={{ color: 'orange', marginLeft: '5px' }}>⚠️ Not Verified</span>}</div>
                        {user.role === 'NGO' && (
                            <div style={{ background: '#e3f2fd', padding: '10px', marginTop: '10px', borderRadius: '5px', fontSize: '0.9em' }}>
                                <strong>🏢 Capacity:</strong> Fridge: {user.ngoCapacity?.fridge || 'N/A'}, Dry: {user.ngoCapacity?.dryStorage || 'N/A'} <br />
                                <strong>Serves:</strong> {user.servedGroups || 'General'}
                            </div>
                        )}

                        {user.role === 'Volunteer' && (
                            <div style={{ marginTop: '10px', padding: '10px', background: volunteerAvailable ? '#d4edda' : '#f8d7da', borderRadius: '5px' }}>
                                <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                    <input
                                        type="checkbox"
                                        checked={volunteerAvailable}
                                        onChange={async (e) => {
                                            const newVal = e.target.checked;
                                            setVolunteerAvailable(newVal);
                                            try { await updateUserProfile({ isAvailable: newVal }); } catch (err) { alert("Failed to save status"); }
                                        }}
                                        style={{ marginRight: '10px' }}
                                    />
                                    {volunteerAvailable ? "✅ I am Available for Pickups" : "❌ I am Not Available"}
                                </label>
                            </div>
                        )}

                        {user.role === 'Volunteer' && !user.isTrained && (
                            <div style={{ marginTop: '15px', padding: '15px', background: '#fff3cd', borderRadius: '8px', border: '1px solid #ffeeba' }}>
                                <strong>⚠️ Training Required</strong>
                                <p style={{ margin: '5px 0', fontSize: '0.9em' }}>You must pass the safety quiz before you can pick up food.</p>
                                <button onClick={() => { setQuizScore(0); setCurrentQuestion(0); setShowQuiz(true); }} style={buttonStyle('#e67e22')}>Start Quiz</button>
                            </div>
                        )}
                        {user.role === 'Volunteer' && user.isTrained && <div style={{ marginTop: '15px', color: 'green' }}>✅ <strong>Certified Volunteer</strong></div>}

                        {user.role === 'Donor' && (
                            <div style={{ marginTop: '15px', padding: '15px', background: highContrast ? '#000' : 'white', border: highContrast ? '1px solid #ffd700' : '1px solid #ddd', borderRadius: '6px', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                                <div style={{ textAlign: 'center' }}><span style={{ fontSize: '0.8em', color: highContrast ? '#ccc' : '#777' }}>RANK</span><div style={{ fontWeight: 'bold', color: highContrast ? '#ffd700' : '#e67e22' }}>{getDonorBadge(myListings.length)}</div></div>
                                <div style={{ borderLeft: highContrast ? '1px solid #ffd700' : '1px solid #eee', height: '40px' }}></div>
                                <div style={{ textAlign: 'center' }}><span style={{ fontSize: '0.8em', color: highContrast ? '#ccc' : '#777' }}>RATING</span><div style={{ fontWeight: 'bold', color: highContrast ? '#ffd700' : '#f1c40f' }}>{calculateMyRating()}</div></div>
                            </div>
                        )}
                        {user.role === 'Donor' && <button onClick={() => setShowCertificate(true)} style={{ ...buttonStyle('#f1c40f'), marginTop: '10px', color: 'black' }}>🎓 Get Certificate</button>}
                        {user.role === 'Donor' && <button onClick={shareImpact} style={{ ...buttonStyle('#8e44ad'), marginTop: '15px' }}>📢 Share My Impact</button>}

                        <div style={{ marginTop: '20px', borderTop: '1px solid #ccc', paddingTop: '15px', display: 'flex', gap: '10px' }}>
                            <button onClick={deactivateAccount} style={{ ...buttonStyle('#e67e22'), width: 'auto', fontSize: '0.8em', padding: '8px 15px' }}>⏸️ Deactivate</button>
                        </div>
                    </div>
                ) : (
                    <div>
                        <h4>✏️ Edit Profile</h4>
                        <input placeholder="Name" value={editName} onChange={e => setEditName(e.target.value)} style={inputStyle} />
                        <input placeholder="Phone" value={editPhone} onChange={e => setEditPhone(e.target.value)} style={inputStyle} />
                        <input placeholder="Address" value={editAddress} onChange={e => setEditAddress(e.target.value)} style={inputStyle} />

                        {user.role === 'NGO' && (
                            <div style={{ marginTop: '10px' }}>
                                <label style={{ fontSize: '0.9em', fontWeight: 'bold' }}>Serves Population:</label>
                                <select value={editServedGroups} onChange={e => setEditServedGroups(e.target.value)} style={inputStyle}>
                                    <option>General</option><option>Children</option><option>Elderly</option><option>Homeless</option>
                                </select>
                            </div>
                        )}

                        {user.role === 'Volunteer' && (
                            <div style={{ marginTop: '10px' }}>
                                <label style={{ fontSize: '0.9em', fontWeight: 'bold' }}>Volunteer Schedule:</label>
                                <input type="date" value={volunteerSchedule} onChange={e => setVolunteerSchedule(e.target.value)} style={inputStyle} />
                            </div>
                        )}

                        <div style={{ marginTop: '15px', padding: '10px', background: highContrast ? '#333' : '#e8f6f3', borderRadius: '5px', border: '1px dashed #1abc9c' }}>
                            <h5 style={{ margin: '0 0 5px 0', color: highContrast ? '#fff' : '#16a085' }}>📄 Get Verified (Upload ID/License)</h5>
                            <input type="file" accept="image/*" onChange={handleImageUpload} />
                            {verificationDoc && <span style={{ color: 'green', fontSize: '0.8em', display: 'block', marginTop: '5px' }}>✅ Document Attached</span>}
                            {user.verificationDocument && !verificationDoc && <div style={{ fontSize: '0.8em', marginTop: '5px', color: '#555' }}>Current Doc: <a href={user.verificationDocument} target="_blank" rel="noreferrer">View</a></div>}
                        </div>

                        {user.role === 'NGO' && (
                            <div style={{ marginTop: '15px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
                                <h5 style={{ margin: '0 0 10px 0' }}>🏢 Storage Capacity</h5>
                                <input placeholder="Fridge Capacity (e.g. 50kg)" value={editFridge} onChange={e => setEditFridge(e.target.value)} style={inputStyle} />
                                <input placeholder="Dry Storage (e.g. 100kg)" value={editDry} onChange={e => setEditDry(e.target.value)} style={inputStyle} />
                            </div>
                        )}

                        <div style={{ marginTop: '15px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
                            <h5 style={{ margin: '0 0 10px 0' }}>🔔 Notifications</h5>
                            <label style={{ display: 'block', marginBottom: '5px' }}><input type="checkbox" checked={editNotifEmail} onChange={e => setEditNotifEmail(e.target.checked)} /> Email Alerts</label>
                            <label style={{ display: 'block' }}><input type="checkbox" checked={editNotifSMS} onChange={e => setEditNotifSMS(e.target.checked)} /> SMS Alerts</label>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button onClick={handleUpdate} style={buttonStyle('#27ae60')}>Save Changes</button>
                            <button onClick={() => setIsEditingProfile(false)} style={buttonStyle('#95a5a6')}>Cancel</button>
                        </div>
                    </div>
                )}
            </div>

            {/* QUIZ MODAL */}
            {showQuiz && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.9)', zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '15px', maxWidth: '400px', textAlign: 'center', color: 'black' }}>
                        <h3>🎓 Safety Training ({currentQuestion + 1}/{safetyQuiz.length})</h3>
                        <p style={{ fontSize: '1.2em', fontWeight: 'bold', margin: '20px 0' }}>{safetyQuiz[currentQuestion].q}</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {safetyQuiz[currentQuestion].options.map(opt => (
                                <button key={opt} onClick={() => handleQuizAnswer(opt)} style={buttonStyle('#3498db')}>{opt}</button>
                            ))}
                        </div>
                        <button onClick={() => setShowQuiz(false)} style={{ marginTop: '20px', background: 'transparent', border: 'none', color: '#777', textDecoration: 'underline', cursor: 'pointer' }}>Cancel</button>
                    </div>
                </div>
            )}

            {showCertificate && <CertificateModal onClose={() => setShowCertificate(false)} user={user} listingCount={myListings.length} />}
        </div>
    );
};

export default Profile;
