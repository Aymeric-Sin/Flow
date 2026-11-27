-- Flow — schéma de la base de données (MySQL 8)
-- Exécution : importer dans phpMyAdmin (XAMPP), voir le README

DROP DATABASE IF EXISTS flow;
CREATE DATABASE flow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE flow;

CREATE TABLE employe (
  id_employe        INT AUTO_INCREMENT PRIMARY KEY,
  prenom            VARCHAR(50)  NOT NULL,
  nom               VARCHAR(50)  NOT NULL,
  courriel          VARCHAR(100) NOT NULL UNIQUE,
  mot_de_passe_hash VARCHAR(255) NOT NULL,
  role              ENUM('admin', 'receptionniste', 'intervenante') NOT NULL DEFAULT 'intervenante',
  actif             BOOLEAN      NOT NULL DEFAULT TRUE,
  date_creation     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE boite_vocale (
  id_boite     INT AUTO_INCREMENT PRIMARY KEY,
  numero_poste VARCHAR(10)  NOT NULL UNIQUE,
  nom          VARCHAR(50)  NOT NULL,
  description  VARCHAR(255)
) ENGINE = InnoDB;

CREATE TABLE appelant (
  id_appelant    INT AUTO_INCREMENT PRIMARY KEY,
  telephone      VARCHAR(20)  NOT NULL UNIQUE,
  nom_prefere    VARCHAR(100),
  est_bloque     BOOLEAN      NOT NULL DEFAULT FALSE,
  raison_blocage VARCHAR(255),
  date_creation  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

CREATE TABLE appel (
  id_appel            INT AUTO_INCREMENT PRIMARY KEY,
  id_appelant         INT NOT NULL,
  id_boite            INT NULL,
  id_employe_assigne  INT NULL,
  id_employe_createur INT NOT NULL,
  source              ENUM('boite_vocale', 'reception') NOT NULL,
  motif               VARCHAR(150) NOT NULL,
  transcription       TEXT,
  statut              ENUM('nouveau', 'en_cours', 'en_attente', 'termine') NOT NULL DEFAULT 'nouveau',
  priorite            ENUM('basse', 'normale', 'haute', 'urgente') NOT NULL DEFAULT 'normale',
  date_reception      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  date_maj            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  archive             BOOLEAN  NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_appel_appelant FOREIGN KEY (id_appelant)
    REFERENCES appelant (id_appelant) ON DELETE RESTRICT,
  CONSTRAINT fk_appel_boite FOREIGN KEY (id_boite)
    REFERENCES boite_vocale (id_boite) ON DELETE SET NULL,
  CONSTRAINT fk_appel_assigne FOREIGN KEY (id_employe_assigne)
    REFERENCES employe (id_employe) ON DELETE SET NULL,
  CONSTRAINT fk_appel_createur FOREIGN KEY (id_employe_createur)
    REFERENCES employe (id_employe) ON DELETE RESTRICT,
  INDEX idx_appel_statut (statut),
  INDEX idx_appel_priorite (priorite)
) ENGINE = InnoDB;

CREATE TABLE note_suivi (
  id_note       INT AUTO_INCREMENT PRIMARY KEY,
  id_appel      INT  NOT NULL,
  id_employe    INT  NOT NULL,
  contenu       TEXT NOT NULL,
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_note_appel FOREIGN KEY (id_appel)
    REFERENCES appel (id_appel) ON DELETE CASCADE,
  CONSTRAINT fk_note_employe FOREIGN KEY (id_employe)
    REFERENCES employe (id_employe) ON DELETE RESTRICT
) ENGINE = InnoDB;

CREATE TABLE historique (
  id_historique   INT AUTO_INCREMENT PRIMARY KEY,
  id_appel        INT NOT NULL,
  id_employe      INT NOT NULL,
  action          ENUM('creation', 'assignation', 'transfert', 'changement_statut',
                       'changement_priorite', 'note', 'archivage') NOT NULL,
  ancienne_valeur VARCHAR(100),
  nouvelle_valeur VARCHAR(100),
  date_action     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_appel FOREIGN KEY (id_appel)
    REFERENCES appel (id_appel) ON DELETE CASCADE,
  CONSTRAINT fk_hist_employe FOREIGN KEY (id_employe)
    REFERENCES employe (id_employe) ON DELETE RESTRICT
) ENGINE = InnoDB;
