import { LANGUE_DATES, TELEPHONE_MIN_CHIFFRES } from './constantes.js';

// Date et heure lisibles. Un seul endroit à changer pour modifier l'affichage des dates partout.
export function formaterDate(date) {
  return new Date(date).toLocaleString(LANGUE_DATES);
}

// Un téléphone est valide s'il contient assez de chiffres (les tirets et espaces sont permis)
export function telephoneValide(telephone) {
  return telephone.replace(/\D/g, '').length >= TELEPHONE_MIN_CHIFFRES;
}

// Nom d'employé pour une adresse : sans espaces ni accents (ex. « Julie Tremblay » -> « JulieTremblay »)
export function nomPourUrl(texte) {
  return texte.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '');
}
