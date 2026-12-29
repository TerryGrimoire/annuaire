import React, { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { BESOINS, depuisCode, image, lien, parImportance, publiee, simple, typo, useAnnuaire, useFeuille } from "./Associations";
import { format, lieuAffiche, quand, trier, useAgenda } from "./Evenements";
import { Reponse, useQuestions } from "./Faq";
import slide1 from "../assets/images/slide1.jpg";
import slide2 from "../assets/images/slide2.jpeg";
import slide3 from "../assets/images/slide3.jpg";
import slide5 from "../assets/images/slide5.jpeg";
import slide4 from "../assets/images/slide4.webp";

/* ================================================================== *
 *  D’OÙ VIENNENT LES INFOS DE L’ACCUEIL
 *
 *  À l’affiche              onglet « À l’affiche » : lien à coller ici
 *  Centres et associations  onglet « Associations » (Associations.jsx)
 *  Questions fréquentes     onglet « FAQ », colonne « Accueil » (Faq.jsx)
 *  Événements à venir       onglet « Événements » (Evenements.jsx)
 * ================================================================== */
// Fichier > Partager > Publier sur le Web > choisir l’onglet > CSV
const SHEET_AFFICHE = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTAz2NfVvaU2vvTJlbo-056LpVMv825Q2-rSWbdwfxhZ8hZPDJT47XGhz5gktQJlneccdz_anN4Lq3w/pub?gid=833195604&single=true&output=csv";

const FORMULAIRE = ""; // lien du Google Form

// Affiché tant que le lien est vide, ou si Google ne répond pas. Mêmes colonnes que l’onglet.
const AFFICHE = [
  {
    Publier: "oui",
    "Mise en avant": "1",
    Titre: "Le mois des visibilités",
    Date: "De mi-mai à fin juin",
    Lieu: "Toute l’île",
    Texte: "Marches, balls, brunchs, tour de l’île et pique-nique arc-en-ciel.",
    Bouton: "Découvrir le mois et son programme",
    Lien: "/mois-des-visibilites",
    Photo: "/affiche/mois-des-visibilites.jpg",
  },
  {
    Publier: "oui",
    "Mise en avant": "2",
    Titre: "Marche des visibilités de Saint-Denis",
    Date: "Week-end du 15 au 17 mai 2027",
    Bouton: "Tout savoir sur la marche",
    Lien: "/marche/saint-denis",
    Photo: "/affiche/marche-saint-denis.webp",
  },
  {
    Publier: "oui",
    "Mise en avant": "3",
    Titre: "Marche des visibilités du Tampon",
    Date: "Date à venir",
    Bouton: "Tout savoir sur la marche",
    Lien: "/marche/tampon",
    Photo: "/affiche/marche-tampon.webp",
  },
];

const slides = [slide1, slide2, slide3, slide4, slide5];

// Toutes les lignes sont gardées : si aucune n’est à « oui », la partie disparaît de l’accueil
const lireAffiche = (lignesLues) =>
  lignesLues
    .filter((lire) => lire("Titre"))
    .map((lire) => ({
      visible: publiee(lire),
      rang: Number.parseInt(lire("Mise en avant"), 10) || 999,
      titre: lire("Titre"),
      date: lire("Date"),
      lieu: lire("Lieu"),
      texte: lire("Texte"),
      bouton: lire("Bouton") || "En savoir plus",
      lien: /^\/(?!\/)/.test(lire("Lien")) ? lire("Lien") : lien(lire("Lien")) || "/evenements",
      photo: image(lire("Photo")),
    }));
const afficheSecours = lireAffiche(depuisCode(AFFICHE));

function Logo({ a }) {
  const [absent, setAbsent] = useState(false);
  return a.logo && !absent ? <img className="logo-asso" src={a.logo} alt="" loading="lazy" onError={() => setAbsent(true)} /> : <span className="logo-asso" aria-hidden="true">{a.nom[0]}</span>;
}

// Un grand visuel cliquable. Lien du site : même onglet. Lien extérieur : nouvel onglet.
function Affiche({ a }) {
  const contenu = (
    <>
      {a.photo && <img src={a.photo} alt="" />}
      <div>
        <h3>{typo(a.titre)}</h3>
        {a.date && <p><strong>{typo(a.date)}</strong></p>}
        {a.lieu && <p>{typo(a.lieu)}</p>}
        {a.texte && <p>{typo(a.texte)}</p>}
        <p className="lien">{typo(a.bouton)}</p>
      </div>
    </>
  );
  return a.lien.startsWith("/") ? <Link to={a.lien}>{contenu}</Link> : <a href={a.lien} target="_blank" rel="noreferrer">{contenu}</a>;
}

export default function Home({ helmet }) {
  const [actif, setActif] = useState(0);
  const [besoin, setBesoin] = useState("");
  const { associations } = useAnnuaire();
  const affiche = useFeuille(SHEET_AFFICHE, lireAffiche, afficheSecours);
  const agenda = useAgenda();
  const questions = useQuestions();
  const piste = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActif((i) => (i + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [actif]);

  const glisser = (sens) => {
    piste.current.scrollBy({ left: sens * piste.current.clientWidth * 0.8, behavior: "smooth" });
  };

  const visuels = affiche.filter((a) => a.visible).sort((a, b) => a.rang - b.rang);
  const classees = [...associations].sort(parImportance);
  const centres = classees.filter((a) => simple(a.type) === "centre");
  const assos = classees.filter((a) => simple(a.type) !== "centre");
  const resultats = [...centres, ...assos].filter((a) => a.besoins.includes(besoin));
  const { uniques, reguliers } = trier(agenda.evenements);
  const prochains = [...uniques, ...reguliers].sort((a, b) => a.debut - b.debut).slice(0, 6);
  const faq = questions.filter((q) => q.accueil).sort((a, b) => a.accueil - b.accueil);

  return (
    <main className="home">
      <Helmet>
        <title>{`${helmet.title} | Toutes les informations et actualités pour la communauté LGBT de La Réunion.`}</title>
        <link rel="canonical" href={helmet.href} />
        <meta name="description" content={helmet.description} />
      </Helmet>
      <style>{css}</style>

      <div className="hero">
        {slides.map((src, i) => <img key={src} src={src} alt="" className={i === actif ? "on" : ""} />)}
        <div className="voile">
          <h1>LGBT Réunion</h1>
          <p>Toutes les informations et actualités pour la communauté LGBT de La Réunion.</p>
          <div>
            {slides.map((src, i) => <button key={src} className="point" aria-label={`Photo ${i + 1}`} aria-current={i === actif} onClick={() => setActif(i)} />)}
          </div>
        </div>
      </div>
      <div className="arc" />

      <div className="zone duo">
        <div>
          <h2>Être LGBT à La Réunion</h2>
          <p>Sur notre île, la famille et le voisinage comptent énormément. Cela peut être une force, mais aussi rendre difficile le fait de vivre ouvertement qui l’on est.</p>
          <p>Des associations, des collectifs et des artistes se mobilisent, du Nord au Sud.</p>
        </div>
        <img src={slide1} alt="Action LGBT à La Réunion" />
      </div>

      {visuels.length > 0 && (
        <div className="zone">
          <h2>À l’affiche</h2>
          <div className="affiche">{visuels.map((a) => <Affiche key={a.titre} a={a} />)}</div>
        </div>
      )}

      {agenda.etat !== "vide" && (
        <div className="zone">
          <h2>Les événements à venir</h2>
          {agenda.etat === "exemple" && <p className="note">Ces rendez-vous sont des exemples. Collez le lien de l’onglet « Événements » en haut de Evenements.jsx pour afficher les vôtres.</p>}
          {agenda.etat === "chargement" && <p>Chargement de l’agenda…</p>}
          {agenda.etat === "erreur" && <p>L’agenda ne répond pas pour le moment. Réessayez dans quelques minutes.</p>}
          {agenda.etat === "pret" && !prochains.length && <p>Rien de prévu pour l’instant. Revenez bientôt.</p>}
          <ul className="agenda">
            {prochains.map((e) => (
              <li key={e.id}>
                <Link to={`/evenements?recherche=${encodeURIComponent(e.titre)}`}>
                  <span className="date" aria-hidden="true">
                    {format(e.debut, { month: "short" }).replace(".", "")}
                    <strong>{format(e.debut, { day: "numeric" })}</strong>
                  </span>
                  <span>
                    <strong className="titre">{typo(e.titre)}</strong>
                    {quand(e)}
                    {e.lieu && <><br />{lieuAffiche(e)}</>}
                    {e.association && <><br />Organisé par {e.association}</>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/evenements" className="bouton">Tout l’agenda</Link>
        </div>
      )}

      <div className="zone">
        <h2>Les centres LGBT de La Réunion</h2>
        <div className="grille deux">
          {centres.map((c) => (
            <div key={c.slug} className="centre">
              {c.logo && <img className="logo-centre" src={c.logo} alt="" />}
              <h3>{c.nom}</h3>
              <p>{c.adresse}{c.horaires && <><br />{typo(c.horaires)}</>}</p>
              {c.tel && <p><a href={`tel:${c.tel.replace(/[^\d+]/g, "")}`}>{c.tel}</a></p>}
              {c.mail && <p><a href={`mailto:${c.mail}`}>{c.mail}</a></p>}
              <Link to={`/associations/${c.slug}`}>Découvrir le centre</Link>
            </div>
          ))}
        </div>
      </div>

      <div className="zone">
        <h2>Les associations de l’île</h2>
        <div className="piste" ref={piste}>
          {assos.map((a) => (
            <Link key={a.slug} className="carte" to={`/associations/${a.slug}`}>
              <Logo a={a} />
              <h3>{a.nom}</h3>
              {a.zones.length > 0 && <p className="rose">{a.zones.join(", ")}</p>}
              {a.accroche && <p>{typo(a.accroche)}</p>}
            </Link>
          ))}
        </div>
        <div className="fleches">
          <Link to="/associations">Toutes les associations</Link>
          <button aria-label="Précédent" onClick={() => glisser(-1)}>←</button>
          <button aria-label="Suivant" onClick={() => glisser(1)}>→</button>
        </div>
      </div>

      <div className="trouver">
        <div className="zone">
          <h2>Trouvez votre association</h2>
          <p>{typo("Qu’est-ce qui vous ferait du bien aujourd’hui ?")}</p>
          <div className="choix">
            {BESOINS.map((b) => <button key={b} aria-pressed={besoin === b} onClick={() => setBesoin(b)}>{b}</button>)}
          </div>
          {besoin && (
            <div className="resultats" aria-live="polite">
              {resultats.map((a) => (
                <Link key={a.slug} to={`/associations/${a.slug}`}>
                  <Logo a={a} />
                  <span><strong>{a.nom}</strong><br />{typo([a.zones.join(", "), a.accroche].filter(Boolean).join(". "))}</span>
                </Link>
              ))}
              {!resultats.length && <p>Aucune association trouvée. Les centres LGBT peuvent vous orienter.</p>}
            </div>
          )}
          {FORMULAIRE && <a href={FORMULAIRE} className="bouton" target="_blank" rel="noreferrer">Proposer une association</a>}
        </div>
      </div>

      <div className="zone">
        <h2>Questions fréquentes</h2>
        {faq.map((q) => (
          <details key={q.question}>
            <summary>{typo(q.question)}</summary>
            <div className="reponse"><Reponse texte={q.reponse} /></div>
          </details>
        ))}
        <Link to="/faq" className="bouton">Voir les {questions.length} questions</Link>
      </div>

    </main>
  );
}

const css = `
.home { --arc: linear-gradient(90deg,#e40303,#ff8c00,#ffd500,#008026,#004dff,#750787); font-family: "Schibsted Grotesk", sans-serif; background: #fff; color: #111; line-height: 1.55; }
.home h1, .home h2, .home h3, .home p { margin: 0 0 .75rem; padding: 0; width: auto; height: auto; max-height: none; overflow: visible; background: none; color: inherit; }
.home a { color: inherit; }
.home h2 { font-size: clamp(2rem,4.5vw,3.4rem); font-weight: 800; line-height: 1.05; margin-bottom: 2rem; }
.home h2::after { content: ""; display: block; width: 4rem; height: 6px; margin-top: .75rem; background: var(--arc); }
.arc { height: 8px; background: var(--arc); }
.home button { font: inherit; cursor: pointer; }
.hero { position: relative; height: 85vh; min-height: 32rem; overflow: hidden; background: #111; color: #fff; }
.hero > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 1.2s; }
.hero > img.on { opacity: 1; }
.voile { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-end; padding: 3rem 5vw; background: linear-gradient(transparent 35%,rgba(0,0,0,.8)); }
.home .hero h1 { font-size: clamp(3rem,13vw,11rem); line-height: .9; letter-spacing: -.05em; }
.home .point { width: 3rem; height: 24px; margin-right: .5rem; border: 0; padding: 0; background: linear-gradient(#ffffff66,#ffffff66) center/100% 4px no-repeat; }
.home .point[aria-current="true"] { background: var(--arc) center/100% 5px no-repeat; }
.zone { max-width: 80rem; margin: auto; padding: 5rem 5vw; }
.duo { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: center; }
.duo img { width: 100%; max-height: 32rem; object-fit: cover; }
.grille { display: grid; grid-template-columns: repeat(3,1fr); gap: 1.5rem; }
.grille.deux { grid-template-columns: repeat(2,1fr); }
.home .affiche { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 1.5rem; }
.home .affiche > a { display: flex; flex-direction: column; background: #24113f; color: #fff; text-decoration: none; }
.home .affiche img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.home .affiche div { padding: 1.75rem 2rem 1.25rem; }
.home .affiche h3 { font-size: clamp(1.6rem,2.6vw,2.2rem); font-weight: 800; line-height: 1.05; text-wrap: balance; }
/* Le premier visuel, et le dernier s’il est seul sur sa ligne, prennent toute la largeur */
.home .affiche > a:is(:first-child, :last-child:nth-child(even)) { grid-column: 1 / -1; display: grid; grid-template-columns: 3fr 2fr; align-items: center; }
.home .affiche > a:is(:first-child, :last-child:nth-child(even)) h3 { font-size: clamp(2.2rem,5vw,4rem); line-height: 1; }
.home .affiche .lien { text-decoration: underline; text-underline-offset: .25em; }
.home .affiche a:hover .lien { text-decoration-thickness: 3px; }
.home .note { margin-bottom: 1.5rem; padding: 1rem 1.25rem; background: #fff1c9; }
.home .agenda { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 0 3rem; margin: 0; padding: 0; list-style: none; }
.home .agenda li { margin: 0; border-top: 1px solid #ccc; }
.home .agenda a { display: grid; grid-template-columns: 4.5rem minmax(0,1fr); gap: 1.25rem; padding: 1.25rem 0; text-decoration: none; }
.home .agenda a:hover .titre { text-decoration: underline; text-underline-offset: .2em; }
.home .agenda .date { align-self: start; padding: .5rem 0 .6rem; background: #24113f; color: #fff; text-align: center; line-height: 1.2; }
.home .agenda .date strong { display: block; font-size: 2rem; font-weight: 800; line-height: 1; }
.home .agenda .titre { display: block; font-size: 1.3rem; font-weight: 800; line-height: 1.25; }
.home .rose { color: #d6245f; font-weight: 800; }
.centre { background: #111; color: #fff; padding: 2.5rem; }
.logo-centre { width: 8rem; height: 8rem; object-fit: contain; background: #fff; padding: .75rem; margin-bottom: 1.5rem; }
.piste { display: flex; gap: 1.5rem; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.home .carte { flex: 0 0 min(80%,18rem); scroll-snap-align: start; border: 1px solid #ddd; border-top: 6px solid; border-image: var(--arc) 1; padding: 2rem 1.5rem; text-decoration: none; }
.logo-asso { flex: none; width: 5rem; height: 5rem; border-radius: 50%; object-fit: contain; display: grid; place-items: center; background: #f3f0f8; color: #5b2bd9; font-size: 2rem; margin-bottom: 1rem; }
.fleches { display: flex; align-items: center; justify-content: flex-end; gap: .5rem; margin-top: 1.5rem; }
.fleches a { margin-right: auto; }
.fleches button { width: 3rem; height: 3rem; border: 2px solid #111; background: #fff; color: #111; }
.trouver { background: #24113f; color: #fff; }
.trouver h2 { color: #fff; }
.choix { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1.5rem 0; }
.choix button { background: transparent; color: #fff; border: 2px solid #fff; border-radius: 99px; padding: .8rem 1.4rem; }
.choix button[aria-pressed="true"] { background: #fff; color: #24113f; }
.resultats { display: grid; grid-template-columns: repeat(auto-fit,minmax(16rem,1fr)); gap: 1rem; }
.home .resultats a { display: flex; gap: 1rem; background: #fff; color: #111; padding: 1.5rem; text-decoration: none; }
.home .bouton { display: inline-block; margin-top: 1.5rem; background: #111; color: #fff; border: 2px solid #fff; padding: .9rem 1.4rem; text-decoration: none; }
.home details { border-bottom: 1px solid #ccc; padding: 1rem 0; }
.home summary { font-size: 1.2rem; font-weight: 500; cursor: pointer; }
.home .reponse { max-width: 42rem; padding-top: 1rem; }
.home .reponse :is(ul, ol) { margin: 0 0 .75rem; padding: 0 0 0 1.25rem; }
.home .reponse ul li { list-style: disc; }
.home .reponse ol li { list-style: decimal; }
.home :is(a, button, summary):focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }
@media (max-width: 1000px) { .grille { grid-template-columns: 1fr 1fr; } }
@media (max-width: 700px) {
  .zone { padding: 3.5rem 1.25rem; }
  .hero { height: 75vh; }
  .grille, .grille.deux, .duo, .home .affiche, .home .agenda { grid-template-columns: minmax(0,1fr); }
  .home .affiche > a:is(:first-child, :last-child:nth-child(even)) { grid-template-columns: minmax(0,1fr); }
  .home .affiche div { padding: 1.5rem 1.25rem .75rem; }
}
`;
