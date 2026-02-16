import React from 'react';
import { getAvatarColor } from '../utils/helpers';

const UserAvatar = ({ name }) => {
    const initials = name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '??';
    return (
        <div className="avatar-circle" style={{
            width: '40px', height: '40px', borderRadius: '50%', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 'bold', background: getAvatarColor(name || ''), marginRight: '10px'
        }}>
            {initials}
        </div>
    );
};

export default UserAvatar;
