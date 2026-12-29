/* ================================================================== *
 *  ADRESSE DU SITE, TITRES ET DESCRIPTIONS
 *  Lus par Google et par les réseaux sociaux.
 *
 *  LE JOUR OÙ LE SITE PASSE SUR LGBTREUNION.COM :
 *  remplacez l’adresse ci-dessous, relancez « npm run build », renvoyez dist.
 * ================================================================== */
export const SITE = "https://lgbtreunion.com"; 

export const NOM = "LGBT Réunion";
export const IMAGE = "/partage/accueil.jpg"; // 1200 x 630

// Les fiches des associations et les marches s’ajoutent toutes seules, d’après le Google Sheets (vite-seo.js)
export const PAGES = [
  {
    chemin: "/",
    titre: "LGBT Réunion | Toutes les informations et actualités pour la communauté LGBT de La Réunion.",
    description: "Associations, événements, permanences et réponses à vos questions : toutes les informations pour la communauté LGBT de La Réunion.",
  },
  {
    chemin: "/associations",
    titre: `Associations | ${NOM}`,
    description: "L’annuaire des associations et des centres LGBT de La Réunion, avec leurs actions, leurs contacts et les permanences dans le Nord, l’Est, le Sud et l’Ouest.",
  },
  {
    chemin: "/evenements",
    titre: `Événements | ${NOM}`,
    description: "L’agenda LGBT de La Réunion : marches, sorties, ateliers, rencontres et permanences, mois par mois.",
  },
  {
    chemin: "/mois-des-visibilites",
    titre: `Le mois des visibilités | ${NOM}`,
    description: "Marches, balls, brunchs, tour de l’île et pique-nique arc-en-ciel : le programme du mois des visibilités à La Réunion.",
    image: "/partage/mois-des-visibilites.jpg",
  },
  {
    chemin: "/faq",
    titre: `FAQ | ${NOM}`,
    description: "Coming out, transition, santé, droits, enfant LGBT : des réponses claires et des contacts à La Réunion.",
  },
  {
    chemin: "/mentions",
    titre: `Mentions légales | ${NOM}`,
    description: "Mentions légales du site LGBT Réunion.",
  },
];

// Une seule adresse par page, toujours avec la barre finale : c’est celle que Google retient
export const adresse = (chemin) => `${SITE}${chemin.toLowerCase().replace(/\/+$/, "")}/`;
