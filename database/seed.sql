-- Flow — données de test (fictives)
-- Exécution : importer dans phpMyAdmin (XAMPP), voir le README
-- Mot de passe de tous les comptes : flow1234

USE flow;

INSERT INTO employe (prenom, nom, courriel, mot_de_passe_hash, role) VALUES
  ('Admin',  'Flow',     'admin@flow.test',        '$2b$10$BV780/WOWm69MEL5rxC7jeATgpU/qdszaUF1raPWZaJtgSZlC1caq', 'admin'),
  ('Julie',  'Tremblay', 'reception@flow.test',    '$2b$10$BV780/WOWm69MEL5rxC7jeATgpU/qdszaUF1raPWZaJtgSZlC1caq', 'receptionniste'),
  ('Sophie', 'Gagnon',   'intervenante@flow.test', '$2b$10$BV780/WOWm69MEL5rxC7jeATgpU/qdszaUF1raPWZaJtgSZlC1caq', 'intervenante'),
  ('Marie',  'Roy',      'marie.roy@flow.test',    '$2b$10$BV780/WOWm69MEL5rxC7jeATgpU/qdszaUF1raPWZaJtgSZlC1caq', 'intervenante');

INSERT INTO boite_vocale (numero_poste, nom, description) VALUES
  ('201', 'Accueil',        'Boîte vocale principale'),
  ('202', 'Rendez-vous',    'Prise et modification de rendez-vous'),
  ('203', 'Contraception',  'Questions administratives sur la contraception'),
  ('204', 'Administration', 'Facturation, documents et autres demandes');

INSERT INTO appelant (telephone, nom_prefere, est_bloque, raison_blocage) VALUES
  ('819-555-0101', 'Camille', FALSE, NULL),
  ('819-555-0102', NULL,      FALSE, NULL),
  ('613-555-0103', 'Léa',     FALSE, NULL),
  ('800-555-0199', NULL,      TRUE,  'Appels répétés frauduleux (arnaque)');

INSERT INTO appel (id_appelant, id_boite, id_employe_assigne, id_employe_createur, source, motif, transcription, statut, priorite, date_reception) VALUES
  (1, 2,    3,    2, 'boite_vocale', 'Demande de rendez-vous',        'Bonjour, j''aimerais prendre un rendez-vous la semaine prochaine. Merci de me rappeler.', 'nouveau',    'normale', NOW() - INTERVAL 2 HOUR),
  (2, 1,    NULL, 2, 'boite_vocale', 'Rappel demandé',                'Bonjour, pouvez-vous me rappeler au sujet de mon dossier?',                                'nouveau',    'haute',   NOW() - INTERVAL 5 HOUR),
  (3, NULL, 4,    2, 'reception',    'Modification de rendez-vous',   NULL,                                                                                         'en_cours',   'normale', NOW() - INTERVAL 1 DAY),
  (1, 4,    3,    2, 'boite_vocale', 'Question de facturation',       'Bonjour, j''ai une question sur une facture reçue par la poste.',                           'en_attente', 'basse',   NOW() - INTERVAL 2 DAY),
  (3, 2,    4,    2, 'boite_vocale', 'Annulation de rendez-vous',     'Je dois annuler mon rendez-vous de jeudi.',                                                  'termine',    'normale', NOW() - INTERVAL 3 DAY);

INSERT INTO note_suivi (id_appel, id_employe, contenu) VALUES
  (3, 4, 'Rappel effectué, nouvelle date proposée. En attente de confirmation.'),
  (4, 3, 'Message laissé. Transfert à l''administration si pas de retour.'),
  (5, 4, 'Rendez-vous annulé dans l''agenda.');

INSERT INTO historique (id_appel, id_employe, action, ancienne_valeur, nouvelle_valeur) VALUES
  (1, 2, 'creation',          NULL,       'nouveau'),
  (1, 2, 'assignation',       NULL,       'Sophie Gagnon'),
  (2, 2, 'creation',          NULL,       'nouveau'),
  (3, 2, 'creation',          NULL,       'nouveau'),
  (3, 4, 'changement_statut', 'nouveau',  'en_cours'),
  (3, 4, 'note',              NULL,       NULL),
  (4, 2, 'creation',          NULL,       'nouveau'),
  (4, 3, 'changement_statut', 'nouveau',  'en_attente'),
  (5, 2, 'creation',          NULL,       'nouveau'),
  (5, 4, 'changement_statut', 'en_cours', 'termine');
