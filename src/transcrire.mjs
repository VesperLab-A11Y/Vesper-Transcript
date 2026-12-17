// Transforme le HTML d'une page en transcription « comme un lecteur d'écran ».
//
// On utilise le lecteur d'écran VIRTUEL de Guidepup : il lit l'arbre
// d'accessibilité d'un DOM et produit les phrases qu'un lecteur dirait,
// sans voix, sans fenêtre, sans toucher au focus.
// Attention : c'est une simulation. Elle ne remplace pas VoiceOver, NVDA ni JAWS.

import { createRequire } from "node:module";
import { JSDOM } from "jsdom";
import { chargerPage } from "./charger.mjs";
import { enFrancais } from "./francais.mjs";
import { analyser } from "./alertes.mjs";

const require = createRequire(import.meta.url);
const { virtual } = require("@guidepup/virtual-screen-reader");

const MAX_ETAPES = 6000;

// Le lecteur virtuel s'appuie sur des variables globales (document, window…).
// On ne peut donc lire qu'une page à la fois : on met les demandes en file.
let file = Promise.resolve();

export function transcrire(url, options = {}) {
  const tache = file.then(() => lire(url, options));
  // La file continue même si une lecture échoue.
  file = tache.catch(() => {});
  return tache;
}

function exposerGlobales(fenetre) {
  const noms = ["document", "Node", "Element", "HTMLElement", "getComputedStyle", "NodeFilter", "MutationObserver", "CSS"];
  const valeurs = { window: fenetre };
  for (const nom of noms) valeurs[nom] = nom === "document" ? fenetre.document : fenetre[nom];
  for (const [nom, valeur] of Object.entries(valeurs)) {
    Object.defineProperty(globalThis, nom, { value: valeur, configurable: true, writable: true });
  }
}

async function lire(urlTexte, { langue = "fr" } = {}) {
  const debut = Date.now();
  const page = await chargerPage(urlTexte, { locale: langue === "en" ? "en-CA" : "fr-CA" });

  // runScripts non activé : jsdom ne lance AUCUN script de la page.
  const dom = new JSDOM(page.html, { url: page.urlFinale });
  exposerGlobales(dom.window);

  const lignes = [];
  let tronque = false;
  try {
    await virtual.start({ container: dom.window.document.body });
    for (let i = 0; i < MAX_ETAPES; i++) {
      const phrase = await virtual.lastSpokenPhrase();
      lignes.push(phrase);
      // « end of document » = fin de la page. Sans cet arrêt, le lecteur recommence.
      if (phrase === "end of document") break;
      await virtual.next();
      if (i === MAX_ETAPES - 1) tronque = true;
    }
  } finally {
    await virtual.stop().catch(() => {});
  }

  const transcription = lignes.map((brut, i) => ({
    n: i + 1,
    brut,
    fr: enFrancais(brut),
  }));

  const alertes = analyser({
    lignes: transcription,
    titre: page.titre,
    langue: page.langue,
    iframes: page.iframes,
  });

  dom.window.close();

  return {
    url: urlTexte.trim(),
    urlFinale: page.urlFinale,
    titre: page.titre,
    langue: page.langue,
    date: new Date().toISOString(),
    dureeMs: Date.now() - debut,
    tronque,
    transcription,
    alertes,
  };
}
