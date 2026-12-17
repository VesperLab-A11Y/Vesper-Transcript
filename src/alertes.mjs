// Points à vérifier repérés dans la transcription.
//
// Ce ne sont PAS des verdicts de conformité : le lecteur est virtuel et la page
// a été lue dans un seul état. Chaque alerte dit ce que le lecteur a (ou n'a pas)
// annoncé, avec le numéro de ligne de la transcription et le critère WCAG concerné.

import { analyserPhrase } from "./phrases.mjs";

const LIENS_VAGUES = new Set([
  "cliquez ici", "cliquer ici", "ici", "en savoir plus", "lire la suite", "lire plus", "voir plus",
  "plus", "suite", "détails", "details", "click here", "here", "read more", "more", "learn more",
  "lien", "link", "savoir plus",
]);

const CHAMPS = new Set(["textbox", "searchbox", "checkbox", "radio", "combobox", "slider", "spinbutton", "switch", "listbox"]);

export function analyser({ lignes, titre, langue, iframes }) {
  const alertes = [];
  const ajouter = (code, sc, texte, ligne = null) => alertes.push({ code, sc, texte, ligne });
  const phrases = lignes.map((l) => ({ n: l.n, ...analyserPhrase(l.brut) }));

  // --- Page entière ---
  if (lignes.length < 8) {
    ajouter("peu-de-contenu", null, "Presque rien n'a été lu. La page est peut-être vide, construite dans un iframe, derrière une connexion ou un blocage anti-robot.");
  }
  if (!titre.trim()) ajouter("titre-page", "2.4.2", "La page n'a pas de titre (balise title vide ou absente). Le lecteur l'annonce au chargement.");
  if (!langue.trim()) ajouter("langue", "3.1.1", "La langue de la page n'est pas déclarée (attribut lang sur html). Le lecteur peut choisir la mauvaise voix.");

  // --- Titres ---
  const titres = phrases.filter((p) => !p.texte && !p.fin && p.role === "heading").map((p) => ({
    n: p.n, niveau: Number((p.qualifs.find((q) => q.startsWith("level ")) || "level 0").split(" ")[1]), nom: p.nom,
  }));
  if (titres.length === 0) {
    ajouter("titres-absents", "1.3.1", "Aucun titre annoncé. Impossible de naviguer par titres.");
  } else {
    const h1 = titres.filter((t) => t.niveau === 1);
    if (h1.length === 0) ajouter("h1-absent", "1.3.1", "Aucun titre de niveau 1.", titres[0].n);
    if (h1.length > 1) ajouter("h1-multiples", "1.3.1", `${h1.length} titres de niveau 1 (lignes ${h1.map((t) => t.n).join(", ")}).`, h1[1].n);
    for (let i = 1; i < titres.length; i++) {
      if (titres[i].niveau > titres[i - 1].niveau + 1) {
        ajouter("niveau-saute", "1.3.1", `Niveau de titre sauté : du niveau ${titres[i - 1].niveau} au niveau ${titres[i].niveau} (« ${titres[i].nom} »).`, titres[i].n);
      }
    }
    for (const t of titres) {
      if (!t.nom.trim()) ajouter("titre-vide", "1.3.1", "Titre annoncé sans texte.", t.n);
    }
  }

  // --- Repères ---
  const mains = phrases.filter((p) => !p.texte && !p.fin && p.role === "main");
  if (mains.length === 0) ajouter("main-absent", "1.3.1", "Aucun repère « contenu principal » (main). Pas de raccourci vers le contenu.");
  if (mains.length > 1) ajouter("main-multiples", "1.3.1", `${mains.length} repères principaux (main).`, mains[1].n);
  const navs = phrases.filter((p) => !p.texte && !p.fin && p.role === "navigation");
  const navsSansNom = navs.filter((p) => !p.nom);
  if (navs.length > 1 && navsSansNom.length > 0) {
    ajouter("nav-sans-nom", "1.3.1", `${navs.length} zones de navigation, dont ${navsSansNom.length} sans nom : on ne les distingue pas.`, navsSansNom[0].n);
  }

  // --- Liens, boutons, images, champs ---
  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    if (p.texte || p.fin) continue;

    if (p.role === "button" && !p.nom) {
      ajouter("bouton-sans-nom", "4.1.2", "Bouton sans nom : le lecteur dit seulement « bouton ».", p.n);
    }

    if (p.role === "link") {
      if (p.nom) {
        if (LIENS_VAGUES.has(p.nom.trim().toLowerCase())) {
          ajouter("lien-vague", "2.4.4", `Lien dont le texte seul ne dit pas où il mène : « ${p.nom} ».`, p.n);
        }
      } else {
        // Lien sans nom direct : le nom peut venir d'un contenu (ex. image avec alt).
        let aUnNom = false;
        for (let j = i + 1; j < phrases.length; j++) {
          const q = phrases[j];
          if (q.fin && q.role === "link") break;
          if (q.texte ? true : q.role !== "image" || q.nom) { aUnNom = true; break; }
        }
        if (!aUnNom) ajouter("lien-sans-nom", "2.4.4", "Lien sans nom : le lecteur dit seulement « lien ».", p.n);
      }
    }

    if (p.role === "image" && !p.nom) {
      // Si l'image est dans un lien sans nom, l'alerte du lien suffit.
      let dansLien = false;
      for (let j = i - 1; j >= 0 && j > i - 4; j--) {
        if (!phrases[j].texte && phrases[j].role === "link" && !phrases[j].fin && !phrases[j].nom) { dansLien = true; break; }
        if (!phrases[j].texte && phrases[j].fin) break;
      }
      if (!dansLien) ajouter("image-sans-nom", "1.1.1", "Image annoncée sans texte alternatif (« image » seul). Si elle est décorative, alt=\"\" la rendrait silencieuse.", p.n);
    }

    if (CHAMPS.has(p.role) && !p.nom) {
      ajouter("champ-sans-nom", "3.3.2", `Champ sans étiquette : le lecteur dit seulement « ${p.role} ».`, p.n);
    } else if (CHAMPS.has(p.role) && /^placeholder /.test(p.nom)) {
      ajouter("champ-placeholder", "3.3.2", `Champ sans étiquette, seul le texte indicatif est lu (« ${p.nom.replace(/^placeholder /, "")} »). Le placeholder disparaît à la saisie.`, p.n);
    }
  }

  // --- Tableaux ---
  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    if (p.texte || p.fin || p.role !== "table") continue;
    let entetes = false;
    for (let j = i + 1; j < phrases.length; j++) {
      const q = phrases[j];
      if (q.fin && q.role === "table") break;
      if (!q.texte && !q.fin && (q.role === "columnheader" || q.role === "rowheader")) { entetes = true; break; }
    }
    if (!entetes) ajouter("tableau-sans-entetes", "1.3.1", "Tableau sans cellule d'en-tête annoncée. S'il ne sert qu'à la mise en page, role=\"presentation\" le rendrait silencieux.", p.n);
  }

  // --- Iframes : leur contenu n'est pas lu ---
  if (iframes.length > 0) {
    const sansTitre = iframes.filter((f) => !f.titre.trim()).length;
    ajouter("iframes", sansTitre ? "4.1.2" : null,
      `${iframes.length} iframe(s) : leur contenu n'est PAS lu dans cette transcription, à tester à la main.` +
      (sansTitre ? ` ${sansTitre} n'ont pas de titre.` : ""));
  }

  return regrouper(alertes);
}

// Une page de 30 images sans alt donnerait 30 alertes identiques : illisible.
// On regroupe par type et on garde TOUS les numéros de ligne.
const PLURIELS = {
  "image-sans-nom": (n) => `${n} images annoncées sans texte alternatif (« image » seul). Si elles sont décoratives, alt="" les rendrait silencieuses.`,
  "tableau-sans-entetes": (n) => `${n} tableaux sans cellule d'en-tête annoncée. S'ils ne servent qu'à la mise en page, role="presentation" les rendrait silencieux.`,
  "lien-sans-nom": (n) => `${n} liens sans nom : le lecteur dit seulement « lien ».`,
  "bouton-sans-nom": (n) => `${n} boutons sans nom : le lecteur dit seulement « bouton ».`,
  "champ-sans-nom": (n) => `${n} champs sans étiquette : le lecteur ne dit que le type du champ.`,
  "champ-placeholder": (n) => `${n} champs sans étiquette, seul le texte indicatif est lu. Le placeholder disparaît à la saisie.`,
};

function regrouper(alertes) {
  const parCode = new Map();
  for (const a of alertes) {
    if (!parCode.has(a.code)) parCode.set(a.code, []);
    parCode.get(a.code).push(a);
  }
  const sortie = [];
  for (const [code, liste] of parCode) {
    if (code === "lien-vague" && liste.length > 1) {
      const noms = [...new Set(liste.map((a) => a.texte.match(/« (.*) »/)?.[1]).filter(Boolean))];
      sortie.push({
        code, sc: liste[0].sc, ligne: liste[0].ligne, lignes: liste.map((a) => a.ligne),
        texte: `${liste.length} liens dont le texte seul ne dit pas où ils mènent : ${noms.map((n) => `« ${n} »`).join(", ")}.`,
      });
    } else if (PLURIELS[code] && liste.length > 1) {
      sortie.push({
        code, sc: liste[0].sc, ligne: liste[0].ligne, lignes: liste.map((a) => a.ligne),
        texte: PLURIELS[code](liste.length),
      });
    } else {
      for (const a of liste) sortie.push({ ...a, lignes: a.ligne ? [a.ligne] : [] });
    }
  }
  // Alertes de la page d'abord, puis par ligne.
  sortie.sort((a, b) => (a.ligne ?? 0) - (b.ligne ?? 0));
  return sortie;
}
