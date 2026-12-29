import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { PAGES, adresse } from "../seo";

function balise(selecteur, creer) {
  const trouvee = document.head.querySelector(selecteur);
  if (trouvee) return trouvee;
  const nouvelle = document.createElement(creer.nom);
  nouvelle.setAttribute(...creer.attribut);
  return document.head.appendChild(nouvelle);
}

// Quand on change de page sans recharger, l’adresse et la description pour Google suivent
export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = PAGES.find((p) => adresse(p.chemin) === adresse(pathname));
    balise('link[rel="canonical"]', { nom: "link", attribut: ["rel", "canonical"] }).href = adresse(pathname);
    if (page) balise('meta[name="description"]', { nom: "meta", attribut: ["name", "description"] }).content = page.description;
  }, [pathname]);
  return null;
}
