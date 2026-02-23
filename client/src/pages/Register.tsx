import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, AlertCircle, User, Store } from 'lucide-react';

const Register: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'user' | 'owner'>('user');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(email, password, role);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl mb-4 shadow-lg">
                        <UserPlus className="text-white" size={32} />
                    </div>
                    <h2 className="text-4xl font-black text-gray-900 mb-2">Join LocalFind</h2>
                    <p className="text-gray-600">Create your account and get started</p>
                </div>

                {/* Form Card */}
                <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                    {/* Role Selection */}
                    <div className="mb-8">
                        <label className="block text-sm font-bold text-gray-700 mb-3">Select your role</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setRole('user')}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 ${role === 'user'
                                    ? 'border-emerald-600 bg-gradient-to-br from-emerald-50 to-teal-50 shadow-md'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <User className={`mx-auto mb-2 ${role === 'user' ? 'text-emerald-600' : 'text-gray-400'}`} size={32} />
                                <div className={`font-bold text-sm ${role === 'user' ? 'text-emerald-700' : 'text-gray-500'}`}>
                                    Customer
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setRole('owner')}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 ${role === 'owner'
                                    ? 'border-emerald-600 bg-gradient-to-br from-emerald-50 to-teal-50 shadow-md'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <Store className={`mx-auto mb-2 ${role === 'owner' ? 'text-emerald-600' : 'text-gray-400'}`} size={32} />
                                <div className={`font-bold text-sm ${role === 'owner' ? 'text-emerald-700' : 'text-gray-500'}`}>
                                    Store Owner
                                </div>
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 p-4 mb-6 text-red-700 rounded-xl flex items-center gap-3">
                            <AlertCircle size={20} className="flex-shrink-0" />
                            <span className="text-sm">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="email"
                                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="password"
                                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all outline-none"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creating account...' : 'Sign Up'}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p className="mt-6 text-center text-gray-600">
                    Already have an account?{' '}
                    <Link to="/login" className="text-emerald-600 font-bold hover:text-emerald-700 transition-colors">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
