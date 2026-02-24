import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import JoinRetailerPage from './pages/JoinRetailerPage';
import JoinVehiclePage from './pages/JoinVehiclePage';
import AIAssistantPage from './pages/AIAssistantPage';
import RetailerDashboard from './components/RoleDashboards/RetailerDashboard';
import WholesalerDashboard from './components/RoleDashboards/WholesalerDashboard';
import VehicleDashboard from './components/RoleDashboards/VehicleDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white">
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/join-retailer" element={<JoinRetailerPage />} />
              <Route path="/join-vehicle" element={<JoinVehiclePage />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/retailer-dashboard" element={
                <ProtectedRoute allowedRoles={['retailer']}>
                  <RetailerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/wholesaler-dashboard" element={
                <ProtectedRoute allowedRoles={['wholesaler']}>
                  <WholesalerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/vehicle-dashboard" element={
                <ProtectedRoute allowedRoles={['vehicle_owner']}>
                  <VehicleDashboard />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;