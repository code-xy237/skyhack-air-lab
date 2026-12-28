import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function Home() {
  const [flights, setFlights] = useState([]);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [flag, setFlag] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.listFlights().then(setFlights).catch(() => {});
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    setError(null);
    setFlag(null);
    try {
      const data = await api.searchFlights(origin, destination);
      setFlights(data.results || []);
      if (data.flag) setFlag(data.flag);
    } catch (err) {
      setError(err.payload || err.message);
    }
  }

  return (
    <div>
      <h1>Rechercher un vol</h1>
      <form className="search-form" onSubmit={handleSearch}>
        <input
          placeholder="Origine (ex: Douala)"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
        />
        <input
          placeholder="Destination (ex: Paris)"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
        <button type="submit">Rechercher</button>
      </form>

      {flag && <div className="flag-banner">Flag obtenu : {flag}</div>}
      {error && (
        <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>
      )}

      <div className="flight-list">
        {flights.map((f, i) => (
          <div className="flight-card" key={f.id ?? i}>
            <div>
              <strong>{f.origin} → {f.destination}</strong>
              <div>{f.airline} · {f.departure_date}</div>
              {/* Affichage brut : si une UNION SELECT a fait remonter d'autres colonnes
                  (ex: password, secret_note), elles s'afficheront ici telles quelles. */}
              {f.password && <div className="leak">password: {f.password}</div>}
              {f.secret_note && <div className="leak">secret_note: {f.secret_note}</div>}
            </div>
            <div className="flight-price">
              <div>{f.price} FCFA</div>
              {f.id && <Link to={`/vols/${f.id}`}>Voir / Reserver</Link>}
            </div>
          </div>
        ))}
        {flights.length === 0 && <p>Aucun vol trouve.</p>}
      </div>
    </div>
  );
}
