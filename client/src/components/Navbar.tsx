import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { LogOut, User, Store } from 'lucide-react';
import Logo from './Logo';

const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const handleLogout = () => {
        logout();
        navigate('/login');
    };
    return (
        <nav className="bg-white shadow-sm border-b px-4 h-20 flex items-center justify-between">
            <Link to={user?.role === 'owner' ? '/dashboard' : '/'} className="flex items-center gap-3">
                <Logo />

            </Link>
            <div className="flex items-center gap-4">
                {user ? (
                    <>
                        {user.role === 'owner' && (
                            <Link to="/dashboard" className="text-gray-600 flex items-center gap-1">
                                <Store size={18} />
                                <span className="hidden md:inline">Dashboard</span>
                            </Link>
                        )}
                        <span className="text-sm text-gray-500 flex items-center gap-1">
                            <User size={18} />
                            <span className="hidden md:inline">{user.email}</span>
                        </span>
                        <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 p-1">
                            <LogOut size={18} />
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="text-gray-600">Login</Link>
                        <Link to="/register" className="bg-emerald-600 text-white px-4 py-2 rounded-lg">Join</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
