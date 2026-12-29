import React from "react";
import { Link } from "react-router-dom";
import { Joindre, simple, useAnnuaire } from "../../pages/Associations";

// Un réseau sans lien ne s’affiche pas
const RESEAUX = [
  ["Instagram", ""],
  ["Facebook", ""],
];

const PAGES = [
  ["/", "Accueil"],
  ["/associations", "Associations"],
  ["/evenements", "Événements"],
  ["/faq", "FAQ"],
];

const URGENCES = [
  ["3114", "Idées suicidaires"],
  ["119", "Enfant en danger"],
  ["17", "Police"],
  ["112", "Toutes les urgences"],
];

export default function Footer() {
  const { associations } = useAnnuaire();
  const centres = associations.filter((a) => simple(a.type) === "centre"); // même Google Sheets que l’annuaire
  const reseaux = RESEAUX.filter(([, url]) => url);

  return (
    <footer className="pied">
      <style>{css}</style>

      <div className="pied-contenu">
        <section className="pied-urgences" aria-label="Numéros d’urgence">
          <h2>Besoin d’aide maintenant&nbsp;?</h2>
          <ul>
            {URGENCES.map(([numero, nom]) => (
              <li key={numero}>
                <a href={`tel:${numero}`}><strong>{numero}</strong>{nom}</a>
              </li>
            ))}
          </ul>
        </section>

        <div className="pied-colonnes">
          <div>
            <p className="pied-nom">LGBT Réunion</p>
            <p>Toutes les informations et actualités pour la communauté LGBT de La Réunion.</p>
            {reseaux.length > 0 && (
              <p className="pied-reseaux">
                {reseaux.map(([nom, url]) => <a key={nom} href={url} target="_blank" rel="noreferrer">{nom}</a>)}
              </p>
            )}
          </div>

          <nav aria-label="Pied de page">
            <h2>Le site</h2>
            <ul>
              {PAGES.map(([lien, nom]) => <li key={lien}><Link to={lien}>{nom}</Link></li>)}
            </ul>
          </nav>

          {centres.length > 0 && (
            <section>
              <h2>Nous joindre</h2>
              <ul className="pied-centres">
                {centres.map((c) => (
                  <li key={c.slug}>
                    <Link to={`/associations/${c.slug}`}>{c.nom}</Link>
                    {c.ville && <span>{c.ville}</span>}
                    <Joindre asso={c} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="pied-bas">
          <Link to="/mentions">Mentions légales</Link>
          <p>Fait par le Grimoire Numérique</p>
        </div>
      </div>
    </footer>
  );
}

const css = `
.pied { background: #24113f; color: #fff; font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.5; }
.pied::before { content: ""; display: block; height: 8px; background: linear-gradient(90deg, #e40303, #ff8c00, #ffd500, #008026, #004dff, #750787); }
.pied * { box-sizing: border-box; }
.pied :is(h2, p, ul, li, section, nav) { width: auto; height: auto; max-height: none; margin: 0; padding: 0; border: 0; color: inherit; background: none; list-style: none; position: static; }
.pied h2 { margin-bottom: .75rem; font-size: 1.0625rem; font-weight: 700; line-height: 1.3; }
.pied a { color: inherit; text-decoration: none; overflow-wrap: anywhere; }
.pied a:hover { text-decoration: underline; text-underline-offset: .25em; }
.pied a:focus-visible { outline: 3px solid #ffd500; outline-offset: 3px; }
.pied-contenu { max-width: 80rem; margin: 0 auto; padding: 3.5rem 5vw 1.5rem; }

.pied .pied-urgences h2 { margin-bottom: 1.25rem; font-size: clamp(1.5rem, 3vw, 2rem); font-weight: 800; }
.pied .pied-urgences ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; }
.pied .pied-urgences a { display: block; height: 100%; padding: 1rem 1.25rem 1.1rem; background: #fff; color: #24113f; border-radius: 1rem; }
.pied .pied-urgences strong { display: block; font-size: clamp(2rem, 4vw, 2.75rem); font-weight: 800; line-height: 1.15; }

.pied .pied-colonnes { display: grid; grid-template-columns: 2fr 1fr 2fr; gap: 3rem; padding: 3.5rem 0 3rem; }
.pied .pied-colonnes > div { max-width: 24rem; }
.pied .pied-nom { margin-bottom: .5rem; font-size: 1.75rem; font-weight: 800; line-height: 1.1; letter-spacing: -.02em; }
.pied .pied-reseaux { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; margin-top: 1rem; font-weight: 700; }
.pied .pied-colonnes li > a { display: inline-block; padding: .3rem 0; }
.pied .pied-centres { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: 1.5rem; }
.pied .pied-centres li { display: flex; flex-direction: column; align-items: flex-start; }
.pied .pied-centres li > a:first-child { font-weight: 700; }

.pied .pied-bas { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem 2rem; padding-top: 1.25rem; border-top: 1px solid #6b5a85; }

@media (max-width: 760px) {
  .pied-contenu { padding: 2.5rem 1.25rem 1.5rem; }
  .pied .pied-urgences ul { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
  .pied .pied-urgences a { padding: .75rem 1rem .9rem; }
  .pied .pied-colonnes { grid-template-columns: minmax(0, 1fr); gap: 2.25rem; padding: 2.5rem 0 2rem; }
  .pied nav ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pied .pied-colonnes li > a { padding: .5rem 0; }
}
`;
