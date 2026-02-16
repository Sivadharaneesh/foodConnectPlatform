import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation as useRouterLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useUser } from '../contexts/UserContext';
import { useUI } from '../contexts/UIContext';
import { useNotification } from '../contexts/NotificationContext';
import { useLocation } from '../contexts/LocationContext';
import { useData } from '../contexts/DataContext';
import api from '../utils/api';
import PackModal from '../components/Modals/PackModal';
import SafetyModal from '../components/Modals/SafetyModal';

// Helper component to center map
function ChangeView({ center }) {
    const map = useMap();
    map.setView(center);
    return null;
}

const Donate = () => {
    const { user } = useUser();
    const { highContrast, currentCardStyle, inputStyle, buttonStyle } = useUI();
    const { showToast } = useNotification();
    const { location, hasLocation, handleGetLocation, setLocation, setHasLocation } = useLocation();
    const { fetchListings, fetchStats, fetchMyHistory } = useData();

    const routerLocation = useRouterLocation();
    const navigate = useNavigate();
    const editItem = routerLocation.state?.listing;

    // Form States
    const [foodTitle, setFoodTitle] = useState('');
    const [foodDesc, setFoodDesc] = useState('');
    const [foodQty, setFoodQty] = useState('');
    const [foodUnit, setFoodUnit] = useState('kg');
    const [foodCat, setFoodCat] = useState('Cooked');
    const [foodExpiry, setFoodExpiry] = useState('');
    const [containerType, setContainerType] = useState('Disposable');
    const [handlingInstructions, setHandlingInstructions] = useState('');
    const [pickupNote, setPickupNote] = useState('');
    const [allergens, setAllergens] = useState([]);
    const [foodImage, setFoodImage] = useState('');
    const [isVeg, setIsVeg] = useState(true);
    const [reqFridge, setReqFridge] = useState(false);
    const [temperature, setTemperature] = useState('Hot');
    const [accessCode, setAccessCode] = useState('');
    const [donorInitials, setDonorInitials] = useState('');

    // Safety Checklist
    const [isFresh, setIsFresh] = useState(false);
    const [isHygienic, setIsHygienic] = useState(false);
    const [hasAllergens, setHasAllergens] = useState(false);

    // Modals
    const [showPackModal, setShowPackModal] = useState(false);
    const [showSafetyModal, setShowSafetyModal] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (editItem) {
            setFoodTitle(editItem.title);
            setFoodDesc(editItem.description);
            setFoodQty(editItem.quantity);
            setFoodExpiry(editItem.expiry_hours);
            setFoodCat(editItem.category);
            setIsVeg(editItem.isVeg);
            setPickupNote(editItem.pickupNote);
            setAccessCode(editItem.accessCode || '');
            setReqFridge(editItem.requiresRefrigeration);
            setContainerType(editItem.containerType || 'Disposable');
            setFoodImage(editItem.image || '');
            // We don't necessarily reset location to item location if user wants current
            // But usually edit means keep location unless changed.
            if (editItem.location) {
                setLocation(editItem.location);
                setHasLocation(true);
            }
        } else {
            // Restore draft logic if needed, or simple reset
            const draft = JSON.parse(localStorage.getItem('draft_form'));
            if (draft) {
                if (draft.title) setFoodTitle(draft.title);
                if (draft.desc) setFoodDesc(draft.desc);
                if (draft.qty) setFoodQty(draft.qty);
                if (draft.expiry) setFoodExpiry(draft.expiry);
                if (draft.unit) setFoodUnit(draft.unit);
                if (draft.cat) setFoodCat(draft.cat);
                if (draft.isVeg !== undefined) setIsVeg(draft.isVeg);
                if (draft.reqFridge !== undefined) setReqFridge(draft.reqFridge);
                if (draft.temp) setTemperature(draft.temp);
            }
        }
    }, [editItem, setLocation, setHasLocation]);

    useEffect(() => {
        if (!editItem) {
            const draft = {
                title: foodTitle, desc: foodDesc, qty: foodQty, expiry: foodExpiry, unit: foodUnit,
                cat: foodCat, isVeg: isVeg, reqFridge: reqFridge, temp: temperature
            };
            localStorage.setItem('draft_form', JSON.stringify(draft));
        }
    }, [foodTitle, foodDesc, foodQty, foodExpiry, foodUnit, foodCat, isVeg, reqFridge, temperature, editItem]);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setIsUploading(true);
        const formData = new FormData();
        formData.append('image', file);
        try {
            const res = await api.post(`/upload`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setFoodImage(res.data.imageUrl);
            showToast("Image Uploaded!", "success");
            setIsUploading(false);
        } catch (err) {
            console.error("Upload failed", err);
            showToast("Image upload failed.", "error");
            setIsUploading(false);
        }
    };

    const startVoiceInput = () => {
        if (!('webkitSpeechRecognition' in window)) return alert("Voice not supported in this browser.");
        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
            setFoodTitle(event.results[0][0].transcript);
            showToast("🎤 Voice Input Captured!");
        };
        recognition.start();
    };

    const markerRef = useRef(null);
    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null) {
                    const newPos = marker.getLatLng();
                    setLocation({ lat: newPos.lat, lng: newPos.lng });
                    setHasLocation(true);
                }
            },
        }),
        [setLocation, setHasLocation]
    );

    const postDonation = async () => {
        if (user.role !== 'Donor') return alert("Only Donors can post!");
        if (!user.isVerified) return showToast("🔒 Verification Pending. Cannot post.", "error");

        const qty = parseFloat(foodQty);
        const expiry = parseInt(foodExpiry);

        if (isNaN(qty) || qty <= 0) return alert("⚠️ Quantity must be positive.");
        if (isUploading) return alert("⚠️ Please wait for image to upload.");
        if (foodDesc.length > 300) return alert("⚠️ Description too long (max 300 chars).");
        if (!hasLocation) return alert("⚠️ Please allow location access to verify pickup point.");
        if (!editItem && !donorInitials) return showToast("Please sign with initials", "error");

        try {
            const newListing = {
                title: foodTitle, description: foodDesc, quantity: qty,
                unit: foodUnit, category: foodCat, expiry_hours: expiry,
                isFresh, isHygienic, hasAllergens, temperature, safetyCheck: true,
                isVeg, requiresRefrigeration: reqFridge,
                image: foodImage,
                containerType,
                handlingInstructions,
                pickupNote,
                accessCode,
                allergens,
                lat: location.lat,
                lng: location.lng
            };

            if (editItem) {
                await api.put(`/listings/${editItem._id}`, newListing);
                showToast("✅ Listing Updated!");
            } else {
                await api.post(`/listings/`, newListing);
                showToast("✅ Food Listed!");
            }

            fetchListings(); fetchStats(); fetchMyHistory();
            localStorage.removeItem('draft_form');
            navigate('/feed');

        } catch (err) {
            alert("⚠️ Post Failed: " + (err.response?.data?.msg || err.message));
        }
    };

    return (
        <div className="card" style={currentCardStyle}>
            <h2 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px', margin: '0 0 20px 0' }}>
                {editItem ? '✏️ Edit Donation' : '🍲 Donate Food'}
            </h2>

            <div style={{ display: 'flex', gap: '5px', marginBottom: '10px' }}>
                <input placeholder="Item Name" value={foodTitle} onChange={e => setFoodTitle(e.target.value)} style={inputStyle} />
                <button onClick={startVoiceInput} style={{ width: '50px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>🎤</button>
            </div>

            <div style={{ position: 'relative' }}>
                <textarea placeholder="Description..." maxLength="300" value={foodDesc} onChange={e => setFoodDesc(e.target.value)} style={{ ...inputStyle, height: '70px', fontFamily: 'inherit' }} />
                <small style={{ position: 'absolute', bottom: '5px', right: '10px', color: '#999', fontSize: '0.8em' }}>{foodDesc.length}/300</small>
            </div>

            <textarea placeholder="📝 Handling Instructions (e.g. Keep upright, Delicate)..." value={handlingInstructions} onChange={e => setHandlingInstructions(e.target.value)} style={{ ...inputStyle, marginTop: '10px', height: '60px', fontFamily: 'inherit' }} />

            <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                <div style={{ flex: 1, display: 'flex' }}>
                    <input type="number" placeholder="Qty" min="0.1" step="0.1" value={foodQty} onChange={e => setFoodQty(e.target.value)} style={{ ...inputStyle, borderRadius: '4px 0 0 4px' }} />
                    <select value={foodUnit} onChange={e => setFoodUnit(e.target.value)} style={{ ...inputStyle, width: 'auto', borderRadius: '0 4px 4px 0', borderLeft: 'none', background: '#f8f9fa' }}><option>kg</option><option>servings</option></select>
                </div>

                <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                    <select value={containerType} onChange={e => setContainerType(e.target.value)} style={{ ...inputStyle }}>
                        <option value="Disposable">📦 Disposable (Keep)</option>
                        <option value="Returnable">🔄 Returnable</option>
                    </select>
                    <button onClick={() => setShowPackModal(true)} style={{ marginLeft: '5px', background: '#f39c12', color: 'white', border: 'none', borderRadius: '5px', padding: '5px 10px', cursor: 'pointer', fontSize: '0.8em' }}>📦</button>
                </div>

                <div style={{ flex: 1 }}>
                    <input type="number" placeholder="Exp Hours" min="1" value={foodExpiry} onChange={e => setFoodExpiry(e.target.value)} style={inputStyle} />
                </div>
            </div>

            <input placeholder="Gate/Access Code (Optional)" value={accessCode} onChange={e => setAccessCode(e.target.value)} style={{ ...inputStyle, marginTop: '10px' }} />

            <div style={{ margin: '10px 0' }}>
                <label><input type="checkbox" /> Halal Certified</label>
            </div>

            <div style={{ marginBottom: '15px', background: '#f8f9fa', padding: '10px', borderRadius: '5px', border: '1px dashed #ccc', marginTop: '15px' }}>
                <h5 style={{ margin: '0 0 5px 0' }}>📸 Add Photo</h5>
                <input type="file" accept="image/*" onChange={handleImageUpload} />
                {isUploading && <span style={{ color: 'orange', marginLeft: '10px' }}>Uploading... ⏳</span>}
                {foodImage && (
                    <div style={{ marginTop: '10px' }}>
                        <img src={foodImage} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '5px' }} />
                        <span style={{ color: 'green', marginLeft: '10px' }}>✅ Ready</span>
                    </div>
                )}
            </div>

            <div style={{ marginBottom: '15px', border: '1px solid #ddd', padding: '10px', borderRadius: '8px', background: highContrast ? '#333' : '#fdfdfd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <strong>📍 Pickup Location</strong>
                    <button onClick={handleGetLocation} style={{ padding: '5px 10px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        {false ? 'Locating...' : '📍 Use Current Location'}
                    </button>
                </div>

                <div style={{ height: '200px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #ccc' }}>
                    {hasLocation && (
                        <MapContainer center={[location.lat, location.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
                            <ChangeView center={[location.lat, location.lng]} />
                            <TileLayer
                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                attribution='© OpenStreetMap contributors'
                            />
                            <Marker
                                draggable={true}
                                eventHandlers={eventHandlers}
                                position={[location.lat, location.lng]}
                                ref={markerRef}
                            >
                                <Popup>
                                    Drag me to adjust location! <br />
                                    Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
                                </Popup>
                            </Marker>
                        </MapContainer>
                    )}
                    {!hasLocation && <p style={{ textAlign: 'center', marginTop: '80px', color: '#777' }}>Map will appear when you enable location.</p>}
                </div>

                <input placeholder="Gate Code / Landmark (Optional)" value={pickupNote} onChange={e => setPickupNote(e.target.value)} style={{ ...inputStyle, marginTop: '10px', borderColor: '#3498db' }} />
            </div>

            <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                <select value={foodCat} onChange={e => setFoodCat(e.target.value)} style={{ ...inputStyle, flex: 1 }}>
                    <option>Cooked Meal</option><option>Raw Ingredients</option><option>Bakery Item</option>
                </select>

                <select value={isVeg ? 'Veg' : 'Non-Veg'} onChange={e => setIsVeg(e.target.value === 'Veg')} style={{ ...inputStyle, flex: 1, background: isVeg ? '#e8f5e9' : '#ffebee', color: isVeg ? '#27ae60' : '#c0392b', fontWeight: 'bold' }}>
                    <option value="Veg">🟢 Veg</option>
                    <option value="Non-Veg">🔴 Non-Veg</option>
                </select>
            </div>

            <div style={{ margin: '10px 0' }}>
                <label style={{ fontWeight: 'bold', color: highContrast ? '#ffd700' : '#2980b9' }}>
                    <input type="checkbox" checked={reqFridge} onChange={e => setReqFridge(e.target.checked)} /> ❄️ Requires Refrigeration?
                </label>
            </div>

            <div style={{ margin: '20px 0', padding: '15px', background: highContrast ? '#222' : '#fff8e1', borderRadius: '8px', border: highContrast ? '1px solid #ffd700' : '1px solid #ffe0b2', textAlign: 'left' }}>
                <h4 style={{ margin: '0 0 10px 0', color: highContrast ? '#ffd700' : '#e67e22' }}>🛡️ Safety Checklist</h4>
                <label style={{ display: 'block' }}><input type="checkbox" checked={isFresh} onChange={e => setIsFresh(e.target.checked)} /> Fresh (6hrs)</label>
                <label style={{ display: 'block' }}><input type="checkbox" checked={isHygienic} onChange={e => setIsHygienic(e.target.checked)} /> Hygienic</label>

                <label style={{ display: 'block', color: highContrast ? '#fff' : '#d63384', marginTop: '10px', fontWeight: 'bold' }}>
                    <input type="checkbox" checked={hasAllergens} onChange={e => setHasAllergens(e.target.checked)} /> ⚠️ Contains Allergens?
                </label>

                {hasAllergens && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', margin: '10px 0 10px 20px' }}>
                        {['Peanuts', 'Dairy', 'Gluten', 'Eggs', 'Soy', 'Shellfish'].map((alg) => (
                            <label key={alg} style={{ background: 'white', padding: '5px 10px', borderRadius: '15px', border: '1px solid #ddd', fontSize: '0.9em', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={allergens.includes(alg)}
                                    onChange={(e) => {
                                        if (e.target.checked) setAllergens([...allergens, alg]);
                                        else setAllergens(allergens.filter(a => a !== alg));
                                    }}
                                    style={{ marginRight: '5px' }}
                                />
                                {alg}
                            </label>
                        ))}
                    </div>
                )}

                <label style={{ display: 'block', marginTop: '10px' }}>Temp: <select value={temperature} onChange={e => setTemperature(e.target.value)}><option>Hot</option><option>Cold</option></select>
                    <button onClick={() => setShowSafetyModal(true)} style={{ background: '#ccc', border: 'none', borderRadius: '50%', width: '25px', height: '25px', cursor: 'pointer', marginLeft: '10px', fontSize: '0.8em' }}>?</button>
                </label>
            </div>

            {!editItem && (
                <input placeholder="Initials (Safety Certify) *" value={donorInitials} onChange={e => setDonorInitials(e.target.value)} style={{ ...inputStyle, marginBottom: '15px', borderColor: donorInitials ? '#27ae60' : '#e74c3c' }} />
            )}

            <button onClick={postDonation} disabled={isUploading} style={buttonStyle('linear-gradient(to right, #27ae60, #2ecc71)')}>
                {isUploading ? 'Waiting for Image...' : (editItem ? 'Update Donation' : 'Post Donation')}
            </button>

            {showPackModal && <PackModal onClose={() => setShowPackModal(false)} />}
            {showSafetyModal && <SafetyModal onClose={() => setShowSafetyModal(false)} />}

        </div>
    );
};

export default Donate;
