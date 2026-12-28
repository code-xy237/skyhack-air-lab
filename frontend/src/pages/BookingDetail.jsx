import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function BookingDetail() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [flag, setFlag] = useState(null);
  const [error, setError] = useState(null);
  const [ticketPreview, setTicketPreview] = useState(null);

  useEffect(() => {
    api
      .getBooking(id)
      .then((data) => {
        setBooking(data.booking);
        if (data.flag) setFlag(data.flag);
      })
      .catch((err) => setError(err.payload || err.message));
  }, [id]);

  async function handleGenerate() {
    try {
      const data = await api.generateTicket(id);
      setTicketPreview(data.preview);
      if (data.flag) setFlag(data.flag);
    } catch (err) {
      setError(err.payload || err.message);
    }
  }

  return (
    <div>
      <h1>Reservation #{id}</h1>
      {flag && <div className="flag-banner">Flag obtenu : {flag}</div>}
      {error && <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>}
      {booking && (
        <div className="flight-card">
          <div>Passager : {booking.passenger_name}</div>
          <div>Vol #{booking.flight_id}</div>
          <div>Statut : {booking.status}</div>
          <div>Appartient a l'utilisateur #{booking.user_id}</div>
        </div>
      )}
      <button onClick={handleGenerate}>Generer le billet (texte)</button>
      {ticketPreview && <pre className="error-box">{ticketPreview}</pre>}
      <p className="hint">
        Essaie de consulter d'autres numeros de reservation (/reservations/1, /reservations/2, ...)
        meme s'ils ne t'appartiennent pas.
      </p>
    </div>
  );
}
