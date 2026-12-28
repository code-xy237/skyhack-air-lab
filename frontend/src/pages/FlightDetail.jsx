import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function FlightDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [passengerName, setPassengerName] = useState('');
  const [reviews, setReviews] = useState([]);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api.listFlights().then((flights) => {
      setFlight(flights.find((f) => String(f.id) === id));
    });
    refreshReviews();
  }, [id]);

  function refreshReviews() {
    api.listReviews(id).then(setReviews).catch(() => {});
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      const res = await api.createBooking({ flight_id: id, passenger_name: passengerName });
      setMessage(`Reservation creee (#${res.bookingId})`);
      navigate(`/reservations/${res.bookingId}`);
    } catch (err) {
      setMessage(JSON.stringify(err.payload || err.message));
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    try {
      await api.postReview({ flight_id: id, username: user ? user.username : 'anonyme', comment });
      setComment('');
      refreshReviews();
    } catch (err) {
      setMessage(JSON.stringify(err.payload || err.message));
    }
  }

  if (!flight) return <p>Chargement...</p>;

  return (
    <div>
      <h1>{flight.origin} → {flight.destination}</h1>
      <p>{flight.airline} · {flight.departure_date} · {flight.price} FCFA · {flight.seats_available} places</p>

      <h2>Reserver</h2>
      <form onSubmit={handleBook} className="search-form">
        <input
          placeholder="Nom du passager"
          value={passengerName}
          onChange={(e) => setPassengerName(e.target.value)}
        />
        <button type="submit">Reserver</button>
      </form>
      {message && <p>{message}</p>}

      <h2>Avis des voyageurs</h2>
      <form onSubmit={handleReview} className="search-form">
        <input
          placeholder="Votre avis"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button type="submit">Publier</button>
      </form>
      <div className="reviews">
        {reviews.map((r) => (
          <div className="review" key={r.id}>
            <strong>{r.username}</strong>
            {/* VULN: XSS stockee - le commentaire est injecte tel quel dans le DOM,
                sans aucun echappement. Un avis contenant <script>...</script> ou
                <img src=x onerror=...> s'executera dans le navigateur de tout visiteur. */}
            <div dangerouslySetInnerHTML={{ __html: r.comment }} />
          </div>
        ))}
      </div>
    </div>
  );
}
