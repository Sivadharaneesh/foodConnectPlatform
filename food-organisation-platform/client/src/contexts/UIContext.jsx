import React, { createContext, useState, useContext, useEffect } from 'react';
import { translations } from '../utils/translations';

const UIContext = createContext();

export const useUI = () => useContext(UIContext);

export const UIProvider = ({ children }) => {
    // UX Settings
    const [lang, setLang] = useState(localStorage.getItem('app_lang') || 'en');
    const [highContrast, setHighContrast] = useState(localStorage.getItem('app_theme') === 'dark');
    const [liteMode, setLiteMode] = useState(false);
    const [fontSize, setFontSize] = useState('font-md');
    const [isRTL, setIsRTL] = useState(false);
    const [showTerms, setShowTerms] = useState(false);
    const [showPrivacy, setShowPrivacy] = useState(false);
    const [showHelp, setShowHelp] = useState(false);

    const t = translations[lang];

    const cycleFontSize = () => {
        if (fontSize === 'font-sm') setFontSize('font-md');
        else if (fontSize === 'font-md') setFontSize('font-lg');
        else if (fontSize === 'font-lg') setFontSize('font-xl');
        else setFontSize('font-sm');
    };

    useEffect(() => {
        localStorage.setItem('app_lang', lang);
        localStorage.setItem('app_theme', highContrast ? 'dark' : 'light');
    }, [lang, highContrast]);

    // Styles
    const currentCardStyle = highContrast
        ? { background: 'black', color: '#ffd700', border: '2px solid #ffd700', padding: '25px', marginBottom: '25px', borderRadius: '12px' }
        : { background: 'rgba(255, 255, 255, 0.95)', padding: '25px', marginBottom: '25px', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.08)', backdropFilter: 'blur(5px)' };

    const currentBodyStyle = highContrast
        ? { backgroundColor: '#111', minHeight: '100vh', color: '#ffd700' }
        : { backgroundColor: '#f4f4f4', minHeight: '100vh' };

    const buttonStyle = (background) => ({ width: '100%', padding: '12px', background: background, color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', fontSize: '1em' });
    const actionButtonStyle = (background) => ({ ...buttonStyle(background), width: 'auto', padding: '10px 20px', borderRadius: '30px', fontSize: '0.9em' });
    const inputStyle = { width: '100%', padding: '12px 15px', borderRadius: '6px', border: '1px solid #e0e0e0', boxSizing: 'border-box', fontSize: '1em', outline: 'none' };


    return (
        <UIContext.Provider value={{
            lang, setLang,
            highContrast, setHighContrast,
            liteMode, setLiteMode,
            fontSize, setFontSize,
            isRTL, setIsRTL,
            showTerms, setShowTerms,
            showPrivacy, setShowPrivacy,
            showHelp, setShowHelp,
            cycleFontSize,
            t,
            currentCardStyle,
            currentBodyStyle,
            buttonStyle,
            actionButtonStyle,
            inputStyle
        }}>
            {children}
        </UIContext.Provider>
    );
};
