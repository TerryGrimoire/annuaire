import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { typo } from "./Associations";
import { dansPeriode, datesSuivantes, format, lieuAffiche, moisDesVisibilites, quand, rythme, trier, useAgenda } from "./Evenements";

/* ================================================================== *
 *  Le mini agenda, en bas de page, reprend tout seul les événements du
 *  Google Sheets (onglet « Événements ») du 10 mai au 10 juillet.
 *  Ces dates se changent dans Evenements.jsx, à « moisDesVisibilites ».
 * ================================================================== */
function MiniAgenda() {
  const { etat, evenements } = useAgenda();
  const mois = moisDesVisibilites();
  const { annee } = mois;
  const { uniques, reguliers, passes, permanences } = trier(evenements.filter((e) => dansPeriode(e, mois)));
  const duMois = [...uniques, ...reguliers.filter((e) => !e.hebdo)].sort((a, b) => a.debut - b.debut);
  const semaine = reguliers.filter((e) => e.hebdo);

  return (
    <section className="mo-agenda" id="programme">
      <h2>Le programme {annee}</h2>
      <p>Tous les événements du 10 mai au 10 juillet.</p>
      {etat === "exemple" && <p className="mo-note">Ces événements sont des exemples. Collez le lien de l’onglet « Événements » en haut de Evenements.jsx pour afficher les vôtres.</p>}
      {etat === "chargement" && <p>Chargement du programme…</p>}
      {etat === "erreur" && <p>Le programme ne répond pas pour le moment. Réessayez dans quelques minutes.</p>}
      {(etat === "vide" || etat === "pret") && !duMois.length && !passes.length && <p className="mo-attente">Le programme {annee} arrive. Les associations y ajouteront leurs événements au fil des semaines.</p>}

      {duMois.length > 0 && (
        <ol>
          {duMois.map((e) => (
            <li key={e.id}>
              <Link to={`/evenements?recherche=${encodeURIComponent(e.titre)}`}>
                <span className="mo-date" aria-hidden="true">
                  <strong>{format(e.debut, { day: "numeric" })}</strong>
                  {format(e.debut, { month: "long" })}
                </span>
                <span>
                  <strong className="mo-titre">{typo(e.titre)}</strong>
                  <span>{quand(e)}</span>
                  <span>{lieuAffiche(e)}</span>
                  {e.association && <span>Organisé par {e.association}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      {duMois.length > 0 && semaine.length > 0 && (
        <>
          <h3>Et chaque semaine</h3>
          <ul>
            {semaine.map((e) => (
              <li key={e.id}><strong>{typo(e.titre)}</strong>. {rythme(e)}{e.lieu && `, ${lieuAffiche(e)}`}</li>
            ))}
          </ul>
        </>
      )}
      {permanences.length > 0 && (
        <>
          <h3>Les permanences</h3>
          <ul>
            {permanences.map((p) => (
              <li key={p.id}><strong>{typo(p.titre)}</strong>. {rythme(p)}{p.dates.length > 1 && `, puis ${datesSuivantes(p)}`}{p.lieu && `. ${lieuAffiche(p)}`}</li>
            ))}
          </ul>
        </>
      )}
      <Link className="mo-bouton" to="/evenements?quand=visibilites">Trier par type, zone ou association</Link>

      {passes.length > 0 && (
        <div className="mo-passes">
          <h3>Déjà passés</h3>
          <ul>
            {passes.map((e) => <li key={e.id}><strong>{typo(e.titre)}</strong>. {quand(e)}{e.lieu && `, ${lieuAffiche(e)}`}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function MoisDesVisibilites() {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Le mois des visibilités | LGBT Réunion";
  }, []);

  return (
    <main className="mo">
      <style>{css}</style>

      <header>
        <img src="/affiche/mois-des-visibilites.jpg" alt="" />
        <div>
          <h1>Le mois des visibilités</h1>
          <p className="mo-dates">De mi-mai à fin juin, partout à La Réunion</p>
          <a className="mo-bouton" href="#programme">Voir le programme</a>
        </div>
      </header>

      <section className="mo-intro">
        <h2>Le temps fort de l’année</h2>
        <div>
          <p className="mo-fort">Pendant plus d’un mois, les associations et collectifs LGBT+ de l’île se rendent visibles : dans la rue, sur scène, à table et sur la route.</p>
          <p>À La Réunion, tout commence à la mi-mai, autour du 17 mai, la Journée internationale de lutte contre l’homophobie, la transphobie et la biphobie. Tout se termine fin juin, avec le pique-nique arc-en-ciel.</p>
          <p>Ailleurs, on parle souvent de « mois des fiertés ». Ici, on dit « visibilités ». En 2021, les organisateurs de la première marche l’expliquaient ainsi : la visibilité doit venir en premier, la fierté viendra ensuite. Beaucoup de personnes vivent encore cachées. Se montrer ensemble, c’est leur dire qu’elles ne sont pas seules.</p>
        </div>
      </section>

      <section>
        <h2>Les rendez-vous à ne pas manquer</h2>
        <div className="mo-marches">
          <Link to="/marche/saint-denis">
            <img src="/affiche/marche-saint-denis.webp" alt="" loading="lazy" />
            <span><strong>La marche de Saint-Denis</strong>Elle ouvre le mois, à la mi-mai.</span>
          </Link>
          <Link to="/marche/tampon">
            <img src="/affiche/marche-tampon.webp" alt="" loading="lazy" />
            <span><strong>La marche du Tampon</strong>Le Sud et les Hauts marchent aussi.</span>
          </Link>
        </div>

        <div className="mo-actions">
          <article>
            <h3>Les balls</h3>
            <p>Nés dans les communautés noires et latinos LGBT+ de New York, les balls mêlent danse, mode et performance. On y défile, on y danse le voguing, et le public donne de la voix.</p>
          </article>
          <article>
            <h3>Les brunchs</h3>
            <p>Une table, de quoi manger et du temps pour discuter. C’est souvent le plus simple pour venir une première fois, même sans connaître personne.</p>
          </article>
          <article>
            <h3>Le tour de l’île arc-en-ciel</h3>
            <p>Une journée en car pour découvrir l’île ensemble. L’association Pilon l’organise depuis 2024, avec la Région Réunion et Car Jaune.</p>
          </article>
        </div>

        <article className="mo-final">
          <img src="/associations/pilon-2.jpg" alt="Un groupe avec des drapeaux arc-en-ciel" loading="lazy" />
          <div>
            <h3>Le pique-nique arc-en-ciel</h3>
            <p>C’est lui qui termine le mois, tous les ans. Chacun·e apporte un plat, on partage, et tout le monde est bienvenu : familles, ami·es, voisin·es.</p>
            <p>Il change de ville à chaque fois : Saint-André en 2024, Le Port en 2025, Cilaos en 2026.</p>
          </div>
        </article>
      </section>

      <section className="mo-tous">
        <h2>Toute l’île s’y met</h2>
        <p>Toutes les associations et tous les collectifs organisent des événements pendant le mois : ateliers, projections, expositions, soirées, sorties, rencontres. C’est un mois très vivant : il se passe quelque chose presque chaque semaine, du Nord au Sud.</p>
        <Link className="mo-bouton" to="/associations">Découvrir les associations</Link>
      </section>

      <MiniAgenda />
    </main>
  );
}

const css = `
.mo { --encre: #211a2b; --nuit: #24113f; --doux: #f7f1ec; --rayon: 1.25rem; max-width: 80rem; margin: 0 auto; padding: clamp(1.1rem, 4vw, 2.5rem) clamp(1.1rem, 4vw, 2.5rem) 5rem; font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.6; color: var(--encre); }
.mo *, .mo *::before { box-sizing: border-box; font-family: inherit; }
.mo :is(h1, h2, h3, p, ul, ol, li, section, header, article, div) { width: auto; height: auto; max-height: none; margin: 0; padding: 0; border: 0; color: inherit; background: none; list-style: none; position: static; }
.mo :is(h1, h2, h3) { line-height: 1.08; font-weight: 800; letter-spacing: -.02em; text-wrap: balance; }
.mo a { color: inherit; }
.mo a:focus-visible { outline: 3px solid #004dff; outline-offset: 3px; }
.mo img { display: block; width: 100%; object-fit: cover; }
.mo section { margin-top: clamp(3.5rem, 8vw, 6rem); }
.mo section > h2 { margin-bottom: 1.5rem; font-size: clamp(1.8rem, 4.5vw, 2.9rem); }
.mo .mo-bouton { display: inline-block; margin-top: 1.75rem; padding: .85rem 1.4rem; font-weight: 700; color: #fff; background-color: var(--nuit); border-radius: 99rem; text-decoration: none; }
.mo .mo-bouton:hover { text-decoration: underline; text-underline-offset: .2em; }

.mo header { display: grid; color: #fff; background-color: var(--nuit); border-radius: var(--rayon); overflow: hidden; }
.mo header img { aspect-ratio: 3 / 2; }
.mo header > div { padding: clamp(1.75rem, 5vw, 3.5rem); }
.mo header > div::before { content: ""; display: block; width: 7rem; height: .5rem; margin-bottom: 1.5rem; border-radius: 99rem; background: linear-gradient(90deg, #e40303 0 16.6%, #ff8c00 0 33.3%, #ffd500 0 50%, #008026 0 66.6%, #004dff 0 83.3%, #b04fc8 0); }
.mo h1 { font-size: clamp(2.6rem, 6.5vw, 4.75rem); line-height: .98; }
.mo .mo-dates { margin-top: 1.25rem; font-size: 1.3rem; font-weight: 500; line-height: 1.35; }
.mo header .mo-bouton { color: var(--nuit); background-color: #fff; }

.mo .mo-intro p + p { margin-top: 1rem; }
.mo .mo-intro .mo-fort { font-size: clamp(1.25rem, 2.4vw, 1.55rem); font-weight: 500; line-height: 1.35; }

.mo .mo-marches { display: grid; gap: 1.25rem; }
.mo .mo-marches a { display: flex; flex-direction: column; color: #fff; background-color: var(--nuit); border-radius: var(--rayon); overflow: hidden; text-decoration: none; }
.mo .mo-marches img { aspect-ratio: 16 / 9; }
.mo .mo-marches span { padding: 1.25rem 1.5rem 1.5rem; }
.mo .mo-marches strong { display: block; margin-bottom: .25rem; font-size: 1.6rem; font-weight: 800; line-height: 1.15; }
.mo .mo-marches a:hover strong { text-decoration: underline; text-underline-offset: .2em; }
.mo .mo-actions { display: grid; gap: 2rem 3rem; margin: 3rem 0; }
.mo h3 { margin-bottom: .6rem; font-size: 1.5rem; }
.mo .mo-final { display: grid; background-color: #ffe9b8; border-radius: var(--rayon); overflow: hidden; }
.mo .mo-final img { height: 100%; aspect-ratio: 4 / 3; }
.mo .mo-final > div { align-self: center; padding: clamp(1.5rem, 4vw, 3rem); }
.mo .mo-final h3 { font-size: clamp(1.7rem, 3.5vw, 2.4rem); }
.mo .mo-final p + p { margin-top: .75rem; }
.mo .mo-tous p { max-width: 44rem; font-size: 1.2rem; }

.mo .mo-agenda { padding: clamp(1.25rem, 4vw, 3rem); background-color: var(--doux); border-radius: var(--rayon); scroll-margin-top: 6rem; }
.mo .mo-agenda > h2 { margin-bottom: .5rem; }
.mo .mo-note { margin-top: 1rem; padding: 1rem 1.25rem; background-color: #fff1c9; border-radius: .75rem; }
.mo .mo-attente { margin-top: 1.25rem; font-size: 1.2rem; font-weight: 500; }
.mo .mo-agenda ol { margin-top: 1.5rem; }
.mo .mo-agenda ol li { border-top: 1px solid #d5c8c2; }
.mo .mo-agenda ol a { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); gap: 1rem; align-items: start; padding: 1rem 0; text-decoration: none; }
.mo .mo-agenda ol a > span:last-child > span { display: block; }
.mo .mo-date { line-height: 1.15; }
.mo .mo-date strong { display: block; font-size: 2.2rem; font-weight: 800; line-height: 1; }
.mo .mo-titre { font-size: 1.25rem; font-weight: 800; line-height: 1.25; }
.mo .mo-agenda ol a:hover .mo-titre { text-decoration: underline; text-underline-offset: .2em; }
.mo .mo-agenda > h3 { margin-top: 2rem; }
.mo .mo-agenda ul li { padding: .3rem 0; }
.mo .mo-passes { margin-top: 2.5rem; padding-top: 1.5rem; color: #69626d; border-top: 1px solid #d5c8c2; }

@media (min-width: 44rem) {
  .mo .mo-marches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mo .mo-actions { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .mo .mo-final { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mo .mo-agenda ol a { grid-template-columns: 6rem minmax(0, 1fr); }
}
@media (min-width: 60rem) {
  .mo header { grid-template-columns: 1.1fr 1fr; }
  .mo header img { height: 100%; min-height: 32rem; aspect-ratio: auto; }
  .mo header > div { align-self: center; }
  .mo .mo-intro { display: grid; grid-template-columns: 1fr 2fr; gap: 3rem; }
}
`;
