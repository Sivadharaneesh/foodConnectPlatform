import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNotification } from './NotificationContext';

const LocationContext = createContext();

export const useLocation = () => useContext(LocationContext);

export const LocationProvider = ({ children }) => {
    const { showToast } = useNotification();
    const [location, setLocation] = useState({ lat: 20.5937, lng: 78.9629 });
    const [isLocating, setIsLocating] = useState(false);
    const [hasLocation, setHasLocation] = useState(false);

    const handleGetLocation = () => {
        if (!navigator.geolocation) return alert("Geolocation is not supported by your browser.");

        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setIsLocating(false);
                setHasLocation(true);
                showToast("Location Found!");
            },
            () => {
                alert("Unable to retrieve your location.");
                setIsLocating(false);
            }
        );
    };

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setHasLocation(true);
            });
        }
    }, []);

    return (
        <LocationContext.Provider value={{
            location,
            setLocation,
            isLocating,
            hasLocation,
            setHasLocation,
            handleGetLocation
        }}>
            {children}
        </LocationContext.Provider>
    );
};
