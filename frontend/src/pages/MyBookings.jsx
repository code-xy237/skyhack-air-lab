import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.myBookings().then(setBookings).catch((err) => setError(err.payload || err.message));
  }, []);

  return (
    <div>
      <h1>Mes reservations</h1>
      {error && <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>}
      <ul>
        {bookings.map((b) => (
          <li key={b.id}>
            Reservation #{b.id} - vol #{b.flight_id} - {b.passenger_name} -{' '}
            <Link to={`/reservations/${b.id}`}>Details</Link>
          </li>
        ))}
        {bookings.length === 0 && <p>Aucune reservation pour le moment.</p>}
      </ul>
    </div>
  );
}
