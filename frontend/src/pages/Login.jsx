import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [flag, setFlag] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setFlag(null);
    try {
      const data = await api.login({ username, password });
      login(data.user, data.token);
      if (data.flag) {
        setFlag(data.flag);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.payload || err.message);
    }
  }

  return (
    <div className="auth-page">
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Nom d'utilisateur" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input placeholder="Mot de passe" type="text" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Se connecter</button>
      </form>
      {flag && (
        <div className="flag-banner">
          Flag obtenu : {flag}
          <div><button onClick={() => navigate('/')}>Continuer</button></div>
        </div>
      )}
      {error && <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>}
      <p className="hint">Comptes de demo : admin/admin123, jlink/password1, marie/marie2024, paul/qwerty</p>
    </div>
  );
}
