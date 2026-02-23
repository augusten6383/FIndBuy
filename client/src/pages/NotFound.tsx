import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-emerald-50 flex flex-col items-center justify-center p-4">
            <div className="text-center max-w-lg">
                <div className="relative mb-8">
                    <h1 className="text-9xl font-black text-emerald-100 select-none">404</h1>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl sm:text-4xl font-bold text-gray-800">Page Not Found</span>
                    </div>
                </div>

                <p className="text-gray-600 mb-8 text-lg">
                    Oops! The page you're looking for doesn't exist or has been moved.
                    Let's get you back to shopping.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-emerald-100 text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 transition-colors"
                    >
                        <ArrowLeft size={20} />
                        Go Back
                    </button>

                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                    >
                        <Home size={20} />
                        Back to Home
                    </button>
                </div>
            </div>

            {/* Decorative background elements */}
            <div className="fixed top-0 left-0 w-64 h-64 bg-emerald-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
            <div className="fixed bottom-0 right-0 w-96 h-96 bg-teal-200/20 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none"></div>
        </div>
    );
};

export default NotFound;
