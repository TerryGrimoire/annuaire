import React, { useEffect } from "react";
import { Link } from "react-router-dom";

// Adresse inconnue : on aide à retrouver son chemin, et on demande à Google de ne pas la garder
export default function Introuvable() {
  useEffect(() => {
    document.title = "Page introuvable | LGBT Réunion";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  return (
    <main className="intro">
      <style>{css}</style>
      <h1>Cette page n’existe pas</h1>
      <p>Le lien est peut-être ancien, ou l’adresse mal recopiée.</p>
      <ul>
        <li><Link to="/">Accueil</Link></li>
        <li><Link to="/associations">Associations</Link></li>
        <li><Link to="/evenements">Événements</Link></li>
        <li><Link to="/faq">FAQ</Link></li>
      </ul>
    </main>
  );
}

const css = `
.intro { max-width: 80rem; min-height: 50vh; margin: 0 auto; padding: clamp(3rem, 8vw, 6rem) clamp(1.1rem, 4vw, 2.5rem); font-family: "Schibsted Grotesk", sans-serif; font-size: 1.0625rem; line-height: 1.55; color: #211a2b; }
.intro h1 { max-width: 18ch; margin: 0; font-size: clamp(2.4rem, 7vw, 4.5rem); font-weight: 800; line-height: 1.1; letter-spacing: -.015em; }
.intro p { margin: 1.25rem 0 0; font-size: 1.2rem; }
.intro ul { display: flex; flex-wrap: wrap; gap: .6rem; margin: 2rem 0 0; padding: 0; list-style: none; }
.intro a { display: block; padding: .7rem 1.3rem; font-weight: 700; color: #fff; background-color: #211a2b; border-radius: 99rem; text-decoration: none; }
.intro a:hover { text-decoration: underline; }
`;
