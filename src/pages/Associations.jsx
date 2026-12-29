import React, { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

/*
 *  ANNUAIRE DES ASSOCIATIONS : tout est dans ce fichier.
 *
 *  Dans App.jsx, une seule route suffit. L’étoile à la fin est indispensable :
 *  elle ouvre aussi les fiches, comme /associations/pilon.
 *
 *    import Associations from "./pages/Associations";
 *    <Route path="/associations/*" element={<Associations />} />
 */

/* ================================================================== *
 *  1. VOS LIENS GOOGLE SHEETS
 * ================================================================== */
// Fichier > Partager > Publier sur le Web > choisir l’onglet > CSV.
// Tant que les liens sont vides, la page utilise les données ci-dessous.
// Elles servent aussi de secours si Google ne répond pas.
const SHEET_ASSOCIATIONS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAz2NfVvaU2vvTJlbo-056LpVMv825Q2-rSWbdwfxhZ8hZPDJT47XGhz5gktQJlneccdz_anN4Lq3w/pub?gid=990744076&single=true&output=csv";
const SHEET_PERMANENCES = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAz2NfVvaU2vvTJlbo-056LpVMv825Q2-rSWbdwfxhZ8hZPDJT47XGhz5gktQJlneccdz_anN4Lq3w/pub?gid=2105072619&single=true&output=csv";

/* ================================================================== *
 *  2. DONNÉES (mêmes colonnes que le Google Sheets)
 * ================================================================== */
const ASSOCIATIONS = [
  {
    Publier: "oui",
    Nom: "Centre LGBT Nord",
    Type: "Centre",
    Accroche: "Un espace de solidarité et de culture au cœur de Saint-Denis.",
    Présentation: `Le local du 11 allée des Jaspes est mis à disposition par la Ville de Saint-Denis. Ouvert en 2021, il a été touché par un incendie criminel en 2023, puis rénové.
Depuis janvier 2026, Pilon porte le centre et le copilote avec Requeer, Kwir Mouvman et Timizé.`,
    Public: `Personnes LGBTQIA+
Proches et familles`,
    Zones: "Nord",
    Ville: "Saint-Denis",
    Adresse: "11 allée des Jaspes, La Source, Saint-Denis",
    Horaires: "Du lundi au vendredi, de 9 h à 16 h",
    Besoins: "Être écouté·e, Me faire dépister, Sortir et rencontrer, Culture et danse, Transidentité, Démarches et emploi",
    "Année de création": "2021",
    Chiffres: `+ de 2000 | personnes venues en 2026
9 | personnes par jour en moyenne
181 | personnes venues pour la première fois en 2026`,
    Actions: `Permanences psychologiques | 2 fois par mois, gratuites et confidentielles
Assistance sociale | 1 fois par mois
Aide aux démarches administratives | Avec Timizé
Insertion professionnelle | Pour retrouver le chemin de l’emploi
Cuisine et couture | Avec le Club des mamies
Vie sociale | Soirées jeux, ateliers créatifs, espaces de parole
Dépistage`,
    Téléphone: "06 93 87 30 50",
    Site: "https://www.pilon.re/Centre",
    Logo: "/associations/centre-lgbt-nord-logo.png",
    Photo: "/associations/centre-lgbt-nord.jpg",
    Couleur: "#a8321f",
  },
  {
    Publier: "oui",
    Nom: "La Kaz Masikrok",
    Type: "Centre",
    Accroche: "Le centre LGBT du Sud, à Terre-Sainte.",
    Présentation: `La Kaz Masikrok est née d’un constat : les personnes du Sud accédaient plus difficilement aux ressources du centre de Saint-Denis.
Le Planning familial 974 porte le centre. Pilon, Requeer, Le FAAR et Kwir Zone participent à son pilotage.`,
    Public: `Personnes LGBTQIA+
Proches et familles`,
    Zones: "Sud",
    Ville: "Saint-Pierre",
    Adresse: "59 avenue Président Mitterrand, Terre-Sainte, Saint-Pierre",
    Horaires: "Horaires du mois sur Instagram et Facebook",
    Besoins: "Être écouté·e, Me faire dépister, Sortir et rencontrer, Culture et danse, Transidentité",
    Actions: `Psychologue et assistante sociale | 3 fois par mois
Dépistage rapide | Et un CeGIDD 1 fois par mois
Entretiens | Vie affective, relationnelle et sexuelle
Bibliothèque | Livres à consulter sur place
Ateliers`,
    "Temps forts": "Marche des visibilités du Sud",
    Téléphone: "06 93 52 84 90",
    Instagram: "https://www.instagram.com/lakazmasikrok/",
    Facebook: "https://www.facebook.com/people/La-Kaz-Masikrok/61586966760089/",
    Logo: "/associations/la-kaz-masikrok-logo.png",
    Couleur: "#6d1a86",
  },
  {
    Publier: "oui",
    "Mise en avant": "1",
    Nom: "Pilon",
    Type: "Association",
    Accroche: "Contre le rejet familial et social des personnes LGBT, avec la famille et la culture créole.",
    Présentation: `Pilon est née au lendemain de la première marche des visibilités de Saint-Denis, en 2021. Tout a commencé par un groupe d’amis et un pique-nique arc-en-ciel, une idée de la maman du fondateur pour réunir les familles.
Le pilon est offert aux jeunes mariés qui fondent un foyer. C’est aussi une insulte homophobe en créole mauricien et seychellois, que l’association a choisi de se réapproprier.
Pilon porte le Centre LGBT Nord. Le créole, le maloya et la cuisine rythment ses projets, et son Club des mamies fait se rencontrer jeunes LGBT et aînées isolées.`,
    Public: `Personnes LGBTQIA+
Familles et proches
Seniors isolées`,
    Zones: "Nord, Sud, Ouest",
    Ville: "Saint-Denis",
    Adresse: "11 allée des Jaspes, La Source, Saint-Denis",
    Horaires: "Du lundi au vendredi, de 9 h à 16 h",
    Besoins: "Être écouté·e, Me faire dépister, Sortir et rencontrer, Culture et danse, Former et intervenir, Démarches et emploi",
    "Année de création": "2021",
    Chiffres: `+ de 4000 | personnes touchées en 2026
135 | adhérents
70 | bénévoles`,
    Actions: `Santé sociale | Club des mamies, soirées jeux, pique-niques, lutte contre l’isolement
Santé mentale | Permanences psychologiques, formation aux premiers secours en santé mentale
Santé sexuelle | Information, dépistage, permanences au CHU et au CHOR
Santé financière | Pilon vers l’emploi, éducation financière
Santé physique | Volley Rose, randonnée, camping
Culture créole | Maloya Kwir, séga, ateliers cuisine et couture`,
    "Temps forts": `Insertion professionnelle | 2 programmes de 3 mois
Pique-niques arc-en-ciel | À Cilaos, à Maurice et à Nantes
Week-end du vivre-ensemble
Ateliers cuisine | Tous les mois`,
    Projets: `Proposer un espace d’accueil, d’écoute et d’accompagnement dans l’Est
Poursuivre les permanences de santé sexuelle au CHU et au CHOR
Partager son approche dans d’autres territoires ultramarins`,
    Téléphone: "06 93 87 30 50",
    Site: "https://www.pilon.re/",
    Instagram: "https://www.instagram.com/pilon_reunion/",
    Facebook: "https://www.facebook.com/associationpilon",
    YouTube: "https://www.youtube.com/@AssociationPilon",
    TikTok: "https://www.tiktok.com/@association.pilon",
    Logo: "/associations/pilon-logo.png",
    Photo: "/associations/pilon.jpg",
    "Autres photos": `/associations/pilon-2.jpg | Pique-nique arc-en-ciel
/associations/pilon-3.jpg | Maloya Kwir
/associations/pilon-4.jpg | Atelier cuisine
/associations/pilon-5.jpg | Week-end du vivre-ensemble
/associations/pilon-6.jpg | Insertion professionnelle`,
    Couleur: "#7a430c",
  },
  {
    Publier: "oui",
    "Mise en avant": "3",
    Nom: "Requeer",
    Type: "Association",
    Accroche: "Visibilité, culture et mémoire kwir réunionnaise.",
    Présentation: `Créée en 2020, Requeer offre des espaces d’expression et de visibilité aux artistes et aux personnes LGBTQIA+.
Elle ouvre l’accès à la culture et aux œuvres LGBTQIA+ à toutes et tous, sur toute l’île. Elle préserve et transmet aussi la mémoire kwir réunionnaise à travers ses archives.`,
    Public: `Personnes LGBTQIA+
Artistes
Tout public`,
    Zones: "Nord, Sud",
    Ville: "Saint-Denis",
    Adresse: "11 allée des Jaspes, La Source, Saint-Denis",
    Besoins: "Culture et danse, Sortir et rencontrer, Former et intervenir",
    "Année de création": "2020",
    Actions: `Marches et Forum des visibilités
Éducation à l’image | Ateliers
Scène et podcasts
Archives | Expositions sur la mémoire LGBTQIA+`,
    "Temps forts": `Au Centre LGBT Nord | Ateliers cyanotypes, fabrication de pancartes, drag show, viewing party
Hors du centre | Expositions, conférences, week-end IDAHOT, ciné-club`,
    Projets: `Week-end IDAHOT et Marche des visibilités de Saint-Denis, les 15, 16 et 17 mai 2027
Éducation à l’image, avec la Maison du Cinéma et des Jeux Vidéos
Exposition itinérante « Nos Archives Kwir »
Ateliers de fabrication d’un podcast`,
    Site: "https://requeer.re/",
    Logo: "/associations/requeer-logo.png",
    Photo: "/associations/requeer.jpg",
    "Autres photos": `/associations/requeer-2.jpg | Conférence
/associations/requeer-3.jpg | Table ronde
/associations/requeer-4.jpg | Drag show
/associations/requeer-5.jpg | Exposition Kwir Nou Éxist
/associations/requeer-6.jpg | Marche des visibilités`,
    Couleur: "#3a2f8f",
  },
  {
    Publier: "oui",
    "Mise en avant": "5",
    Nom: "Kwir Mouvman",
    Type: "Association",
    Accroche: "La danse inclusive, dans la joie, la sécurité et le respect.",
    Présentation: `Kwir Mouvman est une association de danse inclusive. Elle favorise l’expression des identités et la place des personnes LGBTQIA+ dans l’espace public à travers la danse.
Pe import out lidentyté, out laze, out kor, vyin dans’ sanm nou !`,
    Public: `Personnes LGBTQIA+
Femmes`,
    Zones: "Nord, Sud",
    Ville: "Saint-Denis",
    Adresse: "11 allée des Jaspes, La Source, Saint-Denis",
    Besoins: "Culture et danse, Sortir et rencontrer",
    "Année de création": "2023",
    Chiffres: `+ de 100 | bénéficiaires sur l’année
90 % | de femmes
10 | actions au Centre LGBT Nord en 2026`,
    Actions: `Ateliers de danse | Animés par des artistes queers
Sorties culturelles | Au théâtre
Projets scéniques et socio-culturels
Accompagnement d’artistes LGBTQ+ émergents`,
    "Temps forts": `Kwir Dance Camp | Un festival de danse inclusive à l’Académie des Camélias
Quartier Marcadet | Repas solidaire, fête La Débrouy lé gayar, Portrait dansé
Voix Livres | Soirée autour du 8 mars, avec le CDNOI
Théâtre Vladimir Canter | Sur scène avec l’artiste queer Louïz
Téat Champ Fleuri | Sortie au spectacle Portrait de Mehdi Kerkouche`,
    Projets: `Deuxième édition du Kwir Dance Camp et ateliers de pratique amateur
Spectacle de danse pour le week-end IDAHOT 2027
Projections de films queers sur la danse et débats, aux centres Nord et Sud
Ateliers gratuits de danse queer pour les adhérent·es`,
    Site: "https://kwirmouvman.assoconnect.com/page/3194407-qui-sommes-nous",
    Logo: "/associations/kwir-mouvman-logo.png",
    Photo: "/associations/kwir-mouvman.jpg",
    "Autres photos": `/associations/kwir-mouvman-2.jpg | Kwir Dance Camp
/associations/kwir-mouvman-3.jpg | Soirée Voix Livres
/associations/kwir-mouvman-4.jpg | Atelier au Centre LGBT Nord
/associations/kwir-mouvman-5.jpg | Théâtre Vladimir Canter
/associations/kwir-mouvman-6.jpg | Sortie au Téat Champ Fleuri`,
    Couleur: "#b3195f",
  },
  {
    Publier: "oui",
    "Mise en avant": "4",
    Nom: "Timizé",
    Type: "Association",
    Accroche: "Accès aux droits, santé trans et entraide.",
    Présentation: `Timizé est une association queer réunionnaise. Elle informe les professionnel·les, crée des outils pour l’accès aux droits et des espaces d’entraide entre personnes concernées.
Elle a participé à la création du Guide de transition à La Réunion.`,
    Public: `Personnes LGBTQIA+
Personnes trans
Personnels de santé`,
    Zones: "Nord",
    Ville: "Saint-Denis",
    Adresse: "11 allée des Jaspes, La Source, Saint-Denis",
    Besoins: "Transidentité, Démarches et emploi, Former et intervenir, Être écouté·e",
    Actions: `Aide aux démarches administratives | Permanences au Centre LGBT Nord
Formation des personnels de santé | Sensibilisation à la transition
Plaidoyer | Porter les voix queers dans les manifestations`,
    "Temps forts": "Guide de transition à La Réunion | Un guide gratuit pour les personnes trans et les professionnel·les",
    Instagram: "https://www.instagram.com/timize.asso/",
    Logo: "/associations/timize-logo.png",
    Photo: "/associations/timize.jpg",
    "Autres photos": "/associations/timize-2.jpg | Le Guide de transition à La Réunion",
    Couleur: "#0c5a55",
  },
  {
    Publier: "oui",
    "Mise en avant": "2",
    Nom: "Planning familial 974",
    Type: "Association",
    Accroche: "Santé sexuelle, écoute et autonomie, sans jugement.",
    Présentation: `Association féministe et militante, le Planning familial agit à La Réunion depuis 2006. Il accueille tout le monde, sans distinction ni jugement, et lutte contre toutes les violences.
Il porte La Kaz Masikrok, le centre LGBT du Sud, et le centre ressource IntimAgir sur la vie affective des personnes en situation de handicap.`,
    Public: `Tout public
Personnes LGBTQIA+ et leurs parents
Jeunes
Victimes de violences
Personnes en situation de handicap`,
    Zones: "Sud",
    Ville: "Saint-Louis",
    Adresse: "194B rue Jean XXIII, Saint-Louis",
    Horaires: "Du lundi au vendredi, de 8 h à 16 h",
    Besoins: "Être écouté·e, Me faire dépister, Former et intervenir, Démarches et emploi",
    "Année de création": "2006",
    Chiffres: `+ de 2000 | personnes sensibilisées chaque année
20 ans | fêtés en juin 2026`,
    Actions: `Accueil et entretiens | Gratuits, avec des conseiller·ères tenu·es au secret professionnel
Contraception et IVG | Information et accompagnement
Dépistage
Victimes de violences | Écoute, orientation, aide au dépôt de plainte
Milieu scolaire | Éducation à la vie affective et sexuelle
Maraudes | Belles de nuit, Belles de jour, Papillons de nuit
Formations | Organisme certifié Qualiopi`,
    Téléphone: "0 800 08 11 11",
    Site: "https://www.planning-familial.org/fr/le-planning-familial-de-la-reunion-974",
    Logo: "/associations/planning-familial-974-logo.png",
    Couleur: "#1c5f8c",
  },
  {
    Publier: "oui",
    Nom: "Le FAAR",
    Type: "Association",
    "Mise en avant": "6",
    Accroche: "Formation, animation, accompagnement et recherche.",
    Présentation: `Le FAAR crée des espaces de réflexion sur les violences, les discriminations et leur prévention. Ses sujets : corps, genres et identités à La Réunion et dans l’océan Indien.
L’association participe au pilotage de La Kaz Masikrok.`,
    Public: `Enfants, adolescents et adultes
Personnes LGBTQIA+
Femmes victimes de violences`,
    Zones: "Sud",
    Besoins: "Former et intervenir, Être écouté·e",
    Actions: `Interventions scolaires | Financées par le Pass Culture
Théâtre de l’opprimé·e | Des jeux de théâtre pour rétablir le dialogue
Accompagnement psychologique | Victimes de violences et personnes LGBTQIA+
Recherche associative | Enquêtes et entretiens`,
    Site: "https://lefaar.re/",
    Logo: "/associations/le-faar-logo.png",
    Couleur: "#33407a",
  },
  {
    Publier: "oui",
    Nom: "Kwir Zone",
    Type: "Collectif",
    Accroche: "Le volet culturel de La Kaz Masikrok.",
    Présentation: "Kwir Zone participe au pilotage de La Kaz Masikrok, où le collectif s’occupe de la dimension culturelle.",
    Zones: "Sud",
    Besoins: "Culture et danse",
    Instagram: "https://www.instagram.com/kwirzone/",
    Logo: "/associations/kwir-zone-logo.png",
    Couleur: "#8a2c6b",
  },
  {
    Publier: "oui",
    Nom: "Apéro Queer",
    Type: "Collectif",
    Accroche: "Des rendez-vous pour se rencontrer.",
    Zones: "Sud",
    Ville: "Le Tampon",
    Besoins: "Sortir et rencontrer",
    Logo: "/associations/apero-queer-logo.png",
    Couleur: "#9a4a00",
  },
  {
    Publier: "oui",
    Nom: "La Collective Kwir",
    Type: "Collectif",
    Accroche: "Randonnées, plage et loisirs entre personnes kwir.",
    Besoins: "Sortir et rencontrer",
    Actions: `Randonnées
Couchers de soleil à la plage
Loisirs divers`,
    Instagram: "https://www.instagram.com/la_collective_kwir/",
    Couleur: "#1b6e4a",
  },
  {
    Publier: "oui",
    Nom: "TI Boy’s club",
    Type: "Collectif",
    Accroche: "Le Trans Inclusive Boy’s club.",
    Besoins: "Transidentité",
    Instagram: "https://www.instagram.com/letiboysclub/",
    Couleur: "#1c5f8c",
  },
  {
    Publier: "oui",
    Nom: "Un corps une personnalité",
    Type: "Collectif",
    Zones: "Ouest",
    Instagram: "https://www.instagram.com/uncorps_unpersonalite/",
    Logo: "/associations/un-corps-une-personnalite-logo.png",
    Couleur: "#7a2e4d",
  },
];

const PERMANENCES = [
  { Publier: "oui", Zone: "Nord", Quand: "Mardi soir", Quoi: "Volley Rose", Association: "Pilon", Lieu: "Terrain de beach-volley de la Trinité, Saint-Denis", Téléphone: "06 93 87 30 50", Besoins: "Sortir et rencontrer" },
  { Publier: "oui", Zone: "Nord", Quand: "Jeudi", Quoi: "Maloya Kwir", Association: "Pilon", Lieu: "Académie des Camélias, Saint-Denis", Téléphone: "06 93 87 30 50", Besoins: "Sortir et rencontrer, Culture et danse" },
  { Publier: "oui", Zone: "Nord", Quand: "2 fois par mois", Quoi: "Psychologue, gratuit et confidentiel", Association: "Centre LGBT Nord", Lieu: "Centre LGBT Nord, 11 allée des Jaspes, Saint-Denis", Téléphone: "06 93 87 30 50", Besoins: "Être écouté·e" },
  { Publier: "oui", Zone: "Nord", Quand: "1 fois par mois", Quoi: "Assistance sociale", Association: "Centre LGBT Nord", Lieu: "Centre LGBT Nord, 11 allée des Jaspes, Saint-Denis", Téléphone: "06 93 87 30 50", Besoins: "Être écouté·e, Démarches et emploi" },
  { Publier: "oui", Zone: "Nord", Quand: "Dates au Centre", Quoi: "Aide aux démarches administratives", Association: "Timizé", Lieu: "Centre LGBT Nord, 11 allée des Jaspes, Saint-Denis", Téléphone: "06 93 87 30 50", Besoins: "Transidentité, Démarches et emploi" },
  { Publier: "oui", Zone: "Nord", Quand: "Chaque semaine", Quoi: "Permanence santé sexuelle", Association: "Pilon", Lieu: "CHU Félix Guyon, Saint-Denis", Téléphone: "06 93 87 30 50", Besoins: "Me faire dépister, Être écouté·e" },
  { Publier: "oui", Zone: "Nord", Quand: "Mercredi, 13 h 30 à 19 h", Quoi: "Dépistage rapide, gratuit et anonyme", Association: "Rive", Lieu: "21 rue Malartic, Saint-Denis", Téléphone: "02 62 20 28 56", Besoins: "Me faire dépister" },
  { Publier: "oui", Zone: "Nord", Quand: "Lundi au vendredi, 8 h à 17 h", Quoi: "Dépistage, PrEP, suivi psychologique et social", Association: "CeGIDD Nord-Est", Lieu: "CHU Félix Guyon, Saint-Denis", Téléphone: "02 62 90 55 69", Besoins: "Me faire dépister, Être écouté·e", "Lieu de santé": "oui" },
  { Publier: "oui", Zone: "Est", Quand: "3e mardi du mois, 13 h 30 à 16 h", Quoi: "Écoute et dépistage, gratuit et sans rendez-vous", Association: "Rive", Lieu: "La Kaz Valérie, 69 rue des Grenadines, Saint-André", Téléphone: "06 92 82 13 38", Besoins: "Être écouté·e, Me faire dépister" },
  { Publier: "oui", Zone: "Est", Quand: "Jeudi, 9 h à 14 h", Quoi: "Dépistage, PrEP, suivi psychologique et social", Association: "CeGIDD Nord-Est", Lieu: "CHU de Saint-Benoît", Téléphone: "02 62 90 55 69", Besoins: "Me faire dépister, Être écouté·e", "Lieu de santé": "oui" },
  { Publier: "oui", Zone: "Est", Quand: "Mercredi, 10 h à 16 h", Quoi: "Point écoute pour les ados et leurs parents", Association: "Kaz’Ados", Lieu: "Point Info Jeunesse, 4 route nationale, Saint-Benoît", Téléphone: "02 62 20 65 40", Besoins: "Être écouté·e", "Lieu de santé": "oui" },
  { Publier: "oui", Zone: "Sud", Quand: "3 fois par mois", Quoi: "Psychologue et assistante sociale", Association: "La Kaz Masikrok", Lieu: "59 avenue Président Mitterrand, Terre-Sainte, Saint-Pierre", Téléphone: "06 93 52 84 90", Besoins: "Être écouté·e" },
  { Publier: "oui", Zone: "Sud", Quand: "Lundi au vendredi, 8 h à 16 h", Quoi: "Accueil et dépistage", Association: "Planning familial 974", Lieu: "194B rue Jean XXIII, Saint-Louis", Téléphone: "0 800 08 11 11", Besoins: "Être écouté·e, Me faire dépister" },
  { Publier: "oui", Zone: "Sud", Quand: "Lundi au vendredi, 9 h à 16 h", Quoi: "Dépistage", Association: "Asetis", Lieu: "121 chemin Casabona, Saint-Pierre", Téléphone: "02 62 25 80 81", Besoins: "Me faire dépister" },
  { Publier: "oui", Zone: "Sud", Quand: "Dates par téléphone", Quoi: "Groupe de parole des jeunes trans, 14-21 ans", Association: "CAPAS", Lieu: "6 allée des Rameaux, Saint-Pierre", Téléphone: "02 62 35 02 16", Besoins: "Transidentité, Être écouté·e", "Lieu de santé": "oui" },
  { Publier: "oui", Zone: "Ouest", Quand: "Dates par téléphone", Quoi: "Permanence santé sexuelle", Association: "Pilon", Lieu: "CHOR, Saint-Paul", Téléphone: "06 93 87 30 50", Besoins: "Me faire dépister, Être écouté·e" },
  { Publier: "oui", Zone: "Ouest", Quand: "Lundi au vendredi, dès 8 h 30", Quoi: "Dépistage, IVG, sexologie, sur rendez-vous", Association: "CEPS, CeGIDD Ouest", Lieu: "29 rue Labourdonnais, Saint-Paul", Téléphone: "02 62 74 23 80", Besoins: "Me faire dépister", "Lieu de santé": "oui" },
  { Publier: "oui", Zone: "Ouest", Quand: "Lundi au vendredi, dès 10 h", Quoi: "Accueil des 12-21 ans", Association: "Maison des adolescents", Lieu: "31 rue Labourdonnais, Saint-Paul", Téléphone: "02 62 74 22 40", Besoins: "Être écouté·e", "Lieu de santé": "oui" },
];

/* ================================================================== *
 *  3. LECTURE DES DONNÉES
 * ================================================================== */
const ZONES = ["Nord", "Est", "Sud", "Ouest"];

export const BESOINS = [
  "Être écouté·e",
  "Me faire dépister",
  "Sortir et rencontrer",
  "Culture et danse",
  "Transidentité",
  "Former et intervenir",
  "Démarches et emploi",
];

// Adresses mail affichées tant que la colonne « Mail » du Google Sheets est vide
const MAILS_SECOURS = {
  "centre-lgbt-nord": "contact@pilon.re",
  "la-kaz-masikrok": "lakazmasikrok@gmail.com",
};

// Couleurs données aux associations qui n’en ont pas choisi
const COULEURS = ["#a8321f", "#9a4a00", "#1b6e4a", "#1c5f8c", "#33407a", "#6d1a86", "#b3195f"];

export const simple = (t = "") =>
  t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").trim();

export const slug = (t) => simple(t).replace(/·/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Espaces insécables : « 13 h 30 », « Où ? »
export const typo = (t = "") =>
  t.replace(/ ([?!:;»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) h\b/g, "$1\u00a0h").replace(/h (\d\d)\b/g, "h\u00a0$1");

// On n’accepte que de vrais liens web, ou les images du dossier public
export const lien = (url) => (/^https?:\/\//i.test(url) ? url : "");
export const image = (url) => (/^(https?:\/\/|\/(?!\/))/i.test(url) ? url : "");

export const lignes = (t) => t.split("\n").map((l) => l.trim()).filter(Boolean);
export const virgules = (t) => t.split(/[,\n]/).map((l) => l.trim()).filter(Boolean);
export const paires = (t) =>
  lignes(t).map((l) => {
    const [titre, ...reste] = l.split("|");
    return { titre: titre.trim(), detail: reste.join("|").trim() };
  });
const parmi = (choix, t) => {
  const demandes = virgules(t).map(simple);
  return choix.filter((c) => demandes.includes(simple(c)));
};

// Lit un CSV : guillemets, virgules et retours à la ligne dans les cases compris
export function lireCsv(brut) {
  const texte = brut.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
  const tableau = [[""]];
  let cite = false;
  for (let i = 0; i < texte.length; i += 1) {
    const c = texte[i];
    const ligne = tableau[tableau.length - 1];
    if (c === '"' && cite && texte[i + 1] === '"') {
      ligne[ligne.length - 1] += '"';
      i += 1;
    } else if (c === '"') cite = !cite;
    else if (c === "," && !cite) ligne.push("");
    else if (c === "\n" && !cite) tableau.push([""]);
    else ligne[ligne.length - 1] += c;
  }
  const [titres, ...suite] = tableau;
  const cles = titres.map(simple);
  return suite.map((l) => (titre) => (l[cles.indexOf(simple(titre))] || "").trim());
}

export const publiee = (lire) => simple(lire("Publier")) === "oui";

// « lignesLues » : une fonction par ligne, qui donne le contenu d’une colonne
function lireAssociations(lignesLues) {
  return lignesLues
    .filter((lire) => publiee(lire) && slug(lire("Nom")))
    .map((lire, i) => ({
      nom: lire("Nom"),
      rang: Number.parseInt(lire("Mise en avant"), 10) || Infinity, // sans numéro : à la suite
      slug: slug(lire("Nom")),
      type: lire("Type") || "Association",
      accroche: lire("Accroche"),
      presentation: lignes(lire("Présentation")),
      public: lignes(lire("Public")),
      zones: parmi(ZONES, lire("Zones")),
      ville: lire("Ville"),
      adresse: lire("Adresse"),
      horaires: lire("Horaires"),
      besoins: parmi(BESOINS, lire("Besoins")),
      annee: lire("Année de création"),
      chiffres: paires(lire("Chiffres")).filter((c) => c.detail),
      actions: paires(lire("Actions")),
      temps: paires(lire("Temps forts")),
      projets: lignes(lire("Projets")),
      tel: lire("Téléphone"),
      mail: lire("Mail") || MAILS_SECOURS[slug(lire("Nom"))] || "",
      liens: ["Site", "Instagram", "Facebook", "YouTube", "TikTok"]
        .map((nom) => ({ nom: nom === "Site" ? "Site internet" : nom, url: lien(lire(nom)) }))
        .filter((l) => l.url),
      logo: image(lire("Logo")),
      photo: image(lire("Photo")),
      photos: paires(lire("Autres photos")).map((p) => ({ url: image(p.titre), legende: p.detail })).filter((p) => p.url),
      couleur: /^#[0-9a-f]{6}$/i.test(lire("Couleur")) ? lire("Couleur") : COULEURS[i % COULEURS.length],
    }));
}

function lirePermanences(lignesLues) {
  return lignesLues
    .filter((lire) => publiee(lire) && lire("Quand"))
    .map((lire) => ({
      zone: parmi(ZONES, lire("Zone"))[0] || "",
      quand: lire("Quand"),
      quoi: lire("Quoi"),
      association: lire("Association"),
      slug: slug(lire("Association")),
      lieu: lire("Lieu"),
      tel: lire("Téléphone"),
      besoins: parmi(BESOINS, lire("Besoins")),
      soin: simple(lire("Lieu de santé")) === "oui",
    }));
}

async function telecharger(url, lecteur) {
  if (!url) return null;
  try {
    const reponse = await fetch(url);
    if (!reponse.ok) return null;
    const resultat = lecteur(lireCsv(await reponse.text()));
    return resultat.length ? resultat : null; // fichier vide ou mal publié : on garde le secours
  } catch (erreur) {
    return null;
  }
}

export const depuisCode = (liste) => liste.map((ligne) => (titre) => ligne[titre] || "");
const secours = { associations: lireAssociations(depuisCode(ASSOCIATIONS)), permanences: lirePermanences(depuisCode(PERMANENCES)) };
let memoire = null; // évite de retélécharger à chaque page

export function useAnnuaire() {
  const enLigne = Boolean(SHEET_ASSOCIATIONS || SHEET_PERMANENCES);
  const [annuaire, setAnnuaire] = useState(memoire || { ...secours, pret: !enLigne });

  useEffect(() => {
    if (memoire || !enLigne) return undefined;
    let actif = true;
    Promise.all([telecharger(SHEET_ASSOCIATIONS, lireAssociations), telecharger(SHEET_PERMANENCES, lirePermanences)]).then(
      ([associations, permanences]) => {
        memoire = { associations: associations || secours.associations, permanences: permanences || secours.permanences, pret: true };
        if (actif) setAnnuaire(memoire);
      }
    );
    return () => {
      actif = false;
    };
  }, [enLigne]);

  return annuaire;
}

// Pour les autres onglets du Google Sheets : « À l’affiche » (accueil) et « FAQ »
const dejaLues = new Map();

export function useFeuille(url, lecteur, enSecours) {
  const [donnees, setDonnees] = useState(dejaLues.get(url) || enSecours);

  useEffect(() => {
    if (!url || dejaLues.has(url)) return undefined;
    let actif = true;
    telecharger(url, lecteur).then((lues) => {
      if (!lues) return;
      dejaLues.set(url, lues);
      if (actif) setDonnees(lues);
    });
    return () => {
      actif = false;
    };
  }, [url, lecteur]);

  return donnees;
}

/* ================================================================== *
 *  4. PERMANENCES
 * ================================================================== */
const carte = (lieu) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lieu}, La Réunion`)}`;

const Tel = ({ numero }) => <a className="an-tel" href={`tel:${numero.replace(/[^\d+]/g, "")}`}>{numero}</a>;

// Pied de page et FAQ : l’adresse mail, ou le téléphone s’il n’y en a pas
export function Joindre({ asso }) {
  if (asso.mail) return <a href={`mailto:${asso.mail}`}>{asso.mail}</a>;
  return asso.tel ? <Tel numero={asso.tel} /> : null;
}

const Adresse = ({ children }) => <a href={carte(children)} target="_blank" rel="noreferrer">{children}</a>;

// Liste de permanences, sur la page Associations et sur chaque fiche
function Permanences({ liste, fiches = [], sansNom = false }) {
  return (
    <ul className="an-permanences">
      {liste.map((p) => (
        <li key={p.zone + p.quand + p.quoi + p.association}>
          <p className="an-quand">{typo(p.quand)}</p>
          <div>
            <p className="an-quoi">{typo(p.quoi)}</p>
            {!sansNom && (
              <p>
                {fiches.includes(p.slug) ? <Link to={`/associations/${p.slug}`}>{p.association}</Link> : p.association}
                {p.soin && " (lieu de santé)"}
              </p>
            )}
          </div>
          <div>
            {p.lieu && <p><Adresse>{p.lieu}</Adresse></p>}
            {p.tel && <p><Tel numero={p.tel} /></p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ================================================================== *
 *  5. PAGE /associations
 * ================================================================== */
// Ordre alphabétique, sans compter « La » ou « Le »
const cleDeTri = (a) => a.nom.replace(/^(La|Le|Les) /, "");
const ordre = (a, b) => cleDeTri(a).localeCompare(cleDeTri(b), "fr");
// Colonne « Mise en avant » : 1, 2, 3… puis les fiches sans numéro, de A à Z
export const parImportance = (a, b) => (a.rang === b.rang ? ordre(a, b) : a.rang - b.rang);

function Tuile({ asso, grande }) {
  const [absentes, setAbsentes] = useState([]); // images introuvables : on passe au logo, puis à l’initiale
  const lieu = asso.ville || asso.zones.join(", ");
  const visuel = ["photo", "logo"].find((v) => asso[v] && !absentes.includes(v));
  return (
    <Link to={`/associations/${asso.slug}`} className={`an-tuile${grande ? " an-grande" : ""}`} style={{ "--couleur": asso.couleur }}>
      <div className={`an-visuel${visuel === "logo" ? " an-visuel-logo" : ""}`}>
        {visuel ? <img key={visuel} src={asso[visuel]} alt="" loading="lazy" onError={() => setAbsentes((liste) => [...liste, visuel])} /> : <span aria-hidden="true">{cleDeTri(asso)[0]}</span>}
      </div>
      <div className="an-tuile-texte">
        <h3>{asso.nom}</h3>
        {asso.accroche && <p>{typo(asso.accroche)}</p>}
        {lieu && <p className="an-lieu">{lieu}</p>}
      </div>
    </Link>
  );
}

function Annuaire() {
  const { associations, permanences, pret } = useAnnuaire();
  const [zone, setZone] = useState("");
  const [besoin, setBesoin] = useState("");
  const [saisie, setSaisie] = useState("");

  useEffect(() => {
    document.title = "Associations | LGBT Réunion";
  }, []);

  // « /associations#permanences » ouvre la page directement sur les permanences
  const auxPermanences = useLocation().hash === "#permanences";
  useEffect(() => {
    const partie = auxPermanences && document.getElementById("permanences");
    if (partie) partie.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [auxPermanences, auxPermanences && pret]);

  const mots = simple(saisie).split(/\s+/).filter(Boolean);
  const contient = (...textes) => {
    const tout = simple(textes.flat().join(" "));
    return mots.every((m) => tout.includes(m));
  };

  const trouvees = associations
    .filter(
      (a) =>
        (!zone || a.zones.includes(zone)) &&
        (!besoin || a.besoins.includes(besoin)) &&
        contient(a.nom, a.type, a.accroche, a.presentation, a.public, a.zones, a.ville, a.adresse, a.besoins, a.actions.map((x) => `${x.titre} ${x.detail}`))
    )
    .sort(parImportance);
  const rendezVous = permanences.filter(
    (p) => (!zone || p.zone === zone) && (!besoin || p.besoins.includes(besoin)) && contient(p.quand, p.quoi, p.association, p.lieu, p.zone, p.besoins)
  );

  const centres = trouvees.filter((a) => simple(a.type) === "centre");
  const autres = trouvees.filter((a) => simple(a.type) !== "centre");
  const fiches = associations.map((a) => a.slug);
  const zonesAffichees = ZONES.filter((z) => rendezVous.some((p) => p.zone === z));

  const effacer = () => {
    setZone("");
    setBesoin("");
    setSaisie("");
  };

  return (
    <main className="an">
      <header className="an-entete">
        <h1>Les associations LGBT+ de La Réunion</h1>
        <p>Deux centres, des associations et des collectifs dans toute l’île. Choisissez une fiche pour voir qui les anime, ce qu’ils font et comment les joindre.</p>

        <div className="an-filtres">
          <fieldset>
            <legend>Où ?</legend>
            {["", ...ZONES].map((z) => (
              <button key={z} type="button" aria-pressed={zone === z} onClick={() => setZone(z)}>{z || "Toute l’île"}</button>
            ))}
          </fieldset>
          <div>
            <label htmlFor="an-besoin">Pour quoi ?</label>
            <select id="an-besoin" value={besoin} onChange={(e) => setBesoin(e.target.value)}>
              <option value="">Tout</option>
              {BESOINS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="an-recherche">Chercher un nom, une ville</label>
            <input id="an-recherche" type="search" value={saisie} onChange={(e) => setSaisie(e.target.value)} autoComplete="off" />
          </div>
        </div>
      </header>

      <div aria-live="polite">
        {!trouvees.length && !rendezVous.length && (
          <section className="an-vide">
            <h2>Aucun résultat</h2>
            <p>Essayez une autre zone ou un autre mot.</p>
            <button type="button" className="an-bouton" onClick={effacer}>Tout afficher</button>
          </section>
        )}

        {centres.length > 0 && (
          <section>
            <h2>Les centres</h2>
            <div className="an-centres">{centres.map((a) => <Tuile key={a.slug} asso={a} grande />)}</div>
          </section>
        )}

        {autres.length > 0 && (
          <section>
            <h2>Les associations et collectifs</h2>
            <div className="an-grille">{autres.map((a) => <Tuile key={a.slug} asso={a} />)}</div>
          </section>
        )}

        {zonesAffichees.length > 0 && (
          <section id="permanences">
            <h2>Les permanences près de chez vous</h2>
            <p className="an-conseil">Appelez avant de vous déplacer : un horaire peut changer.</p>
            {zonesAffichees.map((z) => (
              <div className="an-zone" key={z}>
                <h3>{z}</h3>
                <Permanences liste={rendezVous.filter((p) => p.zone === z)} fiches={fiches} />
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

/* ================================================================== *
 *  6. PAGE /associations/nom-de-l-association
 * ================================================================== */
const Liste = ({ elements }) => (
  <ul className="an-actions">
    {elements.map((e) => (
      <li key={e.titre}>
        <h3>{typo(e.titre)}</h3>
        {e.detail && <p>{typo(e.detail)}</p>}
      </li>
    ))}
  </ul>
);

const Bloc = ({ titre, si, children }) => (si ? <section><h2>{titre}</h2>{children}</section> : null);

function Fiche({ nom }) {
  const [absentes, setAbsentes] = useState([]); // images introuvables, à ne pas afficher
  const { associations, permanences, pret } = useAnnuaire();
  const asso = associations.find((a) => a.slug === nom.toLowerCase());
  const existe = (url) => url && !absentes.includes(url);
  const retirer = (url) => () => setAbsentes((liste) => [...liste, url]);

  // « /associations/pilon#contact » ouvre la fiche directement sur les contacts
  const auContact = useLocation().hash === "#contact";
  useEffect(() => {
    const contact = auContact && document.getElementById("contact");
    if (contact) contact.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [nom, auContact, Boolean(asso), auContact && pret]);
  useEffect(() => {
    document.title = `${asso ? asso.nom : "Associations"} | LGBT Réunion`;
  }, [asso]);

  if (!asso) {
    return (
      <main className="an">
        <section className="an-vide">
          <h1>{pret ? "Cette fiche n’existe pas" : "Chargement…"}</h1>
          <Link className="an-bouton" to="/associations">Voir toutes les associations</Link>
        </section>
      </main>
    );
  }

  const siennes = permanences.filter((p) => p.slug === asso.slug);
  // Les quatre suivantes dans l’alphabet, en boucle : chacune apparaît autant que les autres
  const alphabet = [...associations].sort(ordre);
  const rang = alphabet.findIndex((a) => a.slug === asso.slug);
  const voisines = [...alphabet.slice(rang + 1), ...alphabet.slice(0, rang)].slice(0, 4);
  const photos = asso.photos.filter((p) => existe(p.url));
  const vide = !asso.presentation.length && !asso.actions.length;

  return (
    <main className="an an-fiche" style={{ "--couleur": asso.couleur }}>
      <header className={`an-hero${existe(asso.photo) ? "" : " an-sans-photo"}`}>
        <div className="an-hero-texte">
          <Link className="an-retour" to="/associations">Toutes les associations</Link>
          {existe(asso.logo) && <img className="an-logo" src={asso.logo} alt="" onError={retirer(asso.logo)} />}
          <h1>{asso.nom}</h1>
          {asso.accroche && <p className="an-accroche">{typo(asso.accroche)}</p>}
          <p>{[asso.type, asso.ville || asso.zones.join(", "), asso.annee && `depuis ${asso.annee}`].filter(Boolean).join(", ")}</p>
        </div>
        {existe(asso.photo) && <img className="an-hero-photo" src={asso.photo} alt="" onError={retirer(asso.photo)} />}
      </header>

      {asso.chiffres.length > 0 && (
        <dl className="an-chiffres">
          {asso.chiffres.map((c) => (
            <div key={c.detail}>
              <dt>{c.detail}</dt>
              <dd>{typo(c.titre)}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="an-corps">
        <aside id="contact">
          <h2>Contacter {asso.nom}</h2>
          {asso.adresse && <p><Adresse>{asso.adresse}</Adresse></p>}
          {asso.horaires && <p>{typo(asso.horaires)}</p>}
          {asso.tel && <p className="an-gros"><Tel numero={asso.tel} /></p>}
          {asso.mail && <p><a href={`mailto:${asso.mail}`}>{asso.mail}</a></p>}
          {asso.liens.length > 0 && (
            <ul className="an-liens">
              {asso.liens.map((l) => <li key={l.nom}><a href={l.url} target="_blank" rel="noreferrer">{l.nom}</a></li>)}
            </ul>
          )}
          {!asso.adresse && !asso.tel && !asso.mail && !asso.liens.length && <p>Coordonnées à venir. Un des deux centres LGBT peut vous mettre en relation.</p>}
          {asso.public.length > 0 && (
            <>
              <h2>Pour qui ?</h2>
              <ul>{asso.public.map((p) => <li key={p}>{p}</li>)}</ul>
            </>
          )}
        </aside>

        <div>
          {vide && (
            <section>
              <h2>Une fiche à compléter</h2>
              <p>{asso.nom} n’a pas encore rempli sa fiche.{asso.liens.length > 0 && " En attendant, ses liens permettent de découvrir ses activités."}</p>
            </section>
          )}
          <Bloc titre={`Qui est ${asso.nom} ?`.replace(" ?", "\u00a0?")} si={asso.presentation.length}>
            {asso.presentation.map((p) => <p key={p}>{typo(p)}</p>)}
          </Bloc>
          <Bloc titre="Ses actions" si={asso.actions.length}><Liste elements={asso.actions} /></Bloc>
          <Bloc titre="Ses permanences et rendez-vous" si={siennes.length}><Permanences liste={siennes} sansNom /></Bloc>
          <Bloc titre="Ses temps forts" si={asso.temps.length}><Liste elements={asso.temps} /></Bloc>
          <Bloc titre="Ses projets" si={asso.projets.length}>
            <ul className="an-puces">{asso.projets.map((p) => <li key={p}>{typo(p)}</li>)}</ul>
          </Bloc>
        </div>
      </div>

      {photos.length > 0 && (
        <section className="an-galerie">
          <h2>En images</h2>
          <div>
            {photos.map((p) => (
              <figure key={p.url}>
                <img src={p.url} alt={p.legende} loading="lazy" onError={retirer(p.url)} />
                {p.legende && <figcaption>{p.legende}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {voisines.length > 0 && (
        <section className="an-voisines">
          <h2>À découvrir aussi</h2>
          <ul>{voisines.map((a) => <li key={a.slug}><Link to={`/associations/${a.slug}`} style={{ "--couleur": a.couleur }}>{a.nom}</Link></li>)}</ul>
        </section>
      )}
    </main>
  );
}

/* ================================================================== *
 *  7. CHOIX DE LA PAGE ET STYLES
 * ================================================================== */
export default function Associations() {
  const nom = (useParams()["*"] || "").split("/")[0];
  return (
    <>
      <style>{css}</style>
      {nom ? <Fiche key={nom} nom={nom} /> : <Annuaire />}
    </>
  );
}

const css = `
/* Page Associations et fiches /associations/… : tout est préfixé « an » */
.an { --encre: #211a2b; --doux: #f7f1ec; --rayon: 1.25rem; max-width: 80rem; margin: 0 auto; padding: clamp(2.5rem, 6vw, 5rem) clamp(1.1rem, 4vw, 2.5rem) 5rem; font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.55; color: var(--encre); }
.an *, .an *::before { box-sizing: border-box; font-family: inherit; overflow: visible; background-color: transparent; }
.an :is(h1, h2, h3, p, ul, li, dl, dt, dd, section, header, aside, figure, figcaption, fieldset) { width: auto; height: auto; max-height: none; margin: 0; padding: 0; border: 0; color: inherit; list-style: none; }
.an :is(h1, h2, h3) { line-height: 1.1; font-weight: 800; letter-spacing: -.015em; text-wrap: balance; }
.an h1 { font-size: clamp(2.4rem, 7vw, 4.5rem); }
.an section { margin-top: clamp(3rem, 7vw, 5.5rem); }
.an section > h2 { font-size: clamp(1.7rem, 4vw, 2.5rem); margin-bottom: 1.5rem; }
.an a { color: inherit; font-weight: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em; }
.an a:hover { text-decoration-thickness: 2px; }
.an img { display: block; max-width: 100%; overflow: hidden; overflow: clip; }
.an :is(a, button, input, select):focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }
.an .an-tel { font-weight: 700; white-space: nowrap; }
.an .an-bouton { display: inline-block; width: auto; margin-top: 1.25rem; padding: .85rem 1.4rem; font: inherit; font-weight: 700; color: #fff; background-color: var(--encre); border: 0; border-radius: 99rem; box-shadow: none; text-decoration: none; cursor: pointer; }

/* En-tête et filtres */
.an .an-entete::before { content: ""; display: block; width: 7rem; height: .5rem; margin-bottom: 1.5rem; border-radius: 99rem; background: linear-gradient(90deg, #e40303 0 16.6%, #ff8c00 0 33.3%, #ffd500 0 50%, #008026 0 66.6%, #004dff 0 83.3%, #750787 0); }
.an .an-entete h1 { max-width: 20ch; }
.an .an-entete > p { max-width: 38rem; margin-top: 1.25rem; font-size: 1.2rem; }
.an .an-filtres { display: grid; gap: 1.25rem; margin-top: 2.5rem; padding: clamp(1.1rem, 3vw, 1.75rem); border-radius: var(--rayon); background-color: var(--doux); }
.an .an-filtres fieldset { display: flex; flex-wrap: wrap; gap: .5rem; min-width: 0; }
.an :is(legend, label) { display: block; padding: 0; margin-bottom: .5rem; font-weight: 700; }
.an fieldset button { width: auto; min-height: 3rem; padding: .4rem 1.1rem; font: inherit; font-weight: 500; color: var(--encre); background-color: #fff; border: 1px solid #b9aeb4; border-radius: 99rem; box-shadow: none; cursor: pointer; }
.an fieldset button:hover { border-color: var(--encre); }
.an fieldset button[aria-pressed="true"] { color: #fff; background-color: var(--encre); border-color: var(--encre); }
.an :is(input, select) { width: 100%; height: 3rem; padding: 0 1rem; font: inherit; color: var(--encre); background-color: #fff; border: 1px solid #8d8189; border-radius: .75rem; }

/* Tuiles */
.an :is(.an-centres, .an-grille) { display: grid; gap: 1.25rem; }
.an .an-tuile { display: flex; flex-direction: column; min-height: 11rem; color: #fff; text-decoration: none; background-color: var(--couleur); border: 2px solid var(--couleur); border-radius: var(--rayon); overflow: hidden; }
.an .an-visuel { display: grid; place-items: center; aspect-ratio: 3 / 2; background-color: rgba(255, 255, 255, .14); overflow: hidden; }
.an .an-visuel img { width: 100%; height: 100%; min-height: 0; object-fit: cover; transition: transform .4s ease; }
.an .an-tuile:hover .an-visuel img { transform: scale(1.03); }
.an .an-visuel-logo { background-color: #fff; }
.an .an-visuel-logo img { padding: 1rem; object-fit: contain; }
.an .an-visuel span { font-size: 6rem; line-height: 1; font-weight: 800; color: #fff; }
.an .an-tuile-texte { position: relative; display: flex; flex: 1; flex-direction: column; gap: .5rem; padding: 1.4rem; background-color: var(--couleur); }
.an .an-tuile h3 { font-size: 1.6rem; }
.an .an-tuile:hover h3 { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .15em; }
.an .an-tuile .an-lieu { margin-top: auto; padding-top: .5rem; font-weight: 700; }
.an .an-grande .an-tuile-texte { padding: clamp(1.5rem, 4vw, 2.25rem); }
.an .an-grande h3 { font-size: clamp(2.1rem, 5vw, 3.25rem); }
.an .an-grande p { font-size: 1.15rem; }

/* Permanences */
.an .an-conseil { margin: -.75rem 0 1.5rem; }
.an .an-zone + .an-zone { margin-top: 2.5rem; }
.an .an-zone > h3 { font-size: 1.75rem; margin-bottom: .75rem; }
.an .an-permanences li { display: grid; gap: .3rem; padding: 1.1rem 0; border-top: 1px solid #d9cfd3; }
.an :is(.an-quand, .an-quoi) { font-weight: 700; }

/* Fiche */
.an.an-fiche { padding-top: clamp(1.1rem, 3vw, 2rem); }
.an .an-hero { display: grid; color: #fff; background-color: var(--couleur); border-radius: var(--rayon); overflow: hidden; }
.an .an-hero-texte { display: flex; flex-direction: column; align-items: flex-start; gap: 1rem; padding: clamp(1.5rem, 5vw, 3.5rem); }
.an .an-hero h1 { font-size: clamp(2.6rem, 7vw, 5rem); overflow-wrap: anywhere; }
.an .an-retour { margin-bottom: auto; padding-bottom: 1rem; }
.an .an-retour::before { content: "← "; }
.an .an-logo { width: auto; max-width: 11rem; max-height: 6.5rem; padding: .9rem 1.1rem; background-color: #fff; border-radius: 1rem; }
.an .an-accroche { max-width: 34rem; font-size: clamp(1.2rem, 2.5vw, 1.45rem); line-height: 1.4; }
.an .an-hero-photo { width: 100%; height: 100%; max-height: 24rem; aspect-ratio: 3 / 2; object-fit: cover; }
.an .an-chiffres { display: grid; gap: 1.5rem; margin-top: 2.5rem; }
.an .an-chiffres > div { display: flex; flex-direction: column-reverse; justify-content: flex-end; }
.an .an-chiffres dd { font-size: clamp(2.6rem, 6vw, 4rem); line-height: 1; font-weight: 800; letter-spacing: -.03em; color: var(--couleur); }
.an .an-chiffres dt { margin-top: .4rem; }
.an .an-corps { display: grid; gap: 1rem; margin-top: clamp(2.5rem, 6vw, 4rem); }
.an .an-corps > div { min-width: 0; }
.an .an-corps > div > section:first-child { margin-top: 0; }
.an .an-corps section { margin-top: clamp(2.5rem, 5vw, 4rem); }
.an .an-corps section > p { max-width: 42rem; }
.an .an-corps section > p + p { margin-top: 1rem; }
.an .an-fiche aside, .an aside { display: grid; gap: .75rem; align-self: start; margin-bottom: 2rem; padding: 1.5rem; background-color: var(--doux); border-radius: var(--rayon); overflow-wrap: anywhere; }
.an :is(aside, #permanences) { scroll-margin-top: 7.5rem; }
.an aside h2 { font-size: 1.35rem; }
.an aside h2:not(:first-child) { margin-top: 1rem; }
.an .an-gros { font-size: 1.5rem; }
.an .an-liens { display: flex; flex-wrap: wrap; gap: .5rem; }
.an .an-liens a { display: block; padding: .5rem 1rem; font-weight: 700; color: #fff; text-decoration: none; background-color: var(--couleur); border-radius: 99rem; }
.an .an-liens a:hover { text-decoration: underline; }
.an .an-actions { display: grid; gap: 1.5rem 2rem; }
.an .an-actions h3 { font-size: 1.2rem; line-height: 1.25; margin-bottom: .25rem; }
.an .an-puces li { position: relative; max-width: 42rem; padding: .35rem 0 .35rem 1.5rem; }
.an .an-puces li::before { content: ""; position: absolute; left: 0; top: .95rem; width: .6rem; height: .6rem; border-radius: 50%; background-color: var(--couleur); }
.an .an-galerie > div { display: grid; gap: 1.25rem; }
.an .an-galerie img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--rayon); }
.an .an-galerie figcaption { margin-top: .5rem; }
.an .an-voisines ul { display: flex; flex-wrap: wrap; gap: .75rem; }
.an .an-voisines a { display: block; padding: .8rem 1.4rem; font-weight: 700; color: #fff; text-decoration: none; background-color: var(--couleur); border-radius: 99rem; }
.an .an-voisines a:hover { text-decoration: underline; }

@media (min-width: 38rem) {
  .an :is(.an-grille, .an-galerie > div, .an-actions) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .an .an-chiffres { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 60rem) {
  .an .an-filtres { grid-template-columns: auto 1fr 1fr; align-items: end; }
  .an .an-centres { grid-template-columns: 1fr 1fr; }
  .an :is(.an-grille, .an-galerie > div) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .an .an-zone { display: grid; grid-template-columns: 9rem minmax(0, 1fr); }
  .an .an-zone > h3 { padding-top: .9rem; }
  .an .an-permanences li { grid-template-columns: 12rem minmax(0, 1.2fr) minmax(0, 1fr); gap: 1.5rem; }
  .an .an-corps .an-permanences li { grid-template-columns: 10rem minmax(0, 1fr) minmax(0, 1fr); }
  .an .an-hero:not(.an-sans-photo) { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); min-height: 32rem; }
  .an .an-hero:not(.an-sans-photo) { position: relative; }
  .an .an-hero-photo { position: absolute; top: 0; right: 0; width: 50%; height: 100%; max-height: none; aspect-ratio: auto; }
  .an .an-corps { grid-template-columns: minmax(0, 1fr) 21rem; gap: 4rem; }
  .an aside { order: 2; margin-bottom: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .an .an-visuel img { transition: none; }
}
`;
