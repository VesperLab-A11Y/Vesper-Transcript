// Charge une page dans un vrai Chrome (sans fenêtre) et renvoie son HTML « final ».
//
// Pourquoi un vrai navigateur ? Beaucoup de sites construisent leur contenu avec
// du JavaScript. Un simple téléchargement du HTML ne verrait presque rien.
// Ici, Chrome exécute la page, puis on prend une photo du DOM obtenu.
//
// Le lecteur d'écran virtuel (jsdom) ne sait pas appliquer le CSS. Avant de
// prendre la photo, on marque donc dans la page les éléments que le CSS cache
// (display:none, visibility:hidden), pour que le lecteur les ignore comme un
// vrai lecteur d'écran le ferait.

import { chromium } from "playwright-core";

// Erreur prévue : le message est en français, le `code` permet au serveur
// de la dire dans la langue de l'interface (voir messages.mjs).
export class ErreurPrevue extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

// Adresses refusées : on ne lit que le web public en http(s).
export function verifierUrl(texte) {
  let url;
  try {
    url = new URL(texte.trim());
  } catch {
    throw new ErreurPrevue("adresse-invalide", "Cette adresse n'est pas valide. Collez une URL complète, avec https://");
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ErreurPrevue("protocole", "Seules les adresses http et https sont acceptées.");
  }
  return url;
}

export async function chargerPage(urlTexte, { delaiMs = 30000, locale = "fr-CA" } = {}) {
  const url = verifierUrl(urlTexte);

  // channel "chrome" = le Google Chrome déjà installé sur le Mac.
  // headless = aucune fenêtre, donc aucun vol de focus.
  const navigateur = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const contexte = await navigateur.newContext({
      // La page est demandée dans la langue de l'interface (en-tête Accept-Language).
      locale,
      viewport: { width: 1280, height: 900 },
    });
    const page = await contexte.newPage();
    await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: delaiMs });
    // On laisse le temps aux scripts de finir, sans bloquer si le site
    // envoie des requêtes en continu (mesures, pubs).
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(800);

    const resultat = await page.evaluate(() => {
      // 1. Marquer ce que le CSS cache.
      for (const el of document.body.querySelectorAll("*")) {
        const style = getComputedStyle(el);
        if (style.display === "none") {
          el.setAttribute("hidden", "");
        } else if (style.visibility === "hidden" || style.visibility === "collapse") {
          el.setAttribute("aria-hidden", "true");
        }
      }
      // 2. Compter les iframes (leur contenu n'est pas lu).
      const iframes = [...document.querySelectorAll("iframe")].map((f) => ({
        titre: f.getAttribute("title") || "",
        src: f.getAttribute("src") || "",
      }));
      // 3. Retirer ce qui ne sert pas au lecteur et alourdit jsdom.
      for (const el of document.querySelectorAll("script, style, link[rel=stylesheet], noscript, template")) {
        el.remove();
      }
      return {
        html: "<!doctype html>" + document.documentElement.outerHTML,
        titre: document.title,
        langue: document.documentElement.getAttribute("lang") || "",
        iframes,
      };
    });

    return { ...resultat, urlFinale: page.url() };
  } finally {
    await navigateur.close();
  }
}
