import React, { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import Papa from "papaparse";
import slide1 from "../assets/images/slide1.jpeg";
import slide2 from "../assets/images/slide2.jpeg";
import slide3 from "../assets/images/slide3.jpeg";
import pilon from '../assets/images/pilon.png';
import faar from '../assets/images/faar.png';
import requeer from '../assets/images/requeer.jpeg';
import planning from '../assets/images/planning.jpeg';
import mouvman from '../assets/images/mouvman.jpeg';
import timize from '../assets/images/timize.png';
import zone from '../assets/images/zone.png';
import UCUP from '../assets/images/ucup.jpeg';
import apero from '../assets/images/apero.jpeg';
import nord from '../assets/images/nord.png';
import masikrok from '../assets/images/masikrok.jpeg';

// À REMPLIR : liens CSV publiés du Google Sheets
const CSV_EVENEMENTS = ""; // titre, date, lieu, description, image, en_avant
const CSV_ASSOS = ""; // nom, zone, description, envies, logo, lien
const FORMULAIRE = ""; // lien du Google Form
const RESEAUX = [["Instagram", ""], ["Facebook", ""]];

const slides = [slide1, slide2, slide3];
const exemples = [1, 2, 3].map((n) => ({ titre: `Événement exemple ${n}`, date: "Date à venir", lieu: "La Réunion", image: slides[n - 1] }));

const envies = ["Être écouté·e", "Parler famille", "Santé", "Culture", "Rencontrer du monde", "Prévention"];

// Affichées sans Google Sheets. Descriptions et envies à faire confirmer
const assosSecours = [
  { nom: "Pilon", zone: "Nord et Sud", description: "Lutte contre le rejet familial et sociétal.", envies: "Être écouté·e, Parler famille, Rencontrer du monde", logo : pilon },
  { nom: "Planning Familial", zone: "Sud", description: "Vie affective et santé sexuelle.", envies: "Santé, Être écouté·e", logo : planning  },
  { nom: "Requeer", zone: "Nord et Sud", description: "Art, militantisme et visibilité.", envies: "Culture, Rencontrer du monde", logo : requeer  },
  { nom: "Timizé", zone: "Nord", description: "Présentation à compléter.", envies: "", logo : timize  },
  { nom: "Kwir Mouvman", zone: "Nord et Sud", description: "Présentation à compléter.", envies: "", logo : mouvman  },
  { nom: "Le FAAR", zone: "Sud", description: "Prévention des violences et des discriminations.", envies: "Prévention",logo : faar  },
  { nom: "Kwirzone", zone: "Sud", description: "Présentation à compléter.", envies: "", logo : zone  },
  { nom: "Un corps une personnalité", zone: "Ouest", description: "Présentation à compléter.", envies: "", logo : UCUP  },
  { nom: "L'apéro Queer", zone: "Sud", description: "Présentation à compléter.", envies: "", logo : apero  },
];

const centres = [
  { nom: "Centre LGBTQIA+ Nord", page: "/centre-nord", logo: nord, adresse: "11 allée des Jaspes, Saint-Denis", horaires: "Lundi au vendredi, 9h à 16h", tel: "06 93 87 30 50", mail: "contact@pilon.re" },
  { nom: "La Kaz Masikrok", page: "/centre-sud", logo: masikrok, adresse: "Terre-Sainte, Saint-Pierre", horaires: "Lundi au vendredi, 9h à 16h", tel: "06 93 52 84 90", mail: "lakazmasikrok@gmail.com" },
];

// Exemples à remplacer, avec l'accord des personnes
const temoignages = [
  ["Texte d’exemple : témoignage d’une personne accompagnée.", "Anonyme"],
  ["Texte d’exemple : témoignage d’un parent.", "Un parent"],
  ["Texte d’exemple : témoignage d’un partenaire.", "Une institution"],
];
const articles = ["Titre d’article exemple 1", "Titre d’article exemple 2", "Titre d’article exemple 3"];

const faq = [
  ["Puis-je venir si je me pose seulement des questions ?", "Oui, sans avoir à vous reconnaître dans une étiquette."],
  ["Mon enfant est concerné, comment réagir ?", "Écoutez, dites-lui qu’il compte pour vous et n’en parlez pas à d’autres sans son accord."],
  ["Est-ce une maladie ?", "Non. L’OMS a retiré l’homosexualité de sa classification des maladies en 1990."],
  ["Je représente une institution, qui contacter ?", "Le centre LGBT de votre territoire vous orientera."],
];

const lire = (url, suite) =>
  url && Papa.parse(url, { download: true, header: true, skipEmptyLines: true, complete: ({ data }) => suite(data) });

function Logo({ a }) {
  return a.logo ? <img className="logo-asso" src={a.logo} alt="" /> : <span className="logo-asso">{a.nom[0]}</span>;
}

export default function Home({ helmet }) {
  const [actif, setActif] = useState(0);
  const [events, setEvents] = useState(exemples);
  const [assos, setAssos] = useState(assosSecours);
  const [envie, setEnvie] = useState("");
  const piste = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    lire(CSV_EVENEMENTS, (data) => {
      const l = data.filter((e) => e.titre && e.en_avant?.trim().toLowerCase() === "oui");
      if (l.length) setEvents(l.map((e, i) => ({ ...e, image: e.image?.trim() || slides[i % 3] })));
    });
    lire(CSV_ASSOS, (data) => {
      const l = data.filter((a) => a.nom);
      if (l.length) setAssos(l);
    });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActif((i) => (i + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [actif]);

  const glisser = (sens) => {
    piste.current.scrollBy({ left: sens * piste.current.clientWidth * 0.8, behavior: "smooth" });
  };
  const resultats = assos.filter((a) => a.envies?.includes(envie));

  return (
    <main className="home">
      <Helmet>
        <title>{`${helmet.title} | Accueil`}</title>
        <link rel="canonical" href={helmet.href} />
        <meta name="description" content={helmet.description} />
        <link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;500;800&display=swap" rel="stylesheet" />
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
        <img src={slide2} alt="Action LGBT à La Réunion" />
      </div>

      <div className="zone">
        <h2>À l’affiche</h2>
        <div className="grille">
          {events.slice(0, 3).map((e) => (
            <article key={e.titre + e.date}>
              <img src={e.image} alt="" />
              <p className="rose">{e.date}</p>
              <h3>{e.titre}</h3>
              <p>{e.lieu}</p>
              <p>{e.description}</p>
            </article>
          ))}
        </div>
        <Link to="/evenements" className="bouton">Tout l’agenda</Link>
      </div>

      <div className="zone">
        <h2>Les centres LGBT de La Réunion</h2>
        <div className="grille deux">
          {centres.map((c) => (
            <div key={c.nom} className="centre">
              <img className="logo-centre" src={c.logo} alt={`Logo ${c.nom}`} />
              <h3>{c.nom}</h3>
              <p>{c.adresse}<br />{c.horaires}</p>
              {c.tel && <p><a href={`tel:${c.tel.replace(/ /g, "")}`}>{c.tel}</a></p>}
              {c.mail && <p><a href={`mailto:${c.mail}`}>{c.mail}</a></p>}
              <Link to={c.page}>Découvrir le centre</Link>
            </div>
          ))}
        </div>
      </div>

      <div className="zone">
        <h2>Les associations de l’île</h2>
        <div className="piste" ref={piste}>
          {assos.map((a) => (
            <a key={a.nom} className="carte" href={a.lien || "/associations"}>
              <Logo a={a} />
              <h3>{a.nom}</h3>
              <p className="rose">{a.zone}</p>
              <p>{a.description}</p>
            </a>
          ))}
        </div>
        <div className="fleches">
          <button aria-label="Précédent" onClick={() => glisser(-1)}>←</button>
          <button aria-label="Suivant" onClick={() => glisser(1)}>→</button>
        </div>
      </div>

      <div className="trouver">
        <div className="zone">
          <h2>Trouvez votre association</h2>
          <p>Qu’est-ce qui vous ferait du bien aujourd’hui ?</p>
          <div className="choix">
            {envies.map((e) => <button key={e} aria-pressed={envie === e} onClick={() => setEnvie(e)}>{e}</button>)}
          </div>
          {envie && (
            <div className="resultats" aria-live="polite">
              {resultats.map((a) => (
                <a key={a.nom} href={a.lien || "/associations"}>
                  <Logo a={a} />
                  <span><strong>{a.nom}</strong><br />{a.zone}. {a.description}</span>
                </a>
              ))}
              {!resultats.length && <p>Aucune association trouvée. Les centres LGBT peuvent vous orienter.</p>}
            </div>
          )}
          {FORMULAIRE && <a href={FORMULAIRE} className="bouton" target="_blank" rel="noreferrer">Proposer une association</a>}
        </div>
      </div>

      <div className="zone">
        <h2>Ils témoignent</h2>
        <div className="grille">
          {temoignages.map(([texte, auteur]) => <blockquote key={auteur}><p>{texte}</p><small>{auteur}</small></blockquote>)}
        </div>
      </div>

      <div className="zone">
        <h2>Les derniers articles</h2>
        {articles.map((a) => <p key={a} className="ligne"><Link to="/articles">{a}</Link></p>)}
      </div>

      <div className="zone">
        <h2>Questions fréquentes</h2>
        {faq.map(([q, r]) => <details key={q}><summary>{q}</summary><p>{r}</p></details>)}
      </div>

      <footer>
        <div className="arc" />
        <div className="zone">
          <p><strong>Urgences :</strong> <a href="tel:17">17</a>, <a href="tel:112">112</a>, <a href="tel:3114">3114</a> (idées suicidaires), <a href="tel:119">119</a> (enfant en danger)</p>
          <p>{RESEAUX.filter(([, url]) => url).map(([nom, url]) => <a key={nom} href={url}>{nom} </a>)}</p>
          <p><Link to="/contact">Contact</Link> <Link to="/mentions">Mentions légales</Link> <Link to="/confidentialite">Confidentialité</Link></p>
        </div>
      </footer>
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
.grille article img { width: 100%; height: 22rem; object-fit: cover; }
.home .rose { color: #d6245f; font-weight: 800; }
.centre { background: #111; color: #fff; padding: 2.5rem; }
.logo-centre { width: 8rem; height: 8rem; object-fit: contain; background: #fff; padding: .75rem; margin-bottom: 1.5rem; }
.piste { display: flex; gap: 1.5rem; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.home .carte { flex: 0 0 min(80%,18rem); scroll-snap-align: start; border: 1px solid #ddd; border-top: 6px solid; border-image: var(--arc) 1; padding: 2rem 1.5rem; text-decoration: none; }
.logo-asso { flex: none; width: 5rem; height: 5rem; border-radius: 50%; object-fit: contain; display: grid; place-items: center; background: #f3f0f8; color: #5b2bd9; font-size: 2rem; margin-bottom: 1rem; }
.fleches { display: flex; justify-content: flex-end; gap: .5rem; margin-top: 1.5rem; }
.fleches button { width: 3rem; height: 3rem; border: 2px solid #111; background: #fff; color: #111; }
.trouver { background: #24113f; color: #fff; }
.trouver h2 { color: #fff; }
.choix { display: flex; flex-wrap: wrap; gap: .75rem; margin: 1.5rem 0; }
.choix button { background: transparent; color: #fff; border: 2px solid #fff; border-radius: 99px; padding: .8rem 1.4rem; }
.choix button[aria-pressed="true"] { background: #fff; color: #24113f; }
.resultats { display: grid; grid-template-columns: repeat(auto-fit,minmax(16rem,1fr)); gap: 1rem; }
.home .resultats a { display: flex; gap: 1rem; background: #fff; color: #111; padding: 1.5rem; text-decoration: none; }
.home blockquote { margin: 0; padding-top: 1rem; border-top: 3px solid #111; font-size: 1.2rem; }
.home .ligne { border-bottom: 1px solid #ccc; padding: 1rem 0; font-size: 1.3rem; }
.home .bouton { display: inline-block; margin-top: 1.5rem; background: #111; color: #fff; border: 2px solid #fff; padding: .9rem 1.4rem; text-decoration: none; }
.home details { border-bottom: 1px solid #ccc; padding: 1rem 0; }
.home summary { font-size: 1.2rem; font-weight: 500; cursor: pointer; }
.home footer a { margin-right: 1rem; }
@media (max-width: 1000px) { .grille { grid-template-columns: 1fr 1fr; } }
@media (max-width: 700px) {
  .zone { padding: 3.5rem 1.25rem; }
  .hero { height: 75vh; }
  .grille, .grille.deux, .duo { grid-template-columns: 1fr; }
  .grille article img { height: 15rem; }
}
`;