import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks/useApi.js';
import {
  ROUTES, PRIORITE, PRIORITES, SOURCE, MOTIF_LONGUEUR_MAX, TRANSCRIPTION_LIGNES, TELEPHONE_MIN_CHIFFRES,
} from '../constantes.js';
import { telephoneValide } from '../utils.js';

export default function NouvelAppel() {
  const navigate = useNavigate();
  const { donnees: boites, erreur: erreurBoites } = useApi('/boites-vocales', []);

  const [telephone, setTelephone] = useState('');
  const [motif, setMotif] = useState('');
  const [source, setSource] = useState(SOURCE.RECEPTION);
  const [idBoite, setIdBoite] = useState('');
  const [transcription, setTranscription] = useState('');
  const [priorite, setPriorite] = useState(PRIORITE.NORMALE);

  const [erreurs, setErreurs] = useState({}); // une erreur par champ
  const [erreurServeur, setErreurServeur] = useState('');

  // Validation : les mêmes règles que le serveur (voir README)
  function valider() {
    const e = {};
    if (!telephoneValide(telephone)) e.telephone = `Numéro invalide (${TELEPHONE_MIN_CHIFFRES} chiffres minimum)`;
    if (!motif.trim()) e.motif = 'Le motif est obligatoire';
    if (source === SOURCE.BOITE_VOCALE && !idBoite) e.boite = 'Choisissez la boîte vocale';
    return e;
  }

  async function envoyer(e) {
    e.preventDefault();
    setErreurServeur('');

    const erreursTrouvees = valider();
    setErreurs(erreursTrouvees);
    if (Object.keys(erreursTrouvees).length > 0) return;

    try {
      const { id_appel } = await api('/appels', {
        method: 'POST',
        body: JSON.stringify({
          telephone,
          motif,
          source,
          id_boite: source === SOURCE.BOITE_VOCALE ? Number(idBoite) : null,
          transcription: transcription.trim() || null,
          priorite,
        }),
      });
      navigate(ROUTES.APPEL(id_appel));
    } catch (err) {
      setErreurServeur(err.message);
    }
  }

  return (
    <>
      <h1>Nouvel appel</h1>
      <form className="formulaire" onSubmit={envoyer} noValidate>
        <label>
          Téléphone *
          <input value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="819-555-0123" />
          {erreurs.telephone && <span className="erreur">{erreurs.telephone}</span>}
        </label>

        <label>
          Motif *
          <input value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex. : demande de rendez-vous" maxLength={MOTIF_LONGUEUR_MAX} />
          {erreurs.motif && <span className="erreur">{erreurs.motif}</span>}
        </label>

        <label>
          Source
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            <option value={SOURCE.RECEPTION}>Appel pris à la réception</option>
            <option value={SOURCE.BOITE_VOCALE}>Message d'une boîte vocale</option>
          </select>
        </label>

        {source === SOURCE.BOITE_VOCALE && (
          <label>
            Boîte vocale *
            <select value={idBoite} onChange={(e) => setIdBoite(e.target.value)}>
              <option value="">Choisir…</option>
              {boites.map((b) => (
                <option key={b.id_boite} value={b.id_boite}>{b.numero_poste} — {b.nom}</option>
              ))}
            </select>
            {erreurs.boite && <span className="erreur">{erreurs.boite}</span>}
          </label>
        )}

        <label>
          Priorité
          <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
            {PRIORITES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>

        <label>
          Transcription du message (facultatif)
          <textarea rows={TRANSCRIPTION_LIGNES} value={transcription} onChange={(e) => setTranscription(e.target.value)} />
        </label>

        {(erreurServeur || erreurBoites) && <p className="erreur">{erreurServeur || erreurBoites}</p>}
        <button type="submit">Enregistrer l'appel</button>
      </form>
    </>
  );
}
