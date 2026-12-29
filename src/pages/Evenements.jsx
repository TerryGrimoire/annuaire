import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

/* ================================================================== *
 *  1. VOTRE GOOGLE AGENDA
 *
 *  AGENDAS : l’identifiant de l’agenda, qui doit être public.
 *    Google Agenda > Paramètres de l’agenda > Intégrer l’agenda.
 *    On peut en mettre plusieurs : ["premier@…", "deuxieme@…"]
 *  CLE_API : clé gratuite de Google Cloud, limitée à l’API Google
 *    Calendar et à l’adresse de votre site.
 *
 *  Dans la description d’un événement, ces lignes sont facultatives :
 *    Photo : https://i.postimg.cc/…
 *    Association : Pilon
 *    Zone : Nord            (sinon devinée d’après la commune du lieu)
 *    Lien : https://…       (inscription, billetterie, page Facebook)
 *    À la une : oui         (grand format en haut de la page)
 *
 *  L’accueil utilise le même agenda. Ses liens ouvrent cette page avec
 *  une recherche : /evenements?recherche=marche tampon
 * ================================================================== */
const AGENDAS = [];
const CLE_API = "";

const MOIS_AFFICHES = 12;
const FUSEAU = "Indian/Reunion";
const JOUR = 24 * 60 * 60 * 1000;

/* ================================================================== *
 *  2. LECTURE DE L’AGENDA
 * ================================================================== */
const ZONES = ["Nord", "Est", "Sud", "Ouest"];
const COMMUNES = {
  Nord: ["saint-denis", "sainte-clotilde", "sainte-marie", "sainte-suzanne"],
  Est: ["saint-andre", "bras-panon", "salazie", "saint-benoit", "plaine-des-palmistes", "sainte-rose"],
  Sud: ["saint-philippe", "saint-joseph", "petite-ile", "saint-pierre", "terre-sainte", "tampon", "plaine-des-cafres", "entre-deux", "saint-louis", "cilaos", "avirons", "etang-sale"],
  Ouest: ["saint-leu", "trois-bassins", "saint-paul", "saint-gilles", "la-possession", "le-port", "97420"],
};

const simple = (t = "") => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "'").trim();
const tirets = (t = "") => simple(t).replace(/\bste\b/g, "sainte").replace(/\bst\b/g, "saint").replace(/[^a-z0-9]+/g, "-");
const lienWeb = (t = "") => (t.match(/https?:\/\/[^\s<>"]+/i) || [""])[0];

function devinerZone(lieu) {
  const texte = `-${tirets(lieu)}-`;
  return ZONES.find((z) => COMMUNES[z].some((c) => texte.includes(`-${c}-`))) || "";
}

// Google renvoie parfois du HTML : on n’en garde que le texte et les adresses des liens
function enTexte(html = "") {
  const page = new DOMParser().parseFromString(html.replace(/<br\s*\/?>|<\/(p|div|li)>/gi, "\n"), "text/html");
  page.querySelectorAll("script, style").forEach((n) => n.remove());
  page.querySelectorAll("a[href]").forEach((a) => {
    let url = a.getAttribute("href");
    const redirige = url.match(/^https:\/\/www\.google\.com\/url\?.*?\bq=([^&]+)/);
    if (redirige) url = decodeURIComponent(redirige[1]);
    a.textContent = /^https?:/i.test(a.textContent.trim()) || !/^https?:/i.test(url) ? a.textContent.replace(/^\s*https?:.*$/i, url) : `${a.textContent} ${url}`;
  });
  return page.body.textContent.replace(/\u00a0/g, " ");
}

function lireDescription(html) {
  const infos = {};
  const texte = enTexte(html)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => {
      const trouve = l.match(/^(photo|association|zone|lien|à la une|a la une)\s*:\s*(.+)$/i);
      if (trouve) infos[simple(trouve[1])] = trouve[2].trim();
      return !trouve;
    })
    .join("\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  return { infos, texte };
}

// Un événement « toute la journée » n’a pas d’heure, et Google donne le lendemain comme fin
const moment = (m) => (m.dateTime ? new Date(m.dateTime) : new Date(`${m.date}T12:00:00+04:00`));

function preparer(e) {
  const { infos, texte } = lireDescription(e.description);
  const journee = Boolean(e.start.date);
  const debut = moment(e.start);
  const fin = journee ? new Date(moment(e.end).getTime() - JOUR) : moment(e.end);
  const lieu = e.location || "";
  return {
    id: e.id,
    serie: e.recurringEventId || "",
    titre: e.summary || "Événement",
    debut,
    fin,
    journee,
    lieu,
    texte,
    zone: ZONES.find((z) => simple(z) === simple(infos.zone)) || devinerZone(lieu),
    association: infos.association || "",
    photo: lienWeb(infos.photo),
    lien: lienWeb(infos.lien),
    alaune: simple(infos["a la une"]) === "oui",
  };
}

async function lireAgenda(id) {
  const maintenant = new Date();
  const jusqua = new Date(maintenant);
  jusqua.setMonth(jusqua.getMonth() + MOIS_AFFICHES);
  const reglages = new URLSearchParams({
    key: CLE_API,
    singleEvents: "true",
    orderBy: "startTime",
    timeMin: maintenant.toISOString(),
    timeMax: jusqua.toISOString(),
    timeZone: FUSEAU,
    maxResults: "2500",
  });
  const reponse = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events?${reglages}`);
  if (!reponse.ok) {
    const aide = {
      400: "La clé API est incorrecte.",
      403: "La clé API est refusée : vérifiez que l’API Google Calendar est activée et que l’adresse du site est autorisée.",
      404: "Agenda introuvable : vérifiez son identifiant et qu’il est bien public.",
    };
    throw new Error(`Google Agenda (${reponse.status}). ${aide[reponse.status] || ""}`);
  }
  const { items = [] } = await reponse.json();
  return items.filter((e) => e.start && e.end && e.status !== "cancelled" && e.visibility !== "private").map(preparer);
}

// D’un rendez-vous répété, on ne garde que la prochaine date et son rythme
export function trier(tous) {
  const series = new Map();
  const uniques = [];
  [...tous].sort((a, b) => a.debut - b.debut).forEach((e) => {
    if (!e.serie) uniques.push(e);
    else if (!series.has(e.serie)) series.set(e.serie, { ...e, suivant: null });
    else if (!series.get(e.serie).suivant) series.get(e.serie).suivant = e.debut;
  });
  const reguliers = [...series.values()].map((e) => ({ ...e, hebdo: Boolean(e.suivant) && Math.round((e.suivant - e.debut) / JOUR) === 7 }));
  return { uniques, reguliers };
}

// Tous les mots cherchés doivent se trouver dans l’événement. « St-Denis » vaut « Saint-Denis ».
function correspond(e, recherche) {
  const texte = tirets([e.titre, e.lieu, e.texte, e.association, e.zone].join(" "));
  return tirets(recherche).split("-").every((mot) => texte.includes(mot));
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

export function quand(e) {
  if (plusieursJours(e)) return `Du ${jour(e.debut)} au ${jour(e.fin)}`;
  if (e.journee) return majuscule(jour(e.debut));
  return `${majuscule(jour(e.debut))}, de ${heure(e.debut)} à ${heure(e.fin)}`;
}

function rythme(e) {
  const heures = e.journee ? "" : `, de ${heure(e.debut)} à ${heure(e.fin)}`;
  return e.hebdo ? `Tous les ${format(e.debut, { weekday: "long" })}s${heures}` : quand(e);
}

/* ================================================================== *
 *  4. LIENS
 * ================================================================== */
const itineraire = (lieu) => (lienWeb(lieu) ? lienWeb(lieu) : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lieu)}`);
const abonnement = (id) => `https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(id)}`;

function ajouter(e) {
  const code = (d) =>
    e.journee
      ? new Intl.DateTimeFormat("en-CA", { timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit" }).format(d).replace(/-/g, "")
      : d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const fin = e.journee ? new Date(e.fin.getTime() + JOUR) : e.fin;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: e.titre, dates: `${code(e.debut)}/${code(fin)}`, location: e.lieu, details: e.texte.slice(0, 800), ctz: FUSEAU })}`;
}

/* ================================================================== *
 *  5. EXEMPLES, visibles seulement sur votre ordinateur (npm run dev)
 *  tant que l’agenda n’est pas relié. Jamais sur le site en ligne.
 * ================================================================== */
function exemples() {
  const dans = (jours, h, duree) => {
    const d = new Date(Date.now() + jours * JOUR);
    d.setUTCHours(h - 4, 0, 0, 0);
    return { start: { dateTime: d.toISOString() }, end: { dateTime: new Date(d.getTime() + duree * 3600000).toISOString() } };
  };
  return [
    { id: "x1", summary: "Exemple : marche des visibilités", ...dans(12, 14, 4), location: "Barachois, Saint-Denis", description: "Texte d’exemple. La ligne « À la une » met cet événement en grand. Il fait partie du mois des visibilités.<br>Association : Nom de l’association<br>À la une : oui<br>Photo : /associations/pilon.jpg" },
    { id: "x2", summary: "Exemple : atelier cuisine", ...dans(5, 10, 3), location: "11 allée des Jaspes, Saint-Denis", description: "Texte d’exemple.<br>Association : Nom de l’association<br>Lien : https://exemple.re" },
    { id: "x3", summary: "Exemple : pique-nique", ...dans(26, 11, 5), location: "Front de mer, Le Port", description: "" },
    { id: "x4", summary: "Exemple : groupe de parole", ...dans(40, 18, 2), location: "Terre-Sainte, Saint-Pierre", description: "Texte d’exemple." },
    { id: "x7", summary: "Exemple : marche des visibilités du Sud", ...dans(47, 14, 4), location: "Le Tampon", description: "Texte d’exemple. Il fait partie du mois des visibilités." },
    { id: "x5", recurringEventId: "s1", summary: "Exemple : sport en équipe", ...dans(3, 18, 2), location: "Saint-Denis", description: "Association : Nom de l’association" },
    { id: "x6", recurringEventId: "s1", summary: "Exemple : sport en équipe", ...dans(10, 18, 2), location: "Saint-Denis", description: "" },
  ].map((e) => ({ ...preparer(e), photo: e.id === "x1" ? "/associations/pilon.jpg" : "" }));
}

/* ================================================================== *
 *  6. L’AGENDA, partagé avec l’accueil
 * ================================================================== */
const RELIE = AGENDAS.length > 0 && Boolean(CLE_API);
let memoire = null; // évite de redemander l’agenda à chaque page

function depart() {
  if (memoire) return memoire;
  if (RELIE) return { etat: "chargement", evenements: [] };
  return import.meta.env.DEV ? { etat: "exemple", evenements: exemples() } : { etat: "vide", evenements: [] };
}

// etat : chargement, pret, erreur, vide (agenda pas encore relié) ou exemple
export function useAgenda() {
  const [agenda, setAgenda] = useState(depart);

  useEffect(() => {
    if (!RELIE || memoire) return undefined;
    let actif = true;
    Promise.allSettled(AGENDAS.map(lireAgenda)).then((resultats) => {
      resultats.filter((r) => r.reason).forEach((r) => console.error(r.reason.message)); // visible avec F12
      const enPanne = resultats.every((r) => r.reason);
      const lu = { etat: enPanne ? "erreur" : "pret", evenements: resultats.flatMap((r) => r.value || []) };
      if (!enPanne) memoire = lu;
      if (actif) setAgenda(lu);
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

function Actions({ e }) {
  return (
    <p className="ev-actions">
      {e.lien && <a className="ev-fort" href={e.lien} target="_blank" rel="noreferrer">Infos et inscription</a>}
      <a href={ajouter(e)} target="_blank" rel="noreferrer">Ajouter à mon agenda</a>
      {e.lieu && <a href={itineraire(e.lieu)} target="_blank" rel="noreferrer">{lienWeb(e.lieu) ? "Rejoindre en ligne" : "Itinéraire"}</a>}
    </p>
  );
}

export const lieuAffiche = (e) => (lienWeb(e.lieu) ? "En ligne" : e.lieu);

function Une({ e }) {
  const [photo, setPhoto] = useState(e.photo);
  return (
    <article className={`ev-une${photo ? "" : " ev-sans-photo"}`}>
      {photo && <img src={photo} alt="" onError={() => setPhoto("")} />}
      <div>
        <p className="ev-quand">{quand(e)}</p>
        <h2>{e.titre}</h2>
        {e.lieu && <p>{lieuAffiche(e)}</p>}
        {e.association && <p>Avec {e.association}</p>}
        {e.texte && <div className="ev-texte"><Texte>{e.texte}</Texte></div>}
        <Actions e={e} />
      </div>
    </article>
  );
}

function Evenement({ e }) {
  const [photo, setPhoto] = useState(e.photo);
  return (
    <li className={`ev-ligne ev-${simple(e.zone) || "ile"}`}>
      <p className="ev-date" aria-hidden="true">
        <span>{format(e.debut, { weekday: "short" }).replace(".", "")}</span>
        <strong>{format(e.debut, { day: "numeric" })}</strong>
      </p>
      <div>
        <h3>{e.titre}</h3>
        <p className="ev-quand">{quand(e)}</p>
        <p>{[lieuAffiche(e), e.association && `avec ${e.association}`].filter(Boolean).join(", ")}</p>
        {e.texte && <div className="ev-texte"><Texte>{e.texte}</Texte></div>}
        <Actions e={e} />
      </div>
      {photo && <img src={photo} alt="" loading="lazy" onError={() => setPhoto("")} />}
    </li>
  );
}

export default function Evenements() {
  const { etat, evenements } = useAgenda();
  const [zone, setZone] = useState("");
  const [adresse, setAdresse] = useSearchParams();
  const recherche = adresse.get("recherche") || "";
  const chercher = (mots) => setAdresse(mots ? { recherche: mots } : {}, { replace: true });

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Événements | LGBT Réunion";
  }, []);

  const { uniques, reguliers } = trier(evenements.filter((e) => (!zone || e.zone === zone) && correspond(e, recherche)));
  const unes = uniques.filter((e) => e.alaune);
  const mois = uniques.filter((e) => !e.alaune).reduce((groupes, e) => {
    const nom = moisAnnee(e.debut);
    const dernier = groupes[groupes.length - 1];
    if (dernier && dernier.nom === nom) dernier.liste.push(e);
    else groupes.push({ nom, liste: [e] });
    return groupes;
  }, []);
  const charge = etat === "pret" || etat === "exemple";

  return (
    <main className="ev">
      <style>{css}</style>
      <header>
        <h1>L’agenda LGBT+ de La Réunion</h1>
        <p className="ev-intro">Marches, ateliers, sorties et rendez-vous de toute l’île.</p>
        {etat === "exemple" && <p className="ev-note">Ces événements sont des exemples. Reliez votre Google Agenda en haut de Evenements.jsx pour afficher les vôtres.</p>}
        {charge && (
          <div className="ev-filtres">
            <fieldset>
              <legend>Où ?</legend>
              {["", ...ZONES].map((z) => (
                <button key={z} type="button" aria-pressed={zone === z} onClick={() => setZone(z)}>{z || "Toute l’île"}</button>
              ))}
            </fieldset>
            <label>
              Chercher un événement
              <input type="search" value={recherche} onChange={(e) => chercher(e.target.value)} autoComplete="off" />
            </label>
          </div>
        )}
      </header>

      <div aria-live="polite">
        {etat === "chargement" && <p className="ev-message">Chargement de l’agenda…</p>}
        {etat === "vide" && <p className="ev-message">L’agenda arrive bientôt.</p>}
        {etat === "erreur" && <p className="ev-message">L’agenda ne répond pas pour le moment. Réessayez dans quelques minutes.</p>}
        {charge && !uniques.length && !reguliers.length && (
          <div className="ev-message">
            <p>{zone || recherche ? "Rien ne correspond dans l’agenda pour l’instant." : "Rien de prévu pour l’instant. Revenez bientôt."}</p>
            {(zone || recherche) && <button type="button" onClick={() => { setZone(""); chercher(""); }}>Voir tout l’agenda</button>}
          </div>
        )}

        {unes.length > 0 && <section className="ev-unes">{unes.map((e) => <Une key={e.id} e={e} />)}</section>}

        {mois.map((m) => (
          <section key={m.nom} className="ev-mois">
            <h2>{m.nom}</h2>
            <ul>{m.liste.map((e) => <Evenement key={e.id} e={e} />)}</ul>
          </section>
        ))}

        {reguliers.length > 0 && (
          <section>
            <h2>Les rendez-vous réguliers</h2>
            <ul className="ev-reguliers">
              {reguliers.map((e) => (
                <li key={e.serie}>
                  <p className="ev-quand">{rythme(e)}</p>
                  <h3>{e.titre}</h3>
                  <p>{[lieuAffiche(e), e.association && `avec ${e.association}`].filter(Boolean).join(", ")}</p>
                  {e.hebdo && <p>Prochaine date : {jour(e.debut)}</p>}
                  {e.texte && <div className="ev-texte"><Texte>{e.texte}</Texte></div>}
                  <Actions e={e} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {AGENDAS.length > 0 && etat !== "chargement" && (
          <section className="ev-abonner">
            <h2>Ne ratez plus rien</h2>
            <p>Ajoutez cet agenda à votre Google Agenda : les nouveaux événements y arriveront tout seuls.</p>
            <p>{AGENDAS.map((id, i) => <a key={id} className="ev-bouton" href={abonnement(id)} target="_blank" rel="noreferrer">{AGENDAS.length > 1 ? `S’abonner à l’agenda ${i + 1}` : "S’abonner à l’agenda"}</a>)}</p>
          </section>
        )}
      </div>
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
.ev :is(a, button, input):focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }
.ev .ev-message { margin-top: 3rem; font-size: 1.3rem; }
.ev .ev-message button { margin-top: 1rem; font-size: 1.0625rem; }

.ev .ev-filtres { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 1.5rem 2.5rem; margin-top: 2rem; }
.ev fieldset { display: flex; flex-wrap: wrap; gap: .5rem; min-width: 0; }
.ev legend { padding: 0; margin-bottom: .5rem; font-weight: 700; }
.ev label { flex: 1 1 16rem; max-width: 26rem; font-weight: 700; }
.ev input { display: block; width: 100%; min-height: 3rem; margin-top: .5rem; padding: .4rem 1rem; font: inherit; font-weight: 400; color: var(--encre); background-color: #fff; border: 1px solid #8c8087; border-radius: .75rem; }
.ev :is(fieldset, .ev-message) button { width: auto; min-height: 3rem; padding: .4rem 1.1rem; font: inherit; font-weight: 500; color: var(--encre); background-color: #fff; border: 1px solid #b9aeb4; border-radius: 99rem; box-shadow: none; cursor: pointer; }
.ev :is(fieldset, .ev-message) button:hover { border-color: var(--encre); }
.ev fieldset button[aria-pressed="true"] { color: #fff; background-color: var(--encre); border-color: var(--encre); }

.ev .ev-quand { font-weight: 700; }
.ev .ev-texte { margin-top: .5rem; max-width: 42rem; }
.ev .ev-actions { display: flex; flex-wrap: wrap; gap: .5rem 1.25rem; margin-top: .75rem; }
.ev .ev-actions .ev-fort { font-weight: 700; }

.ev .ev-unes { display: grid; gap: 1.25rem; }
.ev .ev-une { display: grid; color: #fff; background-color: #6d1a86; border-radius: var(--rayon); overflow: hidden; }
.ev .ev-une img { width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
.ev .ev-une > div { padding: clamp(1.5rem, 5vw, 3.5rem); }
.ev .ev-une .ev-quand { font-size: 1.2rem; }
.ev .ev-une h2 { margin: .5rem 0 1rem; font-size: clamp(2.2rem, 6vw, 4rem); }
.ev .ev-une .ev-actions { margin-top: 1.5rem; }

.ev .ev-ligne { --zone: #6d1a86; display: grid; grid-template-columns: 4.25rem minmax(0, 1fr); gap: 1rem 1.25rem; padding: 1.5rem 0; border-top: 1px solid #d9cfd3; }
.ev .ev-nord { --zone: #1c5f8c; }
.ev .ev-est { --zone: #1b6e4a; }
.ev .ev-sud { --zone: #a8321f; }
.ev .ev-ouest { --zone: #9a4a00; }
.ev .ev-date { display: flex; flex-direction: column; align-items: center; justify-content: center; align-self: start; height: 4.75rem; color: #fff; background-color: var(--zone); border-radius: .9rem; }
.ev .ev-date span { font-size: .95rem; line-height: 1.2; }
.ev .ev-date strong { font-size: 2.1rem; line-height: 1; font-weight: 800; }
.ev .ev-ligne h3 { margin-bottom: .35rem; font-size: 1.5rem; }
.ev .ev-ligne > img { grid-column: 1 / -1; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; border-radius: 1rem; }

.ev .ev-reguliers { display: grid; gap: 1.25rem; }
.ev .ev-reguliers li { padding: 1.5rem; background-color: var(--doux); border-radius: var(--rayon); }
.ev .ev-reguliers h3 { margin: .35rem 0 .5rem; font-size: 1.5rem; }
.ev .ev-abonner { padding: clamp(1.5rem, 5vw, 3rem); color: #fff; background-color: var(--encre); border-radius: var(--rayon); }
.ev .ev-abonner h2 { margin-bottom: .75rem; }
.ev .ev-bouton { display: inline-block; margin: 1.25rem .75rem 0 0; padding: .85rem 1.4rem; font-weight: 700; color: var(--encre); background-color: #fff; border-radius: 99rem; text-decoration: none; }
.ev .ev-bouton:hover { text-decoration: underline; }

@media (min-width: 44rem) {
  .ev .ev-reguliers { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ev .ev-ligne { grid-template-columns: 5rem minmax(0, 1fr) auto; gap: 1.75rem; }
  .ev .ev-ligne > img { grid-column: auto; width: 15rem; }
}
@media (min-width: 60rem) {
  .ev .ev-une:not(.ev-sans-photo) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ev .ev-une img { height: 100%; min-height: 26rem; aspect-ratio: auto; }
  .ev .ev-une > div { align-self: center; }
  .ev .ev-reguliers { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
`;
