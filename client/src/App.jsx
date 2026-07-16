import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import Layout Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Import Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Categories from './pages/Categories';
import QuizArena from './pages/QuizArena';
import TeamBattleList from './pages/TeamBattleList';
import TeamBattleRoom from './pages/TeamBattleRoom';
import Leaderboard from './pages/Leaderboard';
import AdminDashboard from './pages/AdminDashboard';

// Layout wrapper to inject sidebar/navbar dynamically
const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  
  // Routes that do NOT require the admin/user sidebar dashboard wrapper
  const guestRoutes = ['/', '/login', '/register', '/forgot-password'];
  const isGuestRoute = guestRoutes.includes(location.pathname);

  if (isGuestRoute) {
    return (
      <div className="flex flex-col min-h-screen bg-dark-bg">
        <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} isMobileMenuOpen={sidebarOpen} />
        <main className="flex-1 w-full">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-dark-bg">
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} isMobileMenuOpen={sidebarOpen} />
      
      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        {/* Main Content Area */}
        <main className="flex-1 p-6 md:p-8 min-w-0 md:ml-64 min-h-[calc(100vh-64px)] transition-all duration-300">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <DashboardLayout>
            <Routes>
              {/* Guest / Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Protected User Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/quiz/:categorySlug" element={<QuizArena />} />
                <Route path="/battle" element={<TeamBattleList />} />
                <Route path="/battle/:code" element={<TeamBattleRoom />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
              </Route>

              {/* Protected Admin Routes */}
              <Route element={<ProtectedRoute adminOnly={true} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>

              {/* Fallback Catch-all Route */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </DashboardLayout>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
