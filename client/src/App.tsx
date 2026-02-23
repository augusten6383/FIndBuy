import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import Navbar from './components/Navbar.tsx';
import Home from './pages/Home.tsx';
import Login from './pages/Login.tsx';
import Register from './pages/Register.tsx';
import Dashboard from './pages/Dashboard.tsx';
import StoreDetails from './pages/StoreDetails.tsx';
import LoadingScreen from './components/LoadingScreen.tsx';
import NotFound from './pages/NotFound.tsx';

const ProtectedRoute = ({ children, role }: { children: React.ReactNode, role?: string }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) {
    // Redirect to appropriate home based on role
    return <Navigate to={user.role === 'owner' ? '/dashboard' : '/'} />;
  }
  return <>{children}</>;
};

// Component to redirect to appropriate home based on role
const RoleBasedRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Home />;
  return <Navigate to={user.role === 'owner' ? '/dashboard' : '/home'} />;
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<RoleBasedRedirect />} />
            <Route path="/home" element={<ProtectedRoute role="user"><Home /></ProtectedRoute>} />
            <Route path="/login" element={<main className="max-w-7xl mx-auto py-6 px-4"><Login /></main>} />
            <Route path="/register" element={<main className="max-w-7xl mx-auto py-6 px-4"><Register /></main>} />
            <Route path="/store/:id" element={<main className="max-w-7xl mx-auto py-6 px-4"><StoreDetails /></main>} />
            <Route path="/dashboard" element={<ProtectedRoute role="owner"><main className="max-w-7xl mx-auto py-6 px-4"><Dashboard /></main></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>

        </div>
      </AuthProvider>
    </Router>
  );
};

export default App;
