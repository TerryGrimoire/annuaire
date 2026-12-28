import React, { useEffect } from "react";
import { Helmet } from "react-helmet";
import Image from "../components/Home/LandingPage/Image";

const histoire = [
  { annee: "2015", texte: "Création d’OriZon (écoute, accompagnement, prévention), association aujourd’hui fermée." },
  { annee: "2020", texte: "Naissance de Requeer, plateforme militante et artistique." },
  { annee: "2021", texte: "Le 16 mai, première marche des visibilités à Saint-Denis. En novembre, un centre LGBTQIA+ ouvre dans la ville." },
  { annee: "2022", texte: "La marche s’installe aussi à Saint-Pierre." },
  { annee: "2023", texte: "Le Centre LGBT Nord est touché par un incendie criminel." },
  { annee: "2026", texte: "L’association Pilon reprend le Centre LGBT Nord avec une gouvernance partagée." },
];

const territoires = [
  {
    nom: "Nord",
    centre: "Centre LGBT Nord, à Saint-Denis, porté par Pilon",
    structures: ["Pilon", "Requeer", "Kwir Mouvman", "Timizé"],
  },
  {
    nom: "Sud",
    centre: "Centre LGBT Sud (Kaz Masikrok), à Saint-Pierre",
    structures: ["Planning Familial", "Pilon", "FAAR", "Requeer", "Kwirzone"],
  },
];

const artistes = [
  { nom: "Brandon Gercara", texte: "Artiste chercheur·e queer, à l’origine de Requeer." },
];

const styles = `
.accueil { color: #171a21; background: #fff; }
.bloc { max-width: 60rem; margin: 0 auto; padding: 4rem 1.25rem; line-height: 1.6; }
.bloc + .bloc { border-top: 1px solid #e3e5ea; }
.bloc h2 { font-size: clamp(1.6rem, 4vw, 2.4rem); margin: 0 0 2rem; }
.frise, .colonnes ul { list-style: none; margin: 0; padding: 0; }
.frise li { display: grid; grid-template-columns: 6rem 1fr; gap: 1rem; padding: 0.9rem 0; }
.frise time { font-size: 1.5rem; font-weight: 700; color: #6b2fb3; }
.frise p { margin: 0; }
.colonnes { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 3rem; }
.colonnes h3 { font-size: 1.5rem; margin: 0; }
.colonnes li { padding: 0.6rem 0; border-bottom: 1px solid #e3e5ea; }
`;

export default function Home({ helmet }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="accueil">
      <Helmet>
        <title>{`${helmet.title} | Accueil`}</title>
        <link rel="canonical" href={helmet.href} />
        <meta name="description" content={helmet.description} />
      </Helmet>
      <style>{styles}</style>

      <Image title={helmet.title} />

      <section className="bloc">
        <h2>Lutter ici, à La Réunion</h2>
        <ol className="frise">
          {histoire.map((e) => (
            <li key={e.annee}>
              <time>{e.annee}</time>
              <p>{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bloc">
        <h2>Près de chez toi</h2>
        <div className="colonnes">
          {territoires.map((t) => (
            <div key={t.nom}>
              <h3>{t.nom}</h3>
              <p>{t.centre}</p>
              <ul>
                {t.structures.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bloc">
        <h2>Artistes et collectifs</h2>
        {artistes.map((a) => (
          <p key={a.nom}>
            <strong>{a.nom}.</strong> {a.texte}
          </p>
        ))}
      </section>
    </main>
  );
}