// App.js
import React from "react";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AdminPanel from "./components/AdminPanel";
import { AuthProvider } from "./components/AuthContext";
import { Toaster } from 'react-hot-toast';
import useLogoutOnClose from './components/LogoutOnClose' // Import the hook

import AdminSignup from "./components/AdminSignup";

// The AppBackButtonHandler needs to be inside Router context
function AppWithRouter() {
  useLogoutOnClose(); // Use the hook here
  
  return (
    <>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/adminpanel" element={<AdminPanel />} />
        <Route path="/admin-signup" element={<AdminSignup />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppWithRouter />
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              style: {
                background: 'green',
              },
            },
            error: {
              duration: 4000,
              style: {
                background: 'red',
              },
            },
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;