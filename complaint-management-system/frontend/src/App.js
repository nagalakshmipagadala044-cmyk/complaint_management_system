import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ComplaintDetails from './pages/ComplaintDetails';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Feedback from './pages/Feedback';

function App() {
  return (
    <AuthProvider>
      <ComplaintProvider>
        <BrowserRouter>
          <Navbar />
          <ToastContainer position="top-right" autoClose={3000} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/dashboard"
              element={
                <PrivateRoute roles={['USER']}>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/complaints/:id"
              element={
                <PrivateRoute roles={['USER', 'AGENT', 'ADMIN']}>
                  <ComplaintDetails />
                </PrivateRoute>
              }
            />

            <Route
              path="/agent"
              element={
                <PrivateRoute roles={['AGENT']}>
                  <AgentDashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <PrivateRoute roles={['ADMIN']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />

            <Route
              path="/feedback/:complaintId"
              element={
                <PrivateRoute roles={['USER']}>
                  <Feedback />
                </PrivateRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </ComplaintProvider>
    </AuthProvider>
  );
}

export default App;
