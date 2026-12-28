import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      await api.register({ username, password, email });
      navigate('/login');
    } catch (err) {
      setError(err.payload || err.message);
    }
  }

  return (
    <div className="auth-page">
      <h1>Creer un compte</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Nom d'utilisateur" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">S'inscrire</button>
      </form>
      {error && <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>}
    </div>
  );
}
