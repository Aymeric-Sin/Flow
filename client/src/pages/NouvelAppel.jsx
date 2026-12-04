import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function NouvelAppel() {
  const navigate = useNavigate();
  const [boites, setBoites] = useState([]);

  const [telephone, setTelephone] = useState('');
  const [motif, setMotif] = useState('');
  const [source, setSource] = useState('reception');
  const [idBoite, setIdBoite] = useState('');
  const [transcription, setTranscription] = useState('');
  const [priorite, setPriorite] = useState('normale');

  const [erreurs, setErreurs] = useState({}); // une erreur par champ
  const [erreurServeur, setErreurServeur] = useState('');

  useEffect(() => {
    api('/boites-vocales').then(setBoites).catch((err) => setErreurServeur(err.message));
  }, []);

  // Validation : les mêmes règles que le serveur (voir README)
  function valider() {
    const e = {};
    if (telephone.replace(/\D/g, '').length < 10) e.telephone = 'Numéro invalide (10 chiffres minimum)';
    if (!motif.trim()) e.motif = 'Le motif est obligatoire';
    if (source === 'boite_vocale' && !idBoite) e.boite = 'Choisissez la boîte vocale';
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
          id_boite: source === 'boite_vocale' ? Number(idBoite) : null,
          transcription: transcription.trim() || null,
          priorite,
        }),
      });
      navigate(`/appels/${id_appel}`);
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
          <input value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex. : demande de rendez-vous" maxLength={150} />
          {erreurs.motif && <span className="erreur">{erreurs.motif}</span>}
        </label>

        <label>
          Source
          <select value={source} onChange={(e) => setSource(e.target.value)}>
            <option value="reception">Appel pris à la réception</option>
            <option value="boite_vocale">Message d'une boîte vocale</option>
          </select>
        </label>

        {source === 'boite_vocale' && (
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
            <option value="basse">basse</option>
            <option value="normale">normale</option>
            <option value="haute">haute</option>
            <option value="urgente">urgente</option>
          </select>
        </label>

        <label>
          Transcription du message (facultatif)
          <textarea rows="4" value={transcription} onChange={(e) => setTranscription(e.target.value)} />
        </label>

        {erreurServeur && <p className="erreur">{erreurServeur}</p>}
        <button type="submit">Enregistrer l'appel</button>
      </form>
    </>
  );
}
