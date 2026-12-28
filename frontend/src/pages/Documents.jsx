import React, { useState } from 'react';
import { api } from '../api.js';

export default function Documents() {
  const [file, setFile] = useState('conditions-generales.txt');
  const [result, setResult] = useState(null);
  const [flag, setFlag] = useState(null);
  const [error, setError] = useState(null);

  async function handleFetch(e) {
    e.preventDefault();
    setError(null);
    setFlag(null);
    try {
      const data = await api.readDocument(file);
      setResult(data.content);
      if (data.flag) setFlag(data.flag);
    } catch (err) {
      setError(err.payload || err.message);
    }
  }

  return (
    <div>
      <h1>Documents utiles</h1>
      <p>Consulte nos documents publics (conditions generales, guides...).</p>
      <form onSubmit={handleFetch} className="search-form">
        <input value={file} onChange={(e) => setFile(e.target.value)} />
        <button type="submit">Ouvrir</button>
      </form>
      {flag && <div className="flag-banner">Flag obtenu : {flag}</div>}
      {error && <pre className="error-box">{JSON.stringify(error, null, 2)}</pre>}
      {result && <pre className="error-box">{result}</pre>}
    </div>
  );
}
