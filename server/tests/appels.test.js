// Tests de bout en bout de l'API (serveur + vraie base MySQL).
// Prérequis : MySQL démarré, base "flow" créée avec schema.sql et seed.sql, fichier server/.env rempli.
// Lancer : npm test (dans le dossier server)
// Les tests créent leurs propres données et les suppriment à la fin.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET ??= 'secret-de-test';
const { default: app } = await import('../src/app.js');
const { default: db } = await import('../src/config/db.js');

let serveur;
let url;
const jetons = {};
const TELEPHONE_TEST = '819-555-9999';

// Petite fonction pour appeler l'API : retourne { statut, donnees }
async function appeler(methode, chemin, corps, jeton) {
  const reponse = await fetch(url + chemin, {
    method: methode,
    headers: {
      'Content-Type': 'application/json',
      ...(jeton && { Authorization: 'Bearer ' + jeton }),
    },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  return { statut: reponse.status, donnees: await reponse.json() };
}

async function connecter(courriel) {
  const { donnees } = await appeler('POST', '/auth/login', { courriel, motDePasse: 'flow1234' });
  return donnees.jeton;
}

async function actionsHistorique(idAppel) {
  const [lignes] = await db.query(
    'SELECT action FROM historique WHERE id_appel = ? ORDER BY id_historique',
    [idAppel]
  );
  return lignes.map((l) => l.action);
}

before(async () => {
  serveur = app.listen(0);
  url = `http://localhost:${serveur.address().port}/api`;
  jetons.admin = await connecter('admin@flow.test');
  jetons.reception = await connecter('reception@flow.test');
  jetons.intervenante = await connecter('intervenante@flow.test');
});

after(async () => {
  // Nettoyage au cas où un test aurait échoué avant sa suppression
  await db.query('DELETE FROM appel WHERE id_appelant IN (SELECT id_appelant FROM appelant WHERE telephone = ?)', [TELEPHONE_TEST]);
  await db.query('DELETE FROM appelant WHERE telephone = ?', [TELEPHONE_TEST]);
  serveur.close();
  await db.end();
});

// ---------- Authentification ----------

test('connexion refusée avec un mauvais mot de passe', async () => {
  const { statut } = await appeler('POST', '/auth/login', { courriel: 'admin@flow.test', motDePasse: 'mauvais' });
  assert.equal(statut, 401);
});

test('les routes des appels demandent d\'être connecté', async () => {
  const { statut } = await appeler('GET', '/appels');
  assert.equal(statut, 401);
});

// ---------- Lecture ----------

test('la liste des appels et les 4 boîtes vocales sont lisibles', async () => {
  const appels = await appeler('GET', '/appels', null, jetons.reception);
  assert.equal(appels.statut, 200);
  assert.ok(appels.donnees.length >= 1);

  const boites = await appeler('GET', '/boites-vocales', null, jetons.reception);
  assert.equal(boites.donnees.length, 4);
});

// ---------- Validation ----------

test('création refusée si les champs sont invalides', async () => {
  const sansMotif = await appeler('POST', '/appels', { telephone: TELEPHONE_TEST, source: 'reception' }, jetons.reception);
  assert.equal(sansMotif.statut, 400);

  const mauvaiseSource = await appeler('POST', '/appels', { telephone: TELEPHONE_TEST, motif: 'Test', source: 'autre' }, jetons.reception);
  assert.equal(mauvaiseSource.statut, 400);

  const telephoneCourt = await appeler('POST', '/appels', { telephone: '123', motif: 'Test', source: 'reception' }, jetons.reception);
  assert.equal(telephoneCourt.statut, 400);
});

// ---------- Cycle de vie complet d'un appel (CRUD) ----------

test('créer, lire, modifier, assigner, noter, archiver et supprimer un appel', async () => {
  // Create
  const creation = await appeler('POST', '/appels',
    { telephone: TELEPHONE_TEST, motif: 'Appel de test', source: 'reception' }, jetons.reception);
  assert.equal(creation.statut, 201);
  const id = creation.donnees.id_appel;

  // Read
  const lecture = await appeler('GET', `/appels/${id}`, null, jetons.reception);
  assert.equal(lecture.donnees.statut, 'nouveau');
  assert.equal(lecture.donnees.priorite, 'normale');

  // Update : statut invalide refusé, statut et priorité valides acceptés
  const invalide = await appeler('PUT', `/appels/${id}`, { statut: 'fini' }, jetons.reception);
  assert.equal(invalide.statut, 400);
  await appeler('PUT', `/appels/${id}`, { statut: 'en_cours', priorite: 'urgente' }, jetons.reception);

  // Assignation puis transfert
  await appeler('PATCH', `/appels/${id}/assigner`, { id_employe: 3 }, jetons.reception);
  await appeler('PATCH', `/appels/${id}/assigner`, { id_employe: 4 }, jetons.reception);

  // Note : vide refusée, valide acceptée
  const noteVide = await appeler('POST', `/appels/${id}/notes`, { contenu: '  ' }, jetons.intervenante);
  assert.equal(noteVide.statut, 400);
  const note = await appeler('POST', `/appels/${id}/notes`, { contenu: 'Rappelée' }, jetons.intervenante);
  assert.equal(note.statut, 201);

  // Archivage refusé tant que l'appel n'est pas terminé
  const tropTot = await appeler('PATCH', `/appels/${id}/archiver`, null, jetons.reception);
  assert.equal(tropTot.statut, 400);
  await appeler('PUT', `/appels/${id}`, { statut: 'termine' }, jetons.reception);
  const archivage = await appeler('PATCH', `/appels/${id}/archiver`, null, jetons.reception);
  assert.equal(archivage.statut, 200);

  // L'appel archivé n'apparaît plus dans la liste
  const liste = await appeler('GET', '/appels', null, jetons.reception);
  assert.ok(!liste.donnees.some((a) => a.id_appel === id));

  // Chaque action a laissé une trace dans l'historique
  assert.deepEqual(await actionsHistorique(id), [
    'creation', 'changement_statut', 'changement_priorite', 'assignation', 'transfert',
    'note', 'changement_statut', 'archivage',
  ]);

  // Delete : refusé à une non-admin, accepté à l'admin
  const refuse = await appeler('DELETE', `/appels/${id}`, null, jetons.reception);
  assert.equal(refuse.statut, 403);
  const suppression = await appeler('DELETE', `/appels/${id}`, null, jetons.admin);
  assert.equal(suppression.statut, 200);
  const apres = await appeler('GET', `/appels/${id}`, null, jetons.admin);
  assert.equal(apres.statut, 404);
});

// ---------- Suppression d'une note ----------

test('seul l\'auteur d\'une note ou un admin peut la supprimer', async () => {
  const creation = await appeler('POST', '/appels',
    { telephone: TELEPHONE_TEST, motif: 'Test notes', source: 'reception' }, jetons.reception);
  const id = creation.donnees.id_appel;
  const note = await appeler('POST', `/appels/${id}/notes`, { contenu: 'Ma note' }, jetons.intervenante);
  const idNote = note.donnees.id_note;

  const autre = await appeler('DELETE', `/appels/${id}/notes/${idNote}`, null, jetons.reception);
  assert.equal(autre.statut, 403);

  const auteur = await appeler('DELETE', `/appels/${id}/notes/${idNote}`, null, jetons.intervenante);
  assert.equal(auteur.statut, 200);

  await appeler('DELETE', `/appels/${id}`, null, jetons.admin);
});
