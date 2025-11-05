import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import HomePage from './pages/HomePage';
import CreatePage from './pages/CreatePage';
import AccountPage from './pages/AccountPage';
import StoryDetailPage from './pages/StoryDetailPage';
import AuthPage from './pages/AuthPage';
import Navbar from './components/Navbar';
import { Toaster } from './components/ui/sonner'; 

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-center" richColors />
      <BrowserRouter>
        {user && <Navbar user={user} onLogout={handleLogout} />}
        <Routes>
          <Route path="/auth" element={!user ? <AuthPage onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/" element={user ? <HomePage /> : <Navigate to="/auth" />} />
          <Route path="/create" element={user ? <CreatePage /> : <Navigate to="/auth" />} />
          <Route path="/account" element={user ? <AccountPage /> : <Navigate to="/auth" />} />
          <Route path="/story/:id" element={user ? <StoryDetailPage /> : <Navigate to="/auth" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;