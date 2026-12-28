import React, { useState } from 'react';
import { api } from '../api.js';

export default function AdminPortal() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [flag, setFlag] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const data = await api.adminLogin({ username, password });
      localStorage.setItem('skyhack_token', data.token);
      if (data.flag) setFlag(data.flag);
      const dash = await api.adminDashboard();
      setDashboard(dash);
    } catch (err) {
      setError(err.payload || err.message);
    }
  }

  return (
    <div className="auth-page">
      <h1>Panel administrateur</h1>
      <p className="hint">Acces reserve. (Indice : identifiants faibles, pas de limitation de tentatives.)</p>
      <form onSubmit={handleSubmit}>
        <input placeholder="Nom d'utilisateur" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Connexion admin</button>
      </form>
      {flag && <div className="flag-banner">Flag obtenu : {flag}</div>}
      {error && <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>}
      {dashboard && (
        <div>
          <h2>Utilisateurs</h2>
          <pre className="error-box">{JSON.stringify(dashboard.users, null, 2)}</pre>
          <h2>Reservations</h2>
          <pre className="error-box">{JSON.stringify(dashboard.bookings, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
