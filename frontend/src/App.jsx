import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import FlightDetail from './pages/FlightDetail.jsx';
import MyBookings from './pages/MyBookings.jsx';
import BookingDetail from './pages/BookingDetail.jsx';
import AdminPortal from './pages/AdminPortal.jsx';
import Documents from './pages/Documents.jsx';

function Nav() {
  const { user, logout } = useAuth();
  return (
    <nav className="nav">
      <Link to="/" className="brand">SkyHack Air</Link>
      <div className="nav-links">
        <Link to="/">Vols</Link>
        <Link to="/documents">Documents</Link>
        {user ? (
          <>
            <Link to="/mes-reservations">Mes reservations</Link>
            <span className="nav-user">{user.username} ({user.role})</span>
            <button onClick={logout}>Deconnexion</button>
          </>
        ) : (
          <>
            <Link to="/login">Connexion</Link>
            <Link to="/register">Inscription</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Nav />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/vols/:id" element={<FlightDetail />} />
          <Route path="/mes-reservations" element={<MyBookings />} />
          <Route path="/reservations/:id" element={<BookingDetail />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/admin-portal/login" element={<AdminPortal />} />
        </Routes>
      </main>
      <footer className="footer">
        Lab de securite local - toutes les donnees sont fictives. Ne jamais deployer publiquement.
      </footer>
    </AuthProvider>
  );
}
