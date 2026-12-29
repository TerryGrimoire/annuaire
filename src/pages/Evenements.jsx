import React, { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { depuisCode, image, lien, lireCsv, publiee, slug, useAnnuaire, virgules } from "./Associations";

/* ================================================================== *
 *  1. VOTRE GOOGLE SHEETS, onglet « Événements »
 *
 *  Un script y recopie vos Google Agendas toutes les heures.
 *  On peut aussi y ajouter des événements à la main : « Début » et
 *  « Fin » s’écrivent 15/05/2027 14:00, ou 15/05/2027 pour une journée.
 *
 *  Colonne « Type » : un des noms de TYPES, plus bas. Vide, le site le
 *  devine d’après le titre. Le type « Permanences » (psychologue,
 *  assistante sociale…) a sa propre partie, en bas de la page.
 *
 *  Fichier > Partager > Publier sur le Web > choisir l’onglet > CSV.
 *
 *  L’accueil utilise les mêmes événements. Ses liens ouvrent cette page
 *  avec une recherche : /evenements?recherche=marche tampon
 * ================================================================== */
const SHEET_EVENEMENTS = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAz2NfVvaU2vvTJlbo-056LpVMv825Q2-rSWbdwfxhZ8hZPDJT47XGhz5gktQJlneccdz_anN4Lq3w/pub?gid=553393244&single=true&output=csv";

const FUSEAU = "Indian/Reunion";
const JOUR = 24 * 60 * 60 * 1000;
const PASSES_GARDES = 92 * JOUR; // un événement passé reste affiché, en gris, pendant 3 mois
const PAR_PAGE = 6; // événements affichés au départ, puis à chaque « Afficher la suite »
const PASSES_VISIBLES = 4;

/* ================================================================== *
 *  2. LECTURE DES ÉVÉNEMENTS
 * ================================================================== */
const ZONES = ["Nord", "Est", "Sud", "Ouest"];
const COMMUNES = {
  Nord: ["saint-denis", "sainte-clotilde", "sainte-marie", "sainte-suzanne"],
  Est: ["saint-andre", "bras-panon", "salazie", "saint-benoit", "plaine-des-palmistes", "sainte-rose"],
  Sud: ["saint-philippe", "saint-joseph", "petite-ile", "saint-pierre", "terre-sainte", "tampon", "plaine-des-cafres", "entre-deux", "saint-louis", "cilaos", "avirons", "etang-sale"],
  Ouest: ["saint-leu", "trois-bassins", "saint-paul", "saint-gilles", "la-possession", "le-port", "97420"],
};

// Types d’événements : nom affiché, couleur, et mots du titre qui permettent de le deviner.
// Le premier qui correspond gagne : l’ordre compte.
export const TYPES = [
  { id: "permanence", nom: "Permanences", couleur: "#0c5a55", mots: /permanence|consultation|assistante? sociale?|^psy/ },
  { id: "marche", nom: "Marches", couleur: "#a3164a", mots: /marches? des (visibilites|fiertes)|\bpride\b/ },
  { id: "sante", nom: "Santé et écoute", couleur: "#0c5a55", mots: /depistage|psycholog|sante|\bvih\b|\bprep\b|groupe de parole|\becoute|prevention/ },
  { id: "emploi", nom: "Emploi et formation", couleur: "#5b4a12", mots: /emploi|formation|insertion|\bcv\b|recrutement/ },
  { id: "sport", nom: "Sport et danse", couleur: "#1c5f8c", mots: /sport|volley|\bfoot|yoga|natation|\bgym|danse|voguing|\bsega\b|maloya|heels/ },
  { id: "sortie", nom: "Sorties", couleur: "#1b6e4a", mots: /sortie|pique-?\s?nique|tour de l'ile|\brando|plage|balade|visite|excursion/ },
  { id: "culture", nom: "Culture", couleur: "#33407a", mots: /\bexpo|\bcine|\bfilm|projection|conference|lecture|theatre|forum|festival|debat|table ronde|podcast/ },
  { id: "fete", nom: "Fêtes et spectacles", couleur: "#6d1a86", mots: /\bball\b|\bdrag\b|soiree|\bfete|concert|karaoke|\bdj\b|\bshow\b|cabaret|spectacle/ },
  { id: "rencontre", nom: "Rencontres", couleur: "#a8321f", mots: /brunch|apero|\bcafe\b|repas|rencontre|gouter|ronn? koze/ },
  { id: "atelier", nom: "Ateliers", couleur: "#8a4200", mots: /atelier|cuisine|couture|\bstage\b|initiation/ },
  { id: "autre", nom: "Autres", couleur: "#4a4453", mots: /^/ },
];

const simple = (t = "") => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").trim();
const tirets = (t = "") => simple(t).replace(/\bste\b/g, "sainte").replace(/\bst\b/g, "saint").replace(/[^a-z0-9]+/g, "-");
const lienWeb = (t = "") => (t.match(/https?:\/\/[^\s<>"]+/i) || [""])[0];

const trouverType = (choisi, titre) =>
  TYPES.find((t) => simple(t.nom) === simple(choisi) || t.id === simple(choisi)) || TYPES.find((t) => t.mots.test(simple(titre)));

function devinerZone(lieu) {
  const texte = `-${tirets(lieu)}-`;
  return ZONES.find((z) => COMMUNES[z].some((c) => texte.includes(`-${c}-`))) || "";
}

// Lit « 2027-05-15 14:00 », « 15/05/2027 14:00 » ou « 15/05/2027 14 h », à l’heure de La Réunion.
// Sans heure, l’événement dure toute la journée.
function lireDate(texte) {
  const [, jours, h, min] = texte.match(/^(\S+)(?:\s+(\d{1,2})\s*[:h]\s*(\d{2})?)?/) || [];
  const [a, m, j] = /^\d{4}-/.test(jours) ? jours.split("-") : (jours || "").split("/").reverse();
  const deux = (n = "") => n.padStart(2, "0");
  const date = new Date(`${a}-${deux(m)}-${deux(j)}T${deux(h || "12")}:${min || "00"}:00+04:00`);
  return Number.isNaN(date.getTime()) ? null : { date, heure: Boolean(h) };
}

function lireEvenements(lignesLues) {
  const maintenant = Date.now();
  return lignesLues
    .map((ligne) => (titre) => ligne(titre).replace(/^'(?=[=+\-@])/, "")) // apostrophe ajoutée par le script
    .filter((lire) => publiee(lire) && lire("Titre") && lireDate(lire("Début")))
    .map((lire, i) => {
      const debut = lireDate(lire("Début"));
      const fin = lireDate(lire("Fin"));
      const lieu = lire("Lieu");
      const e = {
        id: `${i}-${lire("Titre")}`,
        titre: lire("Titre"),
        debut: debut.date,
        fin: fin && fin.date > debut.date ? fin.date : debut.date,
        journee: !debut.heure,
        repete: Boolean(lire("Répétition")),
        hebdo: simple(lire("Répétition")) === "chaque semaine",
        lieu,
        texte: lire("Description"),
        zone: ZONES.find((z) => simple(z) === simple(lire("Zone"))) || devinerZone(lieu),
        association: lire("Association"),
        photo: image(lire("Photo")),
        lien: lien(lire("Lien")),
        alaune: simple(lire("À la une")) === "oui",
        type: trouverType(lire("Type"), lire("Titre")),
      };
      // Rendez-vous hebdomadaire dont la date est passée : on avance à la semaine suivante
      while (e.hebdo && termine(e) < maintenant) {
        e.debut = new Date(e.debut.getTime() + 7 * JOUR);
        e.fin = new Date(e.fin.getTime() + 7 * JOUR);
      }
      e.passe = termine(e) < maintenant;
      return e;
    })
    .filter((e) => termine(e) >= maintenant - PASSES_GARDES);
}

// Une journée entière finit à minuit. Sans heure de fin, on garde l’événement affiché 3 heures.
function termine(e) {
  if (e.journee) return e.fin.getTime() + JOUR / 2;
  return e.fin > e.debut ? e.fin.getTime() : e.debut.getTime() + JOUR / 8;
}

// Les rendez-vous répétés, les permanences et les événements passés ont leur propre partie sur la page
const estPermanence = (e) => e.type.id === "permanence";

export function trier(tous) {
  const parDate = [...tous].sort((a, b) => a.debut - b.debut);
  const evenements = parDate.filter((e) => !estPermanence(e));
  const aVenir = evenements.filter((e) => !e.passe);
  return {
    uniques: aVenir.filter((e) => !e.repete),
    reguliers: aVenir.filter((e) => e.repete),
    passes: evenements.filter((e) => e.passe).reverse(), // le plus récent d’abord
    permanences: grouper(parDate.filter((e) => estPermanence(e) && !e.passe)),
  };
}

// Une seule fiche par permanence, avec toutes ses dates
function grouper(liste) {
  const groupes = new Map();
  liste.forEach((e) => {
    const cle = [e.titre, e.association, e.lieu].map(simple).join("|");
    if (groupes.has(cle)) groupes.get(cle).dates.push(e);
    else groupes.set(cle, { ...e, dates: [e] });
  });
  return [...groupes.values()];
}

// Tous les mots cherchés doivent se trouver dans l’événement. « St-Denis » vaut « Saint-Denis ».
function correspond(e, recherche) {
  const texte = tirets([e.titre, e.lieu, e.texte, e.association, e.zone, e.type.nom].join(" "));
  return tirets(recherche).split("-").every((mot) => texte.includes(mot));
}

/* ---------- Les périodes ---------- */
const aLaReunion = (annee, mois, jour, h = 0) => new Date(Date.UTC(annee, mois, jour, h - 4)); // mois : 0 = janvier

// Le mois des visibilités : du 10 mai au 10 juillet, puis celui de l’année suivante
export function moisDesVisibilites() {
  const annee = Number(format(new Date(), { year: "numeric" }));
  const prochaine = new Date() >= aLaReunion(annee, 6, 11) ? annee + 1 : annee;
  return { annee: prochaine, debut: aLaReunion(prochaine, 4, 10), fin: new Date(aLaReunion(prochaine, 6, 11) - 1) };
}

// « mois » (ce mois-ci), « week-end », « visibilites » ou un mois : « 2027-05 ». Pour « tout », pas de période.
const cleMois = (d) => new Date(d.getTime() + 4 * 60 * 60 * 1000).toISOString().slice(0, 7);

function periode(quoi) {
  if (quoi === "mois") return periode(cleMois(new Date()));
  if (quoi === "visibilites") return moisDesVisibilites();
  if (quoi === "week-end") {
    const ici = new Date(Date.now() + 4 * 60 * 60 * 1000); // l’heure de La Réunion, lue en UTC
    const versSamedi = ici.getUTCDay() === 0 ? -1 : 6 - ici.getUTCDay();
    const [a, m, j] = [ici.getUTCFullYear(), ici.getUTCMonth(), ici.getUTCDate() + versSamedi];
    return { debut: aLaReunion(a, m, j - 1, 17), fin: new Date(aLaReunion(a, m, j + 2) - 1) }; // dès le vendredi, 17 h
  }
  const [, annee, mois] = quoi.match(/^(\d{4})-(\d{2})$/) || [];
  return annee ? { debut: aLaReunion(+annee, mois - 1, 1), fin: new Date(aLaReunion(+annee, +mois, 1) - 1) } : null;
}

export function dansPeriode(e, p) {
  if (!p) return true;
  // Chaque semaine : on regarde la première date qui tombe dans la période
  const saut = e.hebdo ? Math.max(0, Math.ceil((p.debut - e.fin) / (7 * JOUR))) * 7 * JOUR : 0;
  return e.fin.getTime() + saut >= p.debut && e.debut.getTime() + saut <= p.fin;
}

/* ================================================================== *
 *  3. DATES EN FRANÇAIS, À L’HEURE DE LA RÉUNION
 * ================================================================== */
export const format = (date, options) => new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, ...options }).format(date);
const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const cleJour = (d) => format(d, { year: "numeric", month: "2-digit", day: "2-digit" });
const heure = (d) => format(d, { hour: "numeric", minute: "2-digit" }).replace(/^0/, "").replace(":", "\u00a0h\u00a0").replace(/\u00a000$/, "");
const jour = (d) => format(d, { weekday: "long", day: "numeric", month: "long" }).replace(/ 1 /, " 1er ");
const moisAnnee = (d) => majuscule(format(d, { month: "long", year: "numeric" }));

// Une soirée qui finit après minuit reste sur une seule date
const plusieursJours = (e) => cleJour(e.debut) !== cleJour(e.fin) && (e.journee || e.fin - e.debut > 12 * 60 * 60 * 1000);

const heures = (e) => (e.fin > e.debut ? `, de ${heure(e.debut)} à ${heure(e.fin)}` : `, à ${heure(e.debut)}`);

export function quand(e) {
  if (plusieursJours(e)) return `Du ${jour(e.debut)} au ${jour(e.fin)}`;
  if (e.journee) return majuscule(jour(e.debut));
  return `${majuscule(jour(e.debut))}${heures(e)}`;
}

export function rythme(e) {
  return e.hebdo ? `Tous les ${format(e.debut, { weekday: "long" })}s${e.journee ? "" : heures(e)}` : quand(e);
}

// « Ensuite » d’une permanence : les trois dates suivantes, avec l’heure seulement si elle change
export function datesSuivantes(p) {
  return p.dates.slice(1, 4).map((e) => (e.journee || heures(e) === heures(p) ? jour(e.debut) : `${jour(e.debut)}${heures(e)}`)).join(" ; ").replace(/ ; (?=[^;]*$)/, " et ").replace(/ ; /g, ", ");
}

/* ================================================================== *
 *  4. LIENS
 * ================================================================== */
const itineraire = (lieu) => (lienWeb(lieu) ? lienWeb(lieu) : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lieu)}`);

function ajouter(e) {
  const code = (d) =>
    e.journee
      ? new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" }).format(d).replace(/-/g, "")
      : d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const uneHeure = e.fin > e.debut ? 0 : JOUR / 24;
  const fin = new Date(e.fin.getTime() + (e.journee ? JOUR : uneHeure));
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: e.titre, dates: `${code(e.debut)}/${code(fin)}`, location: e.lieu, details: e.texte.slice(0, 800), ctz: FUSEAU })}`;
}

/* ================================================================== *
 *  5. EXEMPLES, visibles seulement sur votre ordinateur (npm run dev)
 *  tant que le lien de l’onglet est vide. Jamais sur le site en ligne.
 * ================================================================== */
function exemples() {
  const dans = (jours, h, duree) => {
    const d = new Date(Date.now() + jours * JOUR).toISOString().slice(0, 10);
    return { Publier: "oui", Début: `${d} ${h}:00`, Fin: `${d} ${h + duree}:00` };
  };
  // Le prochain jour donné, pour remplir aussi la page du mois des visibilités
  const le = (jour, mois, h, duree) => {
    const passe = new Date() > new Date(`${new Date().getFullYear()}-07-10T23:59:00+04:00`);
    const d = `${new Date().getFullYear() + (passe ? 1 : 0)}-${mois}-${jour}`;
    return { Publier: "oui", Début: `${d} ${h}:00`, Fin: `${d} ${h + duree}:00` };
  };
  const asso = "Nom de l’association";
  return lireEvenements(
    depuisCode([
      { ...le("16", "05", 14, 4), Titre: "Exemple : marche des visibilités", Lieu: "Barachois, Saint-Denis", Association: asso, Description: "Texte d’exemple. La colonne « À la une » met cet événement en grand. Il fait partie du mois des visibilités.", "À la une": "oui", Photo: "/associations/pilon.jpg" },
      { ...dans(5, 10, 3), Titre: "Exemple : atelier cuisine", Lieu: "11 allée des Jaspes, Saint-Denis", Association: asso, Description: "Texte d’exemple.", Lien: "https://exemple.re" },
      { ...dans(26, 11, 5), Titre: "Exemple : pique-nique", Lieu: "Front de mer, Le Port" },
      { ...dans(40, 18, 2), Titre: "Exemple : groupe de parole", Lieu: "Terre-Sainte, Saint-Pierre", Description: "Texte d’exemple." },
      { ...le("30", "05", 11, 3), Titre: "Exemple : brunch", Lieu: "Saint-Leu", Association: asso },
      { ...le("06", "06", 19, 4), Titre: "Exemple : ball", Lieu: "Saint-Denis", Association: asso },
      { ...le("27", "06", 11, 6), Titre: "Exemple : pique-nique arc-en-ciel", Association: asso },
      { ...le("04", "07", 14, 4), Titre: "Exemple : marche des visibilités du Sud", Lieu: "Le Tampon", Description: "Texte d’exemple. Il fait partie du mois des visibilités." },
      { ...dans(3, 18, 2), Titre: "Exemple : sport en équipe", Lieu: "Saint-Denis", Association: asso, Répétition: "Chaque semaine" },
    ])
  );
}

/* ================================================================== *
 *  6. LES ÉVÉNEMENTS, partagés avec l’accueil
 * ================================================================== */
let memoire = null; // évite de tout redemander à chaque page

function depart() {
  if (memoire) return memoire;
  if (SHEET_EVENEMENTS) return { etat: "chargement", evenements: [] };
  return import.meta.env.DEV ? { etat: "exemple", evenements: exemples() } : { etat: "vide", evenements: [] };
}

async function telecharger() {
  const reponse = await fetch(SHEET_EVENEMENTS);
  if (!reponse.ok) throw new Error(`Google Sheets ne répond pas (${reponse.status}).`);
  const csv = await reponse.text();
  if (!csv.split("\n")[0].includes("Titre")) throw new Error("Ce lien n’est pas celui de l’onglet « Événements » publié en CSV.");
  return lireEvenements(lireCsv(csv));
}

// etat : chargement, pret, erreur, vide (lien pas encore collé) ou exemple
export function useAgenda() {
  const [agenda, setAgenda] = useState(depart);

  useEffect(() => {
    if (!SHEET_EVENEMENTS || memoire) return undefined;
    let actif = true;
    telecharger()
      .then((evenements) => {
        memoire = { etat: "pret", evenements };
        if (actif) setAgenda(memoire);
      })
      .catch((erreur) => {
        console.error(erreur.message); // visible avec F12
        if (actif) setAgenda({ etat: "erreur", evenements: [] });
      });
    return () => {
      actif = false;
    };
  }, []);

  return agenda;
}

/* ================================================================== *
 *  7. AFFICHAGE
 * ================================================================== */
// Retire les liens écrits en toutes lettres et les rend cliquables
function Texte({ children }) {
  return children.split("\n").map((ligne, i) => (
    <p key={i + ligne}>
      {ligne.split(/(https?:\/\/[^\s]+)/).map((bout, j) =>
        /^https?:/.test(bout) ? <a key={j + bout} href={bout} target="_blank" rel="noreferrer">{bout.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a> : bout
      )}
    </p>
  ));
}

// S’inscrire : le lien de l’événement s’il y en a un, sinon les contacts sur la fiche de l’association
function Inscription({ e }) {
  const { associations } = useAnnuaire();
  if (e.lien) return <a className="ev-fort" href={e.lien} target="_blank" rel="noreferrer">Infos et inscription</a>;
  const assos = virgules(e.association).filter((nom) => associations.some((a) => a.slug === slug(nom)));
  return assos.map((nom) => (
    <Link key={nom} className="ev-fort" to={`/associations/${slug(nom)}#contact`} aria-label={assos.length > 1 ? undefined : `Infos et inscription auprès de ${nom}`}>
      {assos.length > 1 ? `Contacter ${nom}` : "Infos et inscription"}
    </Link>
  ));
}

function Actions({ e }) {
  return (
    <p className="ev-actions">
      <Inscription e={e} />
      <a href={ajouter(e)} target="_blank" rel="noreferrer">Ajouter à mon agenda</a>
      {e.lieu && <a href={itineraire(e.lieu)} target="_blank" rel="noreferrer">{lienWeb(e.lieu) ? "Rejoindre en ligne" : "Itinéraire"}</a>}
    </p>
  );
}

// « Pilon, Rive » : chaque association du site mène à sa fiche
function Organisateur({ nom }) {
  const { associations } = useAnnuaire();
  if (!nom) return null;
  return (
    <p className="ev-orga">
      Organisé par{" "}
      {virgules(nom).map((asso, i) => (
        <React.Fragment key={asso}>
          {i > 0 && ", "}
          {associations.some((a) => a.slug === slug(asso)) ? <Link to={`/associations/${slug(asso)}`}>{asso}</Link> : asso}
        </React.Fragment>
      ))}
    </p>
  );
}

export const lieuAffiche = (e) => (lienWeb(e.lieu) ? "En ligne" : e.lieu || "Lieu à préciser");

function Une({ e }) {
  const [photo, setPhoto] = useState(e.photo);
  return (
    <article className={`ev-une${photo ? "" : " ev-sans-photo"}`}>
      {photo && <img src={photo} alt="" onError={() => setPhoto("")} />}
      <div>
        <p className="ev-quand">{quand(e)}</p>
        <h2>{e.titre}</h2>
        <p>{lieuAffiche(e)}</p>
        <Organisateur nom={e.association} />
        {e.texte && <div className="ev-texte"><Texte>{e.texte}</Texte></div>}
        <Actions e={e} />
      </div>
    </article>
  );
}

const Unes = ({ liste }) => (liste.length ? <section className="ev-unes">{liste.map((e) => <Une key={e.id} e={e} />)}</section> : null);

const Type = ({ e }) => <p className="ev-type">{e.type.nom}</p>;

function Evenement({ e }) {
  const [photo, setPhoto] = useState(e.photo);
  return (
    <li className="ev-ligne" style={{ "--type": e.type.couleur }}>
      <p className="ev-date" aria-hidden="true">
        <span>{format(e.debut, { weekday: "short" }).replace(".", "")}</span>
        <strong>{format(e.debut, { day: "numeric" })}</strong>
        <span>{format(e.debut, { month: "short" }).replace(".", "")}</span>
      </p>
      <div>
        <Type e={e} />
        <h3>{e.titre}</h3>
        <p className="ev-quand">{quand(e)}</p>
        <p>{lieuAffiche(e)}</p>
        <Organisateur nom={e.association} />
        {e.texte && <div className="ev-texte"><Texte>{e.texte}</Texte></div>}
        <Actions e={e} />
      </div>
      {photo && <img src={photo} alt="" loading="lazy" onError={() => setPhoto("")} />}
    </li>
  );
}

// Psychologue, assistante sociale, dépistage… : après les événements, une fiche par permanence
function Permanences({ liste }) {
  if (!liste.length) return null;
  return (
    <section className="ev-permanences" id="permanences">
      <h2>Les permanences</h2>
      <p>Des moments d’accueil et d’accompagnement qui reviennent régulièrement.</p>
      <ul>
        {liste.map((p) => (
          <li key={p.id}>
            <h3>{p.titre}</h3>
            <p className="ev-quand">{rythme(p)}</p>
            {p.hebdo && <p>Prochaine date : {jour(p.debut)}</p>}
            {p.dates.length > 1 && <p>Ensuite : {datesSuivantes(p)}</p>}
            <p>{lieuAffiche(p)}</p>
            <Organisateur nom={p.association} />
            {p.texte && <div className="ev-texte"><Texte>{p.texte}</Texte></div>}
            <Actions e={p} />
          </li>
        ))}
      </ul>
      <p><Link to="/associations#permanences">Toutes les permanences de l’île, par zone</Link></p>
    </section>
  );
}

// Les événements passés, en gris, tout en bas
function Passes({ liste }) {
  const [tous, setTous] = useState(false);
  if (!liste.length) return null;
  return (
    <section className="ev-passes">
      <h2>Déjà passés</h2>
      <ul>
        {(tous ? liste : liste.slice(0, PASSES_VISIBLES)).map((e) => (
          <li key={e.id}>
            <h3>{e.titre}</h3>
            <p>{quand(e)}</p>
            <p>{[e.lieu && lieuAffiche(e), e.association && `organisé par ${e.association}`].filter(Boolean).join(", ")}</p>
          </li>
        ))}
      </ul>
      {!tous && liste.length > PASSES_VISIBLES && <button type="button" onClick={() => setTous(true)}>{liste.length - PASSES_VISIBLES > 1 ? `Voir les ${liste.length - PASSES_VISIBLES} autres` : "Voir l’autre"}</button>}
    </section>
  );
}

// Les filtres sont recopiés dans l’adresse : on peut partager le lien, ou ouvrir la page déjà triée
const FILTRES = ["quand", "type", "zone", "qui", "recherche"];

function useFiltres() {
  const [adresse, setAdresse] = useSearchParams();
  const lire = () => Object.fromEntries(FILTRES.map((f) => [f, adresse.get(f) || ""]));
  const ecrire = (choix) => new URLSearchParams(Object.entries(choix).filter(([, v]) => v));
  const [filtres, setFiltres] = useState(lire);
  const actuels = useRef(filtres);
  const enCours = useRef(new Set()); // adresses écrites ici, pas encore arrivées : à ne pas relire

  const changer = (choix) => {
    actuels.current = choix;
    setFiltres(choix);
    enCours.current.add(ecrire(choix).toString());
    setAdresse(ecrire(choix), { replace: true });
  };

  // Un lien du site ouvre cette page avec d’autres filtres
  useEffect(() => {
    const venus = lire();
    const texte = ecrire(venus).toString();
    if (texte === ecrire(actuels.current).toString()) {
      enCours.current.clear();
      return;
    }
    if (enCours.current.has(texte)) return;
    actuels.current = venus;
    setFiltres(venus);
  }, [adresse]);

  return {
    filtres,
    filtrer: (cle, valeur) => changer({ ...actuels.current, [cle]: valeur }),
    toutAfficher: () => changer({ ...Object.fromEntries(FILTRES.map((f) => [f, ""])), quand: "tout" }),
  };
}

export default function Evenements() {
  const { etat, evenements } = useAgenda();
  const { filtres, filtrer, toutAfficher } = useFiltres();
  const [ajoutes, setAjoutes] = useState(0); // événements ajoutés avec « Afficher la suite »
  const { type: choixType, zone: choixZone, qui: choixQui, recherche } = filtres;

  // La page s’ouvre sur « Ce mois-ci ». Un autre filtre ou une recherche passe à « Tout »,
  // sauf si on a choisi soi-même une période.
  const affine = Boolean(choixType || choixZone || choixQui || recherche);
  const choixQuand = filtres.quand === cleMois(new Date()) ? "mois" : filtres.quand || (affine ? "tout" : "mois");

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Événements | LGBT Réunion";
  }, []);

  useEffect(() => setAjoutes(0), [filtres]); // nouveau choix : on repart du début de la liste

  const gardes = evenements.filter(
    (e) =>
      (!choixType || e.type.id === choixType) &&
      (!choixZone || e.zone === choixZone) &&
      (!choixQui || virgules(e.association).some((a) => slug(a) === choixQui)) &&
      correspond(e, recherche)
  );
  const cherchee = periode(choixQuand);
  const toutes = trier(gardes);
  const choisis = trier(gardes.filter((e) => dansPeriode(e, cherchee)));

  // Plus rien ce mois-ci : on le dit, et on montre les trois prochains
  const ceMoisCi = choixQuand === "mois";
  const aVenirEnTout = toutes.uniques.length + toutes.reguliers.length;
  const moisVide = ceMoisCi && !affine && aVenirEnTout > 0 && !choisis.uniques.length && !choisis.reguliers.length;
  const uniques = moisVide ? toutes.uniques.slice(0, 3) : choisis.uniques;
  const reguliers = moisVide ? toutes.reguliers : choisis.reguliers;
  // « Ce mois-ci » garde les prochaines permanences et les derniers événements passés
  const { passes, permanences } = ceMoisCi ? toutes : choisis;

  const maintenant = periode("mois");
  const unes = uniques.filter((e) => e.alaune);
  const autres = uniques.filter((e) => !e.alaune);
  // « À la une » : en haut pour ce mois-ci ou la période choisie, sinon après le premier mois affiché
  const enHaut = (e) => dansPeriode(e, maintenant) || (cherchee && !ceMoisCi) || !autres.length || e.debut < autres[0].debut;
  const affiches = cherchee && !ceMoisCi ? autres : autres.slice(0, PAR_PAGE + ajoutes);
  const reste = autres.length - affiches.length;
  const nomDuMois = moisAnnee(new Date());
  const mois = affiches.reduce((groupes, e) => {
    const nom = e.debut < maintenant.debut ? nomDuMois : moisAnnee(e.debut); // commencé le mois dernier, pas encore fini
    const dernier = groupes[groupes.length - 1];
    if (dernier && dernier.nom === nom) dernier.liste.push(e);
    else groupes.push({ nom, liste: [e] });
    return groupes;
  }, []);

  // Les choix proposés viennent des événements à venir
  const aVenir = trier(evenements).uniques;
  const tous = evenements.filter((e) => !e.passe);
  const lesMois = [...new Map(aVenir.map((e) => [cleMois(e.debut), e.debut]))].filter(([cle]) => cle > cleMois(new Date()));
  const anneeActuelle = format(new Date(), { year: "numeric" });
  const lesTypes = TYPES.filter((t) => t.id !== "permanence" && tous.some((e) => e.type.id === t.id));
  const lesAssos = [...new Map(tous.flatMap((e) => virgules(e.association)).map((a) => [slug(a), a]))].sort((a, b) => a[1].localeCompare(b[1], "fr"));
  const quands = [
    ["mois", "Ce mois-ci"],
    ["tout", "Tout"],
    ["week-end", "Ce week-end"],
    ["visibilites", "Mois des visibilités"],
    // L’année s’affiche quand elle change, et pour un mois déjà cité : Décembre, Janvier 2028… Décembre 2028
    ...lesMois.map(([cle, d], i) => {
      const avant = i ? lesMois[i - 1][0].slice(0, 4) : anneeActuelle;
      return [cle, majuscule(format(d, cle.startsWith(avant) && !lesMois.slice(0, i).some(([c]) => c.endsWith(cle.slice(4))) ? { month: "long" } : { month: "long", year: "numeric" }))];
    }),
  ];

  const charge = etat === "pret" || etat === "exemple";
  const nombre = uniques.length + reguliers.length;

  return (
    <main className="ev">
      <style>{css}</style>
      <header>
        <h1>L’agenda LGBT+ de La Réunion</h1>
        {permanences.length > 0 && <p className="ev-intro">Vous cherchez de l’écoute ou un accompagnement ? <a href="#permanences">Voir les permanences</a></p>}
        {etat === "exemple" && <p className="ev-note">Ces événements sont des exemples. Collez le lien de l’onglet « Événements » en haut de Evenements.jsx pour afficher les vôtres.</p>}
        {charge && (
          <div className="ev-filtres">
            <fieldset>
              <legend>Quand ?</legend>
              <div className="ev-bande">
                {quands.map(([cle, nom]) => <button key={cle} type="button" aria-pressed={choixQuand === cle} onClick={() => filtrer("quand", cle)}>{nom}</button>)}
              </div>
            </fieldset>
            {lesTypes.length > 1 && (
              <fieldset>
                <legend>Quoi ?</legend>
                <div className="ev-bande">
                  {lesTypes.map((t) => (
                    <button key={t.id} type="button" className="ev-choix-type" style={{ "--type": t.couleur }} aria-pressed={choixType === t.id} onClick={() => filtrer("type", choixType === t.id ? "" : t.id)}>{t.nom}</button>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="ev-champs">
              <label>
                Où ?
                <select value={choixZone} onChange={(e) => filtrer("zone", e.target.value)}>
                  <option value="">Toute l’île</option>
                  {ZONES.map((z) => <option key={z}>{z}</option>)}
                </select>
              </label>
              <label>
                Avec qui ?
                <select value={choixQui} onChange={(e) => filtrer("qui", e.target.value)}>
                  <option value="">Toutes les associations</option>
                  {lesAssos.map(([cle, nom]) => <option key={cle} value={cle}>{nom}</option>)}
                </select>
              </label>
              <label>
                Chercher
                <input type="search" value={recherche} onChange={(e) => filtrer("recherche", e.target.value)} autoComplete="off" />
              </label>
            </div>
          </div>
        )}
      </header>

      {charge && (affine || (cherchee && !ceMoisCi)) && (
        <p className="ev-bilan">
          <strong role="status">{nombre ? `${nombre} événement${nombre > 1 ? "s" : ""} à venir` : permanences.length ? "Aucun événement, mais des permanences plus bas" : "Rien à venir avec ces filtres"}</strong>
          <button type="button" onClick={toutAfficher}>Tout afficher</button>
        </p>
      )}
      {choixQuand === "visibilites" && <p className="ev-info">Du 10 mai au 10 juillet {cherchee.annee}. <Link to="/mois-des-visibilites">Tout savoir sur le mois des visibilités</Link></p>}

      {etat === "chargement" && <p className="ev-message">Chargement de l’agenda…</p>}
      {etat === "vide" && <p className="ev-message">L’agenda arrive bientôt.</p>}
      {etat === "erreur" && <p className="ev-message">L’agenda ne répond pas pour le moment. Réessayez dans quelques minutes.</p>}
      {charge && !affine && !aVenirEnTout && !permanences.length && <p className="ev-message">Rien de prévu pour l’instant. Revenez bientôt.</p>}

      {moisVide && <p className="ev-message">Plus d’événement prévu en {format(new Date(), { month: "long" })}. Voici les prochains.</p>}
      <Unes liste={unes.filter(enHaut)} />
      {mois.map((m, i) => (
        <React.Fragment key={m.nom}>
          <section className="ev-mois">
            <h2>{m.nom === nomDuMois ? `Ce mois-ci, ${m.nom.toLowerCase()}` : m.nom}</h2>
            <ul>{m.liste.map((e) => <Evenement key={e.id} e={e} />)}</ul>
          </section>
          {i === 0 && <Unes liste={unes.filter((e) => !enHaut(e))} />}
        </React.Fragment>
      ))}
      {reste > 0 && <p className="ev-suite"><button type="button" onClick={() => setAjoutes(ajoutes + PAR_PAGE)}>Afficher la suite ({reste})</button></p>}
      {ceMoisCi && aVenirEnTout > nombre && <p className="ev-suite"><button type="button" onClick={() => filtrer("quand", "tout")}>Voir tous les événements à venir ({aVenirEnTout})</button></p>}

      {reguliers.length > 0 && (
        <section>
          <h2>Les rendez-vous réguliers</h2>
          <ul className="ev-reguliers">
            {reguliers.map((e) => (
              <li key={e.id} style={{ "--type": e.type.couleur }}>
                <Type e={e} />
                <h3>{e.titre}</h3>
                <p className="ev-quand">{rythme(e)}</p>
                <p>{lieuAffiche(e)}</p>
                <Organisateur nom={e.association} />
                {e.hebdo && <p>Prochaine date : {jour(e.debut)}</p>}
                {e.texte && <div className="ev-texte"><Texte>{e.texte}</Texte></div>}
                <Actions e={e} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Permanences liste={permanences} />
      <Passes liste={passes} />
    </main>
  );
}

const css = `
.ev { --encre: #211a2b; --doux: #f7f1ec; --rayon: 1.25rem; max-width: 80rem; margin: 0 auto; padding: clamp(2.5rem, 6vw, 5rem) clamp(1.1rem, 4vw, 2.5rem) 5rem; font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.55; color: var(--encre); }
.ev *, .ev *::before { box-sizing: border-box; font-family: inherit; }
.ev :is(h1, h2, h3, p, ul, li, section, header, article, fieldset) { width: auto; height: auto; max-height: none; margin: 0; padding: 0; border: 0; color: inherit; background: none; list-style: none; }
.ev :is(h1, h2, h3) { line-height: 1.1; font-weight: 800; letter-spacing: -.015em; text-wrap: balance; }
.ev h1 { max-width: 20ch; font-size: clamp(2.4rem, 7vw, 4.5rem); }
.ev header::before { content: ""; display: block; width: 7rem; height: .5rem; margin-bottom: 1.5rem; border-radius: 99rem; background: linear-gradient(90deg, #e40303 0 16.6%, #ff8c00 0 33.3%, #ffd500 0 50%, #008026 0 66.6%, #004dff 0 83.3%, #750787 0); }
.ev .ev-intro { margin-top: 1.25rem; font-size: 1.2rem; }
.ev .ev-note { margin-top: 1.5rem; padding: 1rem 1.25rem; border-radius: .75rem; background-color: #fff1c9; }
.ev section { margin-top: clamp(3rem, 7vw, 5rem); }
.ev section > h2 { margin-bottom: 1.25rem; font-size: clamp(1.7rem, 4vw, 2.5rem); }
.ev a { color: inherit; font-weight: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em; overflow-wrap: anywhere; }
.ev a:hover { text-decoration-thickness: 2px; }
.ev img { display: block; max-width: 100%; }
.ev :is(a, button, input, select):focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }
.ev .ev-message { margin-top: 3rem; font-size: 1.3rem; }

.ev button { font: inherit; box-shadow: none; cursor: pointer; }
.ev .ev-filtres { display: grid; gap: 1.5rem; margin-top: 2.25rem; padding: clamp(1.1rem, 3vw, 1.75rem); background-color: var(--doux); border-radius: var(--rayon); }
.ev fieldset { min-width: 0; }
.ev legend, .ev label { font-weight: 700; }
.ev legend { padding: 0; margin-bottom: .5rem; }
.ev .ev-bande { display: flex; flex-wrap: wrap; gap: .5rem; }
.ev .ev-bande button, .ev .ev-suite button, .ev .ev-passes button { width: auto; min-height: 2.75rem; padding: .35rem 1rem; font-weight: 500; color: var(--encre); background-color: #fff; border: 1px solid #b9aeb4; border-radius: 99rem; }
.ev .ev-bande button:hover, .ev .ev-suite button:hover, .ev .ev-passes button:hover { border-color: var(--encre); }
.ev .ev-bande button[aria-pressed="true"] { color: #fff; background-color: var(--encre); border-color: var(--encre); }
.ev .ev-choix-type::before { content: ""; display: inline-block; width: .7rem; height: .7rem; margin-right: .5rem; border-radius: 50%; background-color: var(--type); }
.ev .ev-bande .ev-choix-type[aria-pressed="true"] { background-color: var(--type); border-color: var(--type); }
.ev .ev-choix-type[aria-pressed="true"]::before { background-color: #fff; }
.ev .ev-champs { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 1rem; }
.ev :is(input, select) { display: block; width: 100%; min-height: 3rem; margin-top: .4rem; padding: .4rem 1rem; font: inherit; font-weight: 400; color: var(--encre); background-color: #fff; border: 1px solid #8c8087; border-radius: .75rem; }
.ev .ev-bilan { display: flex; flex-wrap: wrap; align-items: baseline; gap: .5rem 1.25rem; margin-top: 2rem; font-size: 1.25rem; }
.ev .ev-bilan button { padding: .4rem 0; font-size: 1.0625rem; color: inherit; background: none; border: 0; text-decoration: underline; text-underline-offset: .2em; }
.ev .ev-info { margin-top: .5rem; }
.ev .ev-suite { margin-top: 2rem; }

.ev .ev-quand, .ev .ev-orga { font-weight: 700; }
.ev .ev-texte { margin-top: .5rem; max-width: 42rem; }
.ev .ev-actions { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem 1.25rem; margin-top: .75rem; }
.ev .ev-actions .ev-fort { padding: .5rem 1.1rem; font-weight: 700; color: #fff; background-color: var(--encre); border-radius: 99rem; text-decoration: none; }
.ev .ev-actions .ev-fort:hover { text-decoration: underline; }
.ev .ev-une .ev-actions .ev-fort { color: var(--encre); background-color: #fff; }

.ev .ev-unes { display: grid; gap: 1.25rem; }
.ev .ev-une { display: grid; color: #fff; background-color: #6d1a86; border-radius: var(--rayon); overflow: hidden; }
.ev .ev-une img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
.ev .ev-une > div { padding: clamp(1.5rem, 5vw, 3.5rem); }
.ev .ev-une .ev-quand { font-size: 1.2rem; }
.ev .ev-une h2 { margin: .5rem 0 1rem; font-size: clamp(2.2rem, 6vw, 4rem); }
.ev .ev-une .ev-actions { margin-top: 1.5rem; }

.ev .ev-type { font-weight: 700; color: var(--type); }
.ev .ev-ligne { display: grid; grid-template-columns: 4.25rem minmax(0, 1fr); gap: 1rem 1.25rem; padding: 1.5rem 0; border-top: 1px solid #d9cfd3; }
.ev .ev-date { display: flex; flex-direction: column; align-items: center; align-self: start; padding: .55rem 0 .65rem; color: #fff; background-color: var(--type); border-radius: .9rem; }
.ev .ev-date span { font-size: .95rem; line-height: 1.2; }
.ev .ev-date strong { font-size: 2.1rem; line-height: 1; font-weight: 800; }
.ev .ev-ligne h3 { margin-bottom: .35rem; font-size: 1.5rem; }
.ev .ev-ligne > img { grid-column: 1 / -1; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 1rem; }

.ev .ev-reguliers { display: grid; gap: 1.25rem; }
.ev .ev-reguliers li { padding: 1.5rem; background-color: var(--doux); border-radius: var(--rayon); }
.ev .ev-reguliers h3 { margin: .1rem 0 .5rem; font-size: 1.5rem; }
.ev .ev-permanences { padding: clamp(1.25rem, 4vw, 2.5rem); border: 1px solid #d9cfd3; border-radius: var(--rayon); scroll-margin-top: 7.5rem; }
.ev .ev-permanences > h2 { margin-bottom: .5rem; font-size: clamp(1.5rem, 3vw, 2rem); }
.ev .ev-permanences ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr)); gap: 0 2.5rem; margin: 1.25rem 0; }
.ev .ev-permanences li { padding: 1.25rem 0; border-top: 1px solid #d9cfd3; }
.ev .ev-permanences h3 { margin-bottom: .35rem; font-size: 1.25rem; }
.ev .ev-permanences .ev-fort { color: var(--encre); background: none; box-shadow: inset 0 0 0 1px var(--encre); }
.ev .ev-passes { padding-top: 2.5rem; color: #69626d; border-top: 1px solid #d9cfd3; }
.ev .ev-passes ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr)); gap: 1rem; }
.ev .ev-passes li { padding: 1.1rem 1.25rem; background-color: #f1f0f2; border-radius: .9rem; }
.ev .ev-passes h3 { margin-bottom: .3rem; font-size: 1.15rem; font-weight: 700; }
.ev .ev-passes button { margin-top: 1.25rem; }

@media (max-width: 43.99rem) {
  .ev .ev-filtres { gap: 1.1rem; }
  /* Une seule ligne par choix, à faire glisser du doigt jusqu’au bord de l’encadré */
  .ev .ev-bande { flex-wrap: nowrap; margin: 0 -1.1rem; padding: .3rem 1.1rem; overflow-x: auto; scrollbar-width: none; }
  .ev .ev-bande button { flex: none; }
  .ev .ev-champs { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .9rem .75rem; }
  .ev .ev-champs label:last-child { grid-column: 1 / -1; }
  .ev select { padding: .4rem .6rem; text-overflow: ellipsis; }
}
@media (min-width: 44rem) {
  .ev .ev-reguliers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ev .ev-ligne { grid-template-columns: 5rem minmax(0, 1fr) auto; gap: 1.75rem; }
  .ev .ev-champs { grid-template-columns: 1fr 1fr 1.4fr; }
  .ev .ev-ligne > img { grid-column: auto; width: 15rem; }
}
@media (min-width: 60rem) {
  .ev .ev-une:not(.ev-sans-photo) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ev .ev-une img { height: 100%; min-height: 26rem; aspect-ratio: auto; }
  .ev .ev-une > div { align-self: center; }
  .ev .ev-reguliers { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
`;
