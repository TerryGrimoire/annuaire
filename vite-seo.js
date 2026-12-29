import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { IMAGE, NOM, PAGES, SITE, adresse } from "./src/seo";

/* ================================================================== *
 *  RÉFÉRENCEMENT ET PARTAGE
 *
 *  Après « npm run build », ajoute dans dist :
 *   - un vrai fichier par page (dist/faq/index.html…) : recharger la page
 *     marche, et chaque lien partagé a son titre, son texte et son image ;
 *   - 404.html : toutes les autres adresses, par exemple une association
 *     ajoutée au Google Sheets depuis la dernière mise en ligne ;
 *   - sitemap.xml et robots.txt, pour Google.
 *
 *  Une association ajoutée au Sheets marche tout de suite. Sa miniature et
 *  sa place dans sitemap.xml arrivent au « npm run build » suivant.
 * ================================================================== */
const echapper = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slug = (t = "") => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f·]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // comme dans Associations.jsx
const court = (t) => (t.length > 160 ? `${t.slice(0, 157).replace(/\s+\S*$/, "")}…` : t);

// Lit un onglet du Google Sheets. Son lien est pris dans la page qui l’utilise.
async function lireOnglet(racine, fichier, nom) {
  const code = fs.readFileSync(path.join(racine, "src/pages", fichier), "utf8");
  const [, url] = code.match(new RegExp(`${nom}\\s*=\\s*"([^"]+)"`)) || [];
  try {
    const reponse = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!reponse.ok) throw new Error(`réponse ${reponse.status}`);
    const lignes = Papa.parse(await reponse.text(), { header: true, skipEmptyLines: true }).data;
    return lignes.filter((l) => slug(l.Publier) === "oui");
  } catch (erreur) {
    console.warn(`\n  Référencement : ${nom} illisible (${erreur.message}). Ces pages marcheront, mais sans miniature. Relancez « npm run build ».`);
    return [];
  }
}

// L’image de partage : la version .jpg de public/partage si elle existe, sinon la photo du Sheets
function choisirImage(dist, nom, ...photos) {
  if (fs.existsSync(path.join(dist, "partage", `${nom}.jpg`))) return `/partage/${nom}.jpg`;
  return photos.find((p) => /^https:\/\//.test(p || "") || (/^\/(?!\/)/.test(p || "") && fs.existsSync(path.join(dist, p)))) || IMAGE;
}

function entete({ chemin, titre, description, image = IMAGE, donnees }) {
  const photo = image.startsWith("/") ? SITE + image : image;
  return [
    `<title>${echapper(titre)}</title>`,
    `<meta name="description" content="${echapper(description)}" />`,
    chemin && `<link rel="canonical" href="${adresse(chemin)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${NOM}" />`,
    `<meta property="og:locale" content="fr_FR" />`,
    `<meta property="og:title" content="${echapper(titre)}" />`,
    `<meta property="og:description" content="${echapper(description)}" />`,
    chemin && `<meta property="og:url" content="${adresse(chemin)}" />`,
    `<meta property="og:image" content="${echapper(encodeURI(photo))}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#24113f" />`,
    donnees && `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...donnees }).replace(/</g, "\\u003c")}</script>`,
  ].filter(Boolean).join("\n    ");
}

export async function genererSeo(racine, dist) {
  const modele = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  if (!/<title>[\s\S]*?<\/title>/.test(modele)) throw new Error("Référencement : balise <title> absente de index.html");
  const [associations, marches] = await Promise.all([lireOnglet(racine, "Associations.jsx", "SHEET_ASSOCIATIONS"), lireOnglet(racine, "Marche.jsx", "SHEET_MARCHES")]);

  const pages = [
    ...PAGES.map((p) => (p.chemin === "/" ? { ...p, donnees: { "@type": "WebSite", name: NOM, url: adresse("/"), inLanguage: "fr" } } : p)),
    ...marches.filter((m) => slug(m.Adresse) && m.Titre).map((m) => ({
      chemin: `/marche/${slug(m.Adresse)}`,
      titre: `${m.Titre} | ${NOM}`,
      description: court([m.Accroche, "Date, parcours, horaires et infos pratiques."].filter(Boolean).join(" ")),
      image: choisirImage(dist, `marche-${slug(m.Adresse)}`, m.Photo),
    })),
    ...associations.filter((a) => slug(a.Nom)).map((a) => {
      const image = choisirImage(dist, slug(a.Nom), a.Photo, a.Logo);
      return {
        chemin: `/associations/${slug(a.Nom)}`,
        titre: `${a.Nom} | ${NOM}`,
        description: court([a.Accroche && a.Accroche.replace(/([^.!?…])\s*$/, "$1."), `${a.Nom} à La Réunion : présentation, actions et contacts.`].filter(Boolean).join(" ")),
        image,
        donnees: { "@type": "Organization", name: a.Nom, url: adresse(`/associations/${slug(a.Nom)}`), description: a.Accroche || undefined, areaServed: "La Réunion" },
      };
    }),
  ];

  const ecrire = (fichier, contenu) => {
    fs.mkdirSync(path.dirname(path.join(dist, fichier)), { recursive: true });
    fs.writeFileSync(path.join(dist, fichier), contenu);
  };
  const habiller = (page) => modele.replace(/<title>[\s\S]*?<\/title>/, () => entete(page));

  pages.forEach((p) => ecrire(`${p.chemin.slice(1)}/index.html`.replace(/^\//, ""), habiller(p)));
  ecrire("404.html", habiller({ ...PAGES[0], titre: NOM, chemin: "" }));
  ecrire("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${adresse(p.chemin)}</loc></url>`).join("\n")}\n</urlset>\n`);
  ecrire("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`\n  Référencement : ${pages.length} pages pour ${SITE}`);
  return pages;
}

export default function seo() {
  let config;
  return {
    name: "referencement",
    apply: "build",
    configResolved(c) {
      config = c;
    },
    async closeBundle(erreur) {
      const dist = path.resolve(config.root, config.build.outDir);
      if (!erreur && fs.existsSync(path.join(dist, "index.html"))) await genererSeo(config.root, dist);
    },
  };
}
