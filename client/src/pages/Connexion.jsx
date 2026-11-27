import { useState } from 'react';
import { api } from '../api.js';

export default function Connexion() {
  const [courriel, setCourriel] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');

  async function envoyer(e) {
    e.preventDefault();
    try {
      const { jeton } = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ courriel, motDePasse }),
      });
      localStorage.setItem('jeton', jeton);
      window.location.href = '/';
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <form className="connexion" onSubmit={envoyer}>
      <h1>Flow</h1>
      <input type="email" placeholder="Courriel" value={courriel} onChange={(e) => setCourriel(e.target.value)} />
      <input type="password" placeholder="Mot de passe" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
      {erreur && <p className="erreur">{erreur}</p>}
      <button type="submit">Se connecter</button>
    </form>
  );
}
