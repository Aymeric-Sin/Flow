import { useState } from 'react';
import { api } from '../api.js';
import { ROUTES } from '../constantes.js';
import { enregistrerSession } from '../session.js';

export default function Connexion() {
  const [courriel, setCourriel] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');

  async function envoyer(e) {
    e.preventDefault();

    // Validation : les deux champs sont obligatoires
    if (!courriel.trim() || !motDePasse) {
      setErreur('Le courriel et le mot de passe sont obligatoires');
      return;
    }

    try {
      const { jeton, employe } = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ courriel, motDePasse }),
      });
      enregistrerSession(jeton, employe);
      window.location.href = ROUTES.ACCUEIL;
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <form className="connexion" onSubmit={envoyer}>
      <div className="connexion-logo">
        <img src="/flow-logo.png" alt="Flow" />
      </div>
      <input type="email" aria-label="Courriel" autoComplete="email" placeholder="Courriel" value={courriel} onChange={(e) => setCourriel(e.target.value)} />
      <input type="password" aria-label="Mot de passe" autoComplete="current-password" placeholder="Mot de passe" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
      {erreur && <p className="erreur">{erreur}</p>}
      <button type="submit">Se connecter</button>
    </form>
  );
}
