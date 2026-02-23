import React from 'react';
import logo from '../assets/findbuy1.svg';

const Logo: React.FC = () => {
    return (
        <div className="flex items-center">
            <img src={logo} alt="Findbuy Logo" className="h-16 w-auto object-contain" />
        </div>
    );
};

export default Logo;
