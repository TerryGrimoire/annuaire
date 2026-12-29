import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from '../../assets/images/logo.png';

const pages = [
  ["/", "Accueil"],
  ["/associations", "Associations"],
  ["/evenements", "Événements"],
  ["/faq", "FAQ"],
];

export default function Header() {
  const [ouvert, setOuvert] = useState(false);

  return (
    <div className="entete">
      <style>{css}</style>
      <Link to="/" className="entete-logo"><img src={logo} alt="drapeau lgbt réunion" className="logo" />LGBT Réunion</Link>
      <button className="entete-bouton" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
        {ouvert ? "Fermer" : "Menu"}
      </button>
      <nav className={ouvert ? "entete-nav ouvert" : "entete-nav"}>
        {pages.map(([lien, nom]) => (
          <NavLink key={lien} to={lien} end={lien === "/"} onClick={() => setOuvert(false)}>
            {nom}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

const css = `
.entete { position: sticky; top: 0; z-index: 20; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem 2vw; background: #fff; border-bottom: 1px solid #eee; font-family: "Bricolage Grotesque", sans-serif; }
.entete a { color: #1b1430; text-decoration: none; }
.entete .entete-logo { font-size: 1.4rem; font-weight: 800; display: flex; justify-content: left; align-items: center; }
.entete .logo {height: 3rem;width: auto;object-fit: contain; margin-right: 5px;}
.entete-nav { display: flex; gap: 2rem; }
.entete-nav a { padding: .25rem 0; border-bottom: 3px solid transparent; }
.entete-nav a:hover, .entete-nav a.active { border-color: #d92b72; }
.entete-bouton { display: none; }
.entete { border-bottom: 5px solid; border-image: linear-gradient(90deg, #e40303, #ff8c00, #ffd500, #008026, #004dff, #750787) 1; }
@media (max-width: 760px) {
  .entete-bouton { display: block; background: none; border: 2px solid #1b1430; border-radius: 99px; padding: .4rem 1rem; }
  .entete-nav { display: none; width: 100%; flex-direction: column; gap: .5rem; }
  .entete-nav.ouvert { display: flex; }
}
`;