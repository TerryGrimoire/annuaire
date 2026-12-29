import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { depuisCode, image, lignes, paires, publiee, slug, typo, useAnnuaire, useFeuille, virgules } from "./Associations";

/* ================================================================== *
 *  1. VOTRE GOOGLE SHEETS, onglet « Marches » : une ligne par marche
 *     « saint-denis » dans la colonne Adresse = /marche/saint-denis
 *
 *  Fichier > Partager > Publier sur le Web > choisir l’onglet > CSV.
 *  Tant que le lien est vide, la page utilise les données ci-dessous.
 * ================================================================== */
const SHEET_MARCHES = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAz2NfVvaU2vvTJlbo-056LpVMv825Q2-rSWbdwfxhZ8hZPDJT47XGhz5gktQJlneccdz_anN4Lq3w/pub?gid=1845023279&single=true&output=csv";

const MARCHES = [
  {
    Publier: "oui",
    Adresse: "saint-denis",
    Titre: "La marche des visibilités de Saint-Denis",
    Date: "Week-end du 15 au 17 mai 2027",
    Avertissement: "Les horaires et le parcours ci-dessous sont ceux du 17 mai 2026. Ceux de 2027 seront annoncés ici.",
    Accroche: "Du Jardin de l’État au Barachois, la marche qui ouvre le mois des visibilités.",
    "L’essentiel": `Rendez-vous | 13 h, devant le Jardin de l’État, côté rue de Paris
Départ | 14 h
Arrivée | Vers 16 h, au Barachois
Participer | Gratuit et ouvert à tout le monde`,
    // Un point par ligne : nom | latitude, longitude. Sans nom, il sert seulement à dessiner le tracé.
    Parcours: `Jardin de l’État | -20.88557, 55.45102
| -20.87951, 55.44887
Avenue de la Victoire | -20.87891, 55.44865
| -20.87583, 55.44756
| -20.87468, 55.44711
| -20.87395, 55.44677
| -20.87341, 55.44676
| -20.87283, 55.44706
Barachois | -20.87225, 55.44770`,
    "Détail du parcours": "On descend la rue de Paris, puis l’avenue de la Victoire, jusqu’au front de mer.",
    Programme: `Le matin | Riz sofé partagé au Château Morange
13 h | Micro ouvert devant le Jardin de l’État
14 h | Départ du cortège
16 h | Discours au Barachois, puis concert et DJ set
18 h 30 | Fin de la journée`,
    Présentation: `La première marche a eu lieu le 16 mai 2021. Depuis, elle revient chaque année à la mi-mai et ouvre le mois des visibilités.
L’association Requeer l’organise, avec Pilon en 2026. Cette sixième édition avait pour mot d’ordre « Kwir soudé dann malizé ». Pour la première fois, elle était précédée d’un week-end d’ateliers, de rencontres et de spectacles au Château Morange.`,
    "Pourquoi marcher": `Pour être vu·es. Quand on ne voit personne qui nous ressemble, on se croit seul·e. Dans le cortège, certaines personnes arrivent seules et repartent en sachant qu’elles ne le sont pas.
Pour celles et ceux qui ne peuvent pas marcher. À La Réunion, la famille et le voisinage comptent beaucoup, et vivre ouvertement reste difficile.
Pour nos droits. Ils ont avancé parce que des gens se sont mobilisés, et ils peuvent reculer.`,
    "Bon à savoir": `Vous pouvez venir seul·e, en famille ou entre ami·es, que vous soyez LGBT+ ou allié·e.
Vous ne voulez pas être reconnu·e ? En 2026, des stickers étaient distribués au départ pour participer en gardant son anonymat.
On marche en début d’après-midi : prenez de l’eau et de quoi vous protéger du soleil.
Marcher est difficile pour vous ? Rejoignez directement le Barachois pour les discours et le concert.`,
    Organisation: "Requeer, Pilon",
    Photo: "/affiche/marche-saint-denis.webp",
  },
  {
    Publier: "oui",
    Adresse: "tampon",
    Titre: "La marche des visibilités du Tampon",
    Date: "Date à venir",
    Avertissement: "Les informations ci-dessous sont celles du 11 juillet 2026. Celles de 2027 seront annoncées ici.",
    Accroche: "La marche du Sud, dans les Hauts.",
    "L’essentiel": `Village associatif | De 9 h 30 à 12 h 30, parc Jean de Cambiaire
Départ | 14 h
Discours | 16 h
Participer | Ouvert à tout le monde`,
    Parcours: "Parc Jean de Cambiaire | -21.28145, 55.51917",
    "Détail du parcours": "Le village associatif s’installe dans le parc, au centre-ville. Le tracé de la marche sera ajouté dès qu’il sera connu.",
    Programme: `9 h 30 | Ouverture du village associatif
12 h 30 | Fermeture du village
14 h | Départ de la marche
16 h | Discours`,
    Présentation: `Le Sud a aussi sa marche. Elle a d’abord eu lieu à Saint-Pierre, puis au Tampon pour la première fois en 2026.
La Kaz Masikrok l’organise, avec Pilon, Requeer, Le FAAR et le Planning familial 974. Son mot d’ordre en 2026 : « Kwir lé o, kwir en lèr ! »`,
    "Pourquoi marcher": `Pour les Hauts. Tout le monde ne peut pas descendre à Saint-Pierre ou à Saint-Denis. Marcher au Tampon, c’est dire que personne n’est mis de côté.
Pour être vu·es. Quand on ne voit personne qui nous ressemble, on se croit seul·e.
Pour nos droits. L’accès aux soins reste compliqué, surtout pour les personnes trans, et les discours hostiles sont toujours là.`,
    "Bon à savoir": `Vous pouvez venir seul·e, en famille ou entre ami·es, que vous soyez LGBT+ ou allié·e.
Le village associatif, le matin, est un bon moment pour rencontrer les associations et poser vos questions.
Au Tampon, il peut faire frais en juillet : prévoyez une veste.`,
    Organisation: "La Kaz Masikrok, Pilon, Requeer, Le FAAR, Planning familial 974",
    Photo: "/affiche/marche-tampon.webp",
  },
];

/* ================================================================== *
 *  2. LECTURE DES DONNÉES
 * ================================================================== */
const point = ({ titre, detail }) => {
  const [lat, lon] = detail.split(",").map((n) => Number.parseFloat(n));
  return Math.abs(lat) <= 85 && Math.abs(lon) <= 180 ? { nom: titre, lat, lon } : null;
};

const lireMarches = (lignesLues) =>
  lignesLues
    .filter((lire) => publiee(lire) && lire("Titre") && slug(lire("Adresse")))
    .map((lire) => ({
      adresse: slug(lire("Adresse")),
      titre: lire("Titre"),
      date: lire("Date"),
      avertissement: lire("Avertissement"),
      accroche: lire("Accroche"),
      essentiel: paires(lire("L’essentiel")).filter((l) => l.detail),
      points: paires(lire("Parcours")).map(point).filter(Boolean),
      parcours: lire("Détail du parcours"),
      programme: paires(lire("Programme")).filter((l) => l.detail),
      presentation: lignes(lire("Présentation")),
      pourquoi: lignes(lire("Pourquoi marcher")),
      savoir: lignes(lire("Bon à savoir")),
      organisation: virgules(lire("Organisation")),
      photo: image(lire("Photo")),
    }));

const secours = lireMarches(depuisCode(MARCHES));

/* ================================================================== *
 *  3. LA CARTE (fond OpenStreetMap, sans rien installer)
 * ================================================================== */
const TUILE = 256;
const MARGE = 70;

// Position d’un point sur la carte du monde, en pixels
function projeter({ lat, lon }, zoom) {
  const taille = TUILE * 2 ** zoom;
  const sinus = Math.sin((lat * Math.PI) / 180);
  return { x: ((lon + 180) / 360) * taille, y: (0.5 - Math.log((1 + sinus) / (1 - sinus)) / (4 * Math.PI)) * taille };
}

function cadrer(points, zoom) {
  const places = points.map((p) => ({ ...p, ...projeter(p, zoom) }));
  const xs = places.map((p) => p.x);
  const ys = places.map((p) => p.y);
  const [gauche, haut] = [Math.min(...xs) - MARGE, Math.min(...ys) - MARGE];
  return { zoom, places, gauche, haut, largeur: Math.max(...xs) + MARGE - gauche, hauteur: Math.max(...ys) + MARGE - haut };
}

function kilometres(points) {
  const rad = Math.PI / 180;
  return points.slice(1).reduce((total, b, i) => {
    const a = points[i];
    return total + 6371 * Math.hypot((b.lat - a.lat) * rad, (b.lon - a.lon) * rad * Math.cos(a.lat * rad));
  }, 0);
}

function Carte({ points }) {
  const petit = window.innerWidth < 700;
  // Le plus grand zoom qui montre tout le parcours
  let vue = cadrer(points, 17);
  while (vue.zoom > 3 && (vue.hauteur > (petit ? 480 : 820) || vue.largeur > (petit ? 360 : 760))) vue = cadrer(points, vue.zoom - 1);
  if (points.length === 1) vue = { ...cadrer(points, 16), ...((c) => ({ gauche: c.x - 180, haut: c.y - 180, largeur: 360, hauteur: 360 }))(projeter(points[0], 16)) };

  // Des tuiles en plus tout autour, pour remplir le cadre quelle que soit sa forme
  const tuiles = [];
  const debord = 640;
  for (let x = Math.floor((vue.gauche - debord) / TUILE); x * TUILE < vue.gauche + vue.largeur + debord; x += 1) {
    for (let y = Math.floor((vue.haut - TUILE / 2) / TUILE); y * TUILE < vue.haut + vue.hauteur + TUILE / 2; y += 1) tuiles.push([x, y]);
  }
  const etapes = vue.places.filter((p) => p.nom);
  const echelle = Math.max(1, vue.hauteur / 560); // repères de la même taille à tous les zooms

  return (
    <div className="ma-carte">
      <svg viewBox={`0 0 ${vue.largeur} ${vue.hauteur}`} role="img" aria-label={`Carte : ${etapes.map((p) => p.nom).join(", ")}`}>
        {tuiles.map(([x, y]) => (
          <image key={`${x}-${y}`} href={`https://tile.openstreetmap.org/${vue.zoom}/${x}/${y}.png`} x={x * TUILE - vue.gauche} y={y * TUILE - vue.haut} width={TUILE + 0.5} height={TUILE + 0.5} />
        ))}
        {["#fff", "#c2185b"].map((couleur, i) => (
          <polyline key={couleur} points={vue.places.map((p) => `${p.x - vue.gauche},${p.y - vue.haut}`).join(" ")} fill="none" stroke={couleur} strokeWidth={(i ? 6 : 12) * echelle} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {etapes.map((p, i) => (
          <g key={p.nom} transform={`translate(${p.x - vue.gauche} ${p.y - vue.haut}) scale(${echelle})`}>
            <circle r="17" fill="#24113f" stroke="#fff" strokeWidth="3" />
            <text textAnchor="middle" dy="6" fill="#fff" fontSize="17" fontWeight="800">{i + 1}</text>
          </g>
        ))}
      </svg>
      <a className="ma-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
    </div>
  );
}

// Un seul point : on montre le lieu. Plusieurs : l’itinéraire à pied.
function lienItineraire(points) {
  const ecrire = (p) => `${p.lat},${p.lon}`;
  if (points.length === 1) return `https://www.google.com/maps/search/?${new URLSearchParams({ api: 1, query: ecrire(points[0]) })}`;
  const reglages = { api: 1, origin: ecrire(points[0]), destination: ecrire(points[points.length - 1]), travelmode: "walking" };
  const etapes = points.slice(1, -1).filter((p) => p.nom).slice(0, 8);
  if (etapes.length) reglages.waypoints = etapes.map(ecrire).join("|");
  return `https://www.google.com/maps/dir/?${new URLSearchParams(reglages)}`;
}

/* ================================================================== *
 *  4. LA PAGE
 * ================================================================== */
// « Pour être vu·es. Quand on… » : la première phrase devient le titre
const couper = (texte) => texte.match(/^(.{3,60}?[.!?]) (.+)$/)?.slice(1) || ["", texte];

export default function Marche() {
  const adresse = slug(useParams().adresse);
  const marches = useFeuille(SHEET_MARCHES, lireMarches, secours);
  const { associations } = useAnnuaire();
  const marche = marches.find((m) => m.adresse === adresse);
  const titre = marche ? marche.titre : "Marche introuvable";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [adresse]);

  useEffect(() => {
    document.title = `${titre} | LGBT Réunion`;
  }, [titre]);

  if (!marche) {
    return (
      <main className="ma">
        <style>{css}</style>
        <h1>Cette page n’existe pas</h1>
        <p><Link className="ma-bouton" to="/mois-des-visibilites">Le mois des visibilités</Link></p>
      </main>
    );
  }

  const { points } = marche;
  const etapes = points.filter((p) => p.nom);
  const distance = kilometres(points);
  const autres = marches.filter((m) => m.adresse !== adresse);

  return (
    <main className="ma">
      <style>{css}</style>

      <header className={marche.photo ? "" : "ma-sans-photo"}>
        {marche.photo && <img src={marche.photo} alt="" />}
        <div>
          <h1>{typo(marche.titre)}</h1>
          {marche.date && <p className="ma-date">{typo(marche.date)}</p>}
          {marche.accroche && <p>{typo(marche.accroche)}</p>}
        </div>
      </header>

      {marche.avertissement && <p className="ma-note">{typo(marche.avertissement)}</p>}

      {marche.essentiel.length > 0 && (
        <section>
          <h2>L’essentiel</h2>
          <dl className="ma-essentiel">
            {marche.essentiel.map((l) => (
              <div key={l.titre}>
                <dt>{typo(l.titre)}</dt>
                <dd>{typo(l.detail)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {points.length > 0 && (
        <section>
          <h2>{points.length > 1 ? "Le parcours" : "Où se retrouver"}</h2>
          <div className="ma-parcours">
            <Carte points={points} />
            <div>
              {marche.parcours && <p>{typo(marche.parcours)}</p>}
              <ol>
                {etapes.map((p) => <li key={p.nom}>{typo(p.nom)}</li>)}
              </ol>
              {points.length > 1 && <p>Environ {distance.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} km à pied.</p>}
              <a className="ma-bouton" href={lienItineraire(points)} target="_blank" rel="noreferrer">{points.length > 1 ? "Ouvrir l’itinéraire" : "Ouvrir dans Google Maps"}</a>
            </div>
          </div>
        </section>
      )}

      {marche.programme.length > 0 && (
        <section>
          <h2>Le déroulé de la journée</h2>
          <ol className="ma-programme">
            {marche.programme.map((l) => (
              <li key={l.titre + l.detail}><strong>{typo(l.titre)}</strong><span>{typo(l.detail)}</span></li>
            ))}
          </ol>
        </section>
      )}

      {marche.pourquoi.length > 0 && (
        <section className="ma-pourquoi">
          <h2>Pourquoi on marche</h2>
          <div>
            {marche.pourquoi.map((texte) => {
              const [debut, suite] = couper(texte);
              return <div key={texte}>{debut && <h3>{typo(debut.replace(/\.$/, ""))}</h3>}<p>{typo(suite)}</p></div>;
            })}
          </div>
        </section>
      )}

      <div className="ma-deux">
        {marche.presentation.length > 0 && (
          <section>
            <h2>La marche</h2>
            {marche.presentation.map((t) => <p key={t}>{typo(t)}</p>)}
            {marche.organisation.length > 0 && (
              <>
                <h3>Qui l’organise</h3>
                <ul className="ma-assos">
                  {marche.organisation.map((nom) => (
                    <li key={nom}>{associations.some((a) => a.slug === slug(nom)) ? <Link to={`/associations/${slug(nom)}`}>{nom}</Link> : nom}</li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
        {marche.savoir.length > 0 && (
          <section>
            <h2>Bon à savoir</h2>
            <ul className="ma-savoir">{marche.savoir.map((t) => <li key={t}>{typo(t)}</li>)}</ul>
          </section>
        )}
      </div>

      <nav aria-label="À voir aussi">
        <Link className="ma-bouton" to="/mois-des-visibilites">Le mois des visibilités</Link>
        {autres.map((m) => <Link key={m.adresse} className="ma-bouton" to={`/marche/${m.adresse}`}>{typo(m.titre)}</Link>)}
      </nav>
    </main>
  );
}

const css = `
.ma { --encre: #211a2b; --nuit: #24113f; --doux: #f7f1ec; --rayon: 1.25rem; max-width: 80rem; margin: 0 auto; padding: clamp(1.1rem, 4vw, 2.5rem) clamp(1.1rem, 4vw, 2.5rem) 5rem; font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.6; color: var(--encre); }
.ma *, .ma *::before { box-sizing: border-box; font-family: inherit; }
.ma :is(h1, h2, h3, p, ul, ol, li, dl, dt, dd, section, header, nav, div) { width: auto; height: auto; max-height: none; margin: 0; padding: 0; border: 0; color: inherit; background: none; list-style: none; position: static; }
.ma :is(h1, h2, h3) { line-height: 1.08; font-weight: 800; letter-spacing: -.02em; text-wrap: balance; }
.ma a { color: inherit; }
.ma a:focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }
.ma section { margin-top: clamp(3rem, 7vw, 5rem); }
.ma section > h2 { margin-bottom: 1.5rem; font-size: clamp(1.8rem, 4.5vw, 2.75rem); }
.ma .ma-bouton { display: inline-block; padding: .85rem 1.4rem; font-weight: 700; color: #fff; background-color: var(--nuit); border-radius: 99rem; text-decoration: none; }
.ma .ma-bouton:hover { text-decoration: underline; text-underline-offset: .2em; }

.ma header { display: grid; color: #fff; background-color: var(--nuit); border-radius: var(--rayon); overflow: hidden; }
.ma header img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
.ma header > div { padding: clamp(1.75rem, 5vw, 3.25rem); font-size: 1.15rem; }
.ma h1 { font-size: clamp(2.2rem, 5.4vw, 3.9rem); line-height: 1; }
.ma header .ma-date { margin: 1.5rem 0 .75rem; font-size: clamp(1.3rem, 2.6vw, 1.7rem); font-weight: 700; line-height: 1.25; color: #ffd98a; }
.ma .ma-note { margin-top: 1.25rem; padding: 1rem 1.25rem; font-weight: 500; background-color: #fff1c9; border-radius: .9rem; }

.ma .ma-essentiel { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 1.5rem 2.5rem; }
.ma .ma-essentiel > div { padding-top: 1rem; border-top: 4px solid var(--nuit); }
.ma .ma-essentiel dd { font-size: 1.4rem; font-weight: 800; line-height: 1.25; text-wrap: balance; }

.ma .ma-parcours { display: grid; gap: 1.75rem; }
.ma .ma-carte { position: relative; height: clamp(24rem, 62vw, 38rem); background-color: #e8e4df; border-radius: var(--rayon); overflow: hidden; }
.ma .ma-carte svg { display: block; width: 100%; height: 100%; overflow: visible; }
.ma .ma-credit { position: absolute; right: 0; bottom: 0; padding: .2rem .6rem; font-size: .8rem; color: #211a2b; background-color: rgba(255,255,255,.88); }
.ma .ma-parcours ol { counter-reset: etape; margin: 1.25rem 0; }
.ma .ma-parcours li { counter-increment: etape; display: flex; align-items: center; gap: .75rem; padding: .4rem 0; font-size: 1.2rem; font-weight: 700; }
.ma .ma-parcours li::before { content: counter(etape); flex: none; display: grid; place-items: center; width: 2rem; height: 2rem; font-size: 1rem; color: #fff; background-color: var(--nuit); border-radius: 50%; }
.ma .ma-parcours .ma-bouton { margin-top: 1.25rem; }

.ma .ma-programme li { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 1rem; padding: .9rem 0; font-size: 1.15rem; border-top: 1px solid #d9cfd3; }
.ma .ma-programme strong { font-weight: 800; }

.ma .ma-pourquoi { padding: clamp(1.5rem, 5vw, 3.5rem); color: #fff; background-color: var(--nuit); border-radius: var(--rayon); }
.ma .ma-pourquoi > div { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 2rem 3rem; }
.ma h3 { margin-bottom: .6rem; font-size: 1.45rem; }

.ma .ma-deux p + p { margin-top: 1rem; }
.ma .ma-deux h3 { margin-top: 1.75rem; font-size: 1.25rem; }
.ma .ma-assos { display: flex; flex-wrap: wrap; gap: .35rem 1.25rem; font-weight: 700; }
.ma .ma-savoir li { padding: .9rem 0; border-top: 1px solid #d9cfd3; }
.ma .ma-savoir li:first-child { padding-top: 0; border-top: 0; }
.ma > nav { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: clamp(3rem, 7vw, 5rem); }

@media (min-width: 60rem) {
  .ma header:not(.ma-sans-photo) { grid-template-columns: 1.15fr 1fr; }
  .ma header img { height: 100%; min-height: 28rem; aspect-ratio: auto; }
  .ma header > div { align-self: center; }
  .ma .ma-parcours { grid-template-columns: 1.7fr 1fr; gap: 3rem; align-items: center; }
  .ma .ma-deux { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4rem; }
}
`;
