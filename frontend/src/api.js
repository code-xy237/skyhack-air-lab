// Petit client HTTP maison. Rien d'ici n'ajoute de protection cote client :
// toutes les verifications de securite doivent se faire (ou ici, volontairement
// ne pas se faire) cote serveur.

function authHeader() {
  const token = localStorage.getItem('skyhack_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Erreur inconnue');
    error.payload = data;
    throw error;
  }
  return data;
}

export const api = {
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body) => request('/admin-portal/login', { method: 'POST', body: JSON.stringify(body) }),
  adminDashboard: () => request('/admin-portal/dashboard'),
  listFlights: () => request('/api/flights'),
  searchFlights: (origin, destination) =>
    request(`/api/flights/search?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`),
  createBooking: (body) => request('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  myBookings: () => request('/api/bookings/me'),
  getBooking: (id) => request(`/api/bookings/${id}`),
  generateTicket: (bookingId) => request(`/api/tickets/${bookingId}/generate`, { method: 'POST' }),
  listReviews: (flightId) => request(`/api/reviews/${flightId}`),
  postReview: (body) => request('/api/reviews', { method: 'POST', body: JSON.stringify(body) }),
  readDocument: (file) => request(`/api/documents?file=${encodeURIComponent(file)}`),
};
