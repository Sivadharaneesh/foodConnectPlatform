import React, { useState } from 'react';
import { useUser } from '../contexts/UserContext';
import { useUI } from '../contexts/UIContext';

const Auth = () => {
    const { login, register, loading } = useUser();
    const { t, highContrast, currentCardStyle, inputStyle, buttonStyle, isRTL } = useUI();

    const [isRegistering, setIsRegistering] = useState(false);
    const [regName, setRegName] = useState('');
    const [regEmail, setRegEmail] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regRole, setRegRole] = useState('Donor');
    const [regPhone, setRegPhone] = useState('');
    const [regAddress, setRegAddress] = useState('');
    const [agreeTerms, setAgreeTerms] = useState(false);
    const [regNgoNumber, setRegNgoNumber] = useState('');
    const [agreeCodeOfConduct, setAgreeCodeOfConduct] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showTerms, setShowTerms] = useState(false);

    const handleLogin = async () => {
        await login(regEmail, regPassword);
    };

    const handleRegister = async () => {
        if (!agreeTerms) return alert("⚠️ You must agree to the Terms & Conditions.");
        if (regRole === 'NGO' && !regNgoNumber) return alert("⚠️ NGOs must provide a Registration Number.");
        if (regRole === 'Volunteer' && !agreeCodeOfConduct) return alert("Must agree to Code of Conduct");

        await register({
            name: regName, email: regEmail, password: regPassword, role: regRole,
            phone: regPhone, address: regAddress, ngoRegNumber: regNgoNumber
        });
    };

    const handleForgotPassword = () => {
        const email = prompt("Enter your email to reset password:");
        if (email) alert(`Reset link sent to ${email}`);
    };

    return (
        <div className="card" style={currentCardStyle}>
            <h3 style={{ marginBottom: '15px', color: highContrast ? '#ffd700' : '#2c3e50' }}>{isRegistering ? t.register : t.login}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {isRegistering && <input placeholder="Full Name" value={regName} onChange={e => setRegName(e.target.value)} style={inputStyle} />}
                <input placeholder="Email Address" value={regEmail} onChange={e => setRegEmail(e.target.value)} style={inputStyle} />
                <div style={{ position: 'relative' }}>
                    <input type={showPassword ? "text" : "password"} placeholder="Password" value={regPassword} onChange={e => setRegPassword(e.target.value)} style={{ ...inputStyle, paddingRight: '40px' }} />
                    <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '12px', cursor: 'pointer', fontSize: '1.2em' }}>{showPassword ? '🙈' : '👁️'}</span>
                </div>
                {isRegistering && (
                    <>
                        <input placeholder="📍 Pickup Address" value={regAddress} onChange={e => setRegAddress(e.target.value)} style={inputStyle} />
                        <input placeholder="📞 Phone Number" value={regPhone} onChange={e => setRegPhone(e.target.value)} style={inputStyle} />
                        <select value={regRole} onChange={e => setRegRole(e.target.value)} style={inputStyle}><option>Donor</option><option>NGO</option><option value="Volunteer">Volunteer</option></select>
                        {regRole === 'NGO' && <input placeholder="🏢 NGO Govt Reg. Number (Required)" value={regNgoNumber} onChange={e => setRegNgoNumber(e.target.value)} style={{ ...inputStyle, border: '2px solid #3498db' }} />}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '5px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input type="checkbox" checked={agreeTerms} onChange={e => setAgreeTerms(e.target.checked)} id="terms" />
                                <label htmlFor="terms" style={{ fontSize: '0.9em', color: highContrast ? '#fff' : '#555' }}>I agree to the <span onClick={(e) => { e.preventDefault(); setShowTerms(true); }} style={{ color: highContrast ? '#ffd700' : '#3498db', textDecoration: 'underline', cursor: 'pointer' }}>Terms & Conditions</span></label>
                            </div>
                            {regRole === 'Volunteer' && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input type="checkbox" checked={agreeCodeOfConduct} onChange={e => setAgreeCodeOfConduct(e.target.checked)} id="conduct" />
                                    <label htmlFor="conduct" style={{ fontSize: '0.9em', color: highContrast ? '#fff' : '#555' }}>Agree to Code of Conduct</label>
                                </div>
                            )}
                        </div>
                    </>
                )}
                <div style={{ marginTop: '10px' }}>
                    <button onClick={isRegistering ? handleRegister : handleLogin} disabled={loading} style={{ ...buttonStyle(highContrast ? '#555' : '#2c3e50'), opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'Processing...' : (isRegistering ? t.register : t.login)}
                    </button>
                </div>
                <div style={{ textAlign: 'center', marginTop: '15px', fontSize: '0.9em' }}>
                    <span onClick={() => setIsRegistering(!isRegistering)} style={{ color: highContrast ? '#fff' : '#3498db', cursor: 'pointer', textDecoration: 'underline' }}>{isRegistering ? "Login here" : "Create account"}</span>
                </div>
                {!isRegistering && <div style={{ textAlign: 'center', marginTop: '5px' }}><span onClick={handleForgotPassword} style={{ color: '#3498db', cursor: 'pointer', fontSize: '0.9em' }}>Forgot Password?</span></div>}
            </div>
        </div>
    );
};

export default Auth;
