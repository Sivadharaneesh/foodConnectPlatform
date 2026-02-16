export const getStableViews = (id) => {
    if (!id) return 0;
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash % 50) + 1;
};

// Helper to safely compare IDs (whether they are Strings or Objects)
export const isSameUser = (userField, currentUserId) => {
    if (!userField || !currentUserId) return false;
    const idA = userField._id || userField;
    return idA.toString() === currentUserId.toString();
};

export const getAvatarColor = (name) => {
    const colors = ['#e74c3c', '#3498db', '#9b59b6', '#f1c40f', '#2ecc71', '#e67e22', '#1abc9c'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash % colors.length)];
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 9999;

    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance.toFixed(1);
};

export const isUrgent = (createdAt, expiryHours) => {
    const created = new Date(createdAt).getTime();
    const expires = created + (expiryHours * 60 * 60 * 1000);
    const now = Date.now();
    const timeLeft = expires - now;
    return timeLeft > 0 && timeLeft < 3600000;
};

export const isNewUser = (dateString) => {
    if (!dateString) return false;
    const joined = new Date(dateString).getTime();
    const now = Date.now();
    return (now - joined) < 86400000;
};

export const getDonorBadge = (count) => {
    if (count >= 10) return '🏆 Legend';
    if (count >= 5) return '⭐ Super Donor';
    if (count >= 1) return '🥉 Contributor';
    return '🌱 Newbie';
};

export const getCategoryIcon = (cat) => {
    if (cat === 'Cooked') return '🥘';
    if (cat === 'Raw') return '🥦';
    if (cat === 'Bakery') return '🍞';
    return '📦';
};

export const calculateETA = (dist) => {
    const distance = parseFloat(dist);
    if (!distance || distance > 9000) return "N/A";
    const time = (distance / 30) * 60; // Minutes
    return time < 60 ? `${Math.ceil(time)} min` : `${(time / 60).toFixed(1)} hrs`;
};
