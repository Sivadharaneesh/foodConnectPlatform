import React, { useState, useEffect } from 'react';

const Countdown = ({ createdAt, expiryHours }) => {
    const [timeLeft, setTimeLeft] = useState("");
    const [isUrgent, setIsUrgent] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            const expires = new Date(createdAt).getTime() + (expiryHours * 60 * 60 * 1000);
            const now = Date.now();
            const diff = expires - now;

            if (diff <= 0) {
                setTimeLeft("EXPIRED");
                setIsUrgent(false);
            } else {
                const h = Math.floor(diff / (1000 * 60 * 60));
                const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeft(`${h}h ${m}m ${s}s`);
                setIsUrgent(diff < 3600000); // Less than 1 hour
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [createdAt, expiryHours]);

    return (
        <span style={{
            fontWeight: 'bold',
            color: isUrgent ? '#e74c3c' : 'inherit',
            animation: isUrgent ? 'pulse 1s infinite' : 'none'
        }}>
            ⏳ {timeLeft}
        </span>
    );
};

export default Countdown;
