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


// Messages des points à vérifier, dans les deux langues.
// `p` = paramètres de l'alerte (nom, niveau, nombre…). « » en français, “ ” en anglais.
const fr = (t) => `« ${t} »`;
const en = (t) => `“${t}”`;
const MESSAGES = {
  "peu-de-contenu": {
    fr: () => "Presque rien n'a été lu. La page est peut-être vide, construite dans un iframe, derrière une connexion ou un blocage anti-robot.",
    en: () => "Almost nothing was read. The page may be empty, built inside an iframe, behind a login or blocked by anti-bot protection.",
  },
  "titre-page": {
    fr: () => "La page n'a pas de titre (balise title vide ou absente). Le lecteur l'annonce au chargement.",
    en: () => "The page has no title (empty or missing title tag). The reader announces it when the page loads.",
  },
  "langue": {
    fr: () => "La langue de la page n'est pas déclarée (attribut lang sur html). Le lecteur peut choisir la mauvaise voix.",
    en: () => "The page language is not declared (lang attribute on html). The reader may pick the wrong voice.",
  },
  "titres-absents": {
    fr: () => "Aucun titre annoncé. Impossible de naviguer par titres.",
    en: () => "No heading announced. Navigating by headings is impossible.",
  },
  "h1-absent": { fr: () => "Aucun titre de niveau 1.", en: () => "No level 1 heading." },
  "h1-multiples": {
    fr: (p) => `${p.n} titres de niveau 1 (lignes ${p.lignes}).`,
    en: (p) => `${p.n} level 1 headings (lines ${p.lignes}).`,
  },
  "niveau-saute": {
    fr: (p) => `Niveau de titre sauté : du niveau ${p.de} au niveau ${p.a} (${fr(p.nom)}).`,
    en: (p) => `Heading level skipped: from level ${p.de} to level ${p.a} (${en(p.nom)}).`,
  },
  "titre-vide": { fr: () => "Titre annoncé sans texte.", en: () => "Heading announced without text." },
  "main-absent": {
    fr: () => "Aucun repère « contenu principal » (main). Pas de raccourci vers le contenu.",
    en: () => "No “main” landmark. No shortcut to the content.",
  },
  "main-multiples": {
    fr: (p) => `${p.n} repères principaux (main).`,
    en: (p) => `${p.n} main landmarks.`,
  },
  "nav-sans-nom": {
    fr: (p) => `${p.n} zones de navigation, dont ${p.sansNom} sans nom : on ne les distingue pas.`,
    en: (p) => `${p.n} navigation areas, ${p.sansNom} of them unnamed: they can't be told apart.`,
  },
  "bouton-sans-nom": {
    fr: () => "Bouton sans nom : le lecteur dit seulement « bouton ».",
    en: () => "Button without a name: the reader only says “button”.",
  },
  "lien-vague": {
    fr: (p) => `Lien dont le texte seul ne dit pas où il mène : ${fr(p.nom)}.`,
    en: (p) => `Link whose text alone doesn't say where it leads: ${en(p.nom)}.`,
  },
  "lien-sans-nom": {
    fr: () => "Lien sans nom : le lecteur dit seulement « lien ».",
    en: () => "Link without a name: the reader only says “link”.",
  },
  "image-sans-nom": {
    fr: () => "Image annoncée sans texte alternatif (« image » seul). Si elle est décorative, alt=\"\" la rendrait silencieuse.",
    en: () => "Image announced without alternative text (just “image”). If it is decorative, alt=\"\" would make it silent.",
  },
  "champ-sans-nom": {
    fr: (p) => `Champ sans étiquette : le lecteur dit seulement ${fr(p.role)}.`,
    en: (p) => `Field without a label: the reader only says ${en(p.role)}.`,
  },
  "champ-placeholder": {
    fr: (p) => `Champ sans étiquette, seul le texte indicatif est lu (${fr(p.nom)}). Le placeholder disparaît à la saisie.`,
    en: (p) => `Field without a label, only the placeholder text is read (${en(p.nom)}). The placeholder disappears when typing.`,
  },
  "tableau-sans-entetes": {
    fr: () => "Tableau sans cellule d'en-tête annoncée. S'il ne sert qu'à la mise en page, role=\"presentation\" le rendrait silencieux.",
    en: () => "Table without an announced header cell. If it is only used for layout, role=\"presentation\" would make it silent.",
  },
  "iframes": {
    fr: (p) => `${p.n} iframe(s) : leur contenu n'est PAS lu dans cette transcription, à tester à la main.` +
      (p.sansTitre ? ` ${p.sansTitre} n'ont pas de titre.` : ""),
    en: (p) => `${p.n} iframe(s): their content is NOT read in this transcript, test it by hand.` +
      (p.sansTitre ? ` ${p.sansTitre} have no title.` : ""),
  },
};

export function analyser({ lignes, titre, langue, iframes }) {
  const alertes = [];
  // `p` = paramètres du message (voir MESSAGES) ; le texte est composé à la fin, dans les deux langues.
  const ajouter = (code, sc, p = {}, ligne = null) => alertes.push({ code, sc, p, ligne });
  const phrases = lignes.map((l) => ({ n: l.n, ...analyserPhrase(l.brut) }));

  // --- Page entière ---
  if (lignes.length < 8) {
    ajouter("peu-de-contenu", null);
  }
  if (!titre.trim()) ajouter("titre-page", "2.4.2");
  if (!langue.trim()) ajouter("langue", "3.1.1");

  // --- Titres ---
  const titres = phrases.filter((p) => !p.texte && !p.fin && p.role === "heading").map((p) => ({
    n: p.n, niveau: Number((p.qualifs.find((q) => q.startsWith("level ")) || "level 0").split(" ")[1]), nom: p.nom,
  }));
  if (titres.length === 0) {
    ajouter("titres-absents", "1.3.1");
  } else {
    const h1 = titres.filter((t) => t.niveau === 1);
    if (h1.length === 0) ajouter("h1-absent", "1.3.1", {}, titres[0].n);
    if (h1.length > 1) ajouter("h1-multiples", "1.3.1", { n: h1.length, lignes: h1.map((t) => t.n).join(", ") }, h1[1].n);
    for (let i = 1; i < titres.length; i++) {
      if (titres[i].niveau > titres[i - 1].niveau + 1) {
        ajouter("niveau-saute", "1.3.1", { de: titres[i - 1].niveau, a: titres[i].niveau, nom: titres[i].nom }, titres[i].n);
      }
    }
    for (const t of titres) {
      if (!t.nom.trim()) ajouter("titre-vide", "1.3.1", {}, t.n);
    }
  }

  // --- Repères ---
  const mains = phrases.filter((p) => !p.texte && !p.fin && p.role === "main");
  if (mains.length === 0) ajouter("main-absent", "1.3.1");
  if (mains.length > 1) ajouter("main-multiples", "1.3.1", { n: mains.length }, mains[1].n);
  const navs = phrases.filter((p) => !p.texte && !p.fin && p.role === "navigation");
  const navsSansNom = navs.filter((p) => !p.nom);
  if (navs.length > 1 && navsSansNom.length > 0) {
    ajouter("nav-sans-nom", "1.3.1", { n: navs.length, sansNom: navsSansNom.length }, navsSansNom[0].n);
  }

  // --- Liens, boutons, images, champs ---
  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    if (p.texte || p.fin) continue;

    if (p.role === "button" && !p.nom) {
      ajouter("bouton-sans-nom", "4.1.2", {}, p.n);
    }

    if (p.role === "link") {
      if (p.nom) {
        if (LIENS_VAGUES.has(p.nom.trim().toLowerCase())) {
          ajouter("lien-vague", "2.4.4", { nom: p.nom }, p.n);
        }
      } else {
        // Lien sans nom direct : le nom peut venir d'un contenu (ex. image avec alt).
        let aUnNom = false;
        for (let j = i + 1; j < phrases.length; j++) {
          const q = phrases[j];
          if (q.fin && q.role === "link") break;
          if (q.texte ? true : q.role !== "image" || q.nom) { aUnNom = true; break; }
        }
        if (!aUnNom) ajouter("lien-sans-nom", "2.4.4", {}, p.n);
      }
    }

    if (p.role === "image" && !p.nom) {
      // Si l'image est dans un lien sans nom, l'alerte du lien suffit.
      let dansLien = false;
      for (let j = i - 1; j >= 0 && j > i - 4; j--) {
        if (!phrases[j].texte && phrases[j].role === "link" && !phrases[j].fin && !phrases[j].nom) { dansLien = true; break; }
        if (!phrases[j].texte && phrases[j].fin) break;
      }
      if (!dansLien) ajouter("image-sans-nom", "1.1.1", {}, p.n);
    }

    if (CHAMPS.has(p.role) && !p.nom) {
      ajouter("champ-sans-nom", "3.3.2", { role: p.role }, p.n);
    } else if (CHAMPS.has(p.role) && /^placeholder /.test(p.nom)) {
      ajouter("champ-placeholder", "3.3.2", { nom: p.nom.replace(/^placeholder /, "") }, p.n);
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
    if (!entetes) ajouter("tableau-sans-entetes", "1.3.1", {}, p.n);
  }

  // --- Iframes : leur contenu n'est pas lu ---
  if (iframes.length > 0) {
    const sansTitre = iframes.filter((f) => !f.titre.trim()).length;
    ajouter("iframes", sansTitre ? "4.1.2" : null, { n: iframes.length, sansTitre });
  }

  return regrouper(alertes);
}

// Une page de 30 images sans alt donnerait 30 alertes identiques : illisible.
// On regroupe par type et on garde TOUS les numéros de ligne.
const PLURIELS = {
  "image-sans-nom": {
    fr: (n) => `${n} images annoncées sans texte alternatif (« image » seul). Si elles sont décoratives, alt="" les rendrait silencieuses.`,
    en: (n) => `${n} images announced without alternative text (just “image”). If they are decorative, alt="" would make them silent.`,
  },
  "tableau-sans-entetes": {
    fr: (n) => `${n} tableaux sans cellule d'en-tête annoncée. S'ils ne servent qu'à la mise en page, role="presentation" les rendrait silencieux.`,
    en: (n) => `${n} tables without an announced header cell. If they are only used for layout, role="presentation" would make them silent.`,
  },
  "lien-sans-nom": {
    fr: (n) => `${n} liens sans nom : le lecteur dit seulement « lien ».`,
    en: (n) => `${n} links without a name: the reader only says “link”.`,
  },
  "bouton-sans-nom": {
    fr: (n) => `${n} boutons sans nom : le lecteur dit seulement « bouton ».`,
    en: (n) => `${n} buttons without a name: the reader only says “button”.`,
  },
  "champ-sans-nom": {
    fr: (n) => `${n} champs sans étiquette : le lecteur ne dit que le type du champ.`,
    en: (n) => `${n} fields without a label: the reader only says the type of the field.`,
  },
  "champ-placeholder": {
    fr: (n) => `${n} champs sans étiquette, seul le texte indicatif est lu. Le placeholder disparaît à la saisie.`,
    en: (n) => `${n} fields without a label, only the placeholder text is read. The placeholder disappears when typing.`,
  },
};

// Un texte dans chaque langue. `texte` (français) est gardé pour les usages simples.
function composer(code, p, pluriel) {
  const textes = pluriel
    ? { fr: pluriel.fr, en: pluriel.en }
    : { fr: MESSAGES[code].fr(p), en: MESSAGES[code].en(p) };
  return { texte: textes.fr, textes };
}

function regrouper(alertes) {
  const parCode = new Map();
  for (const a of alertes) {
    if (!parCode.has(a.code)) parCode.set(a.code, []);
    parCode.get(a.code).push(a);
  }
  const sortie = [];
  for (const [code, liste] of parCode) {
    const commun = { code, sc: liste[0].sc, ligne: liste[0].ligne, lignes: liste.map((a) => a.ligne) };
    if (code === "lien-vague" && liste.length > 1) {
      const noms = [...new Set(liste.map((a) => a.p.nom).filter(Boolean))];
      sortie.push({
        ...commun,
        ...composer(code, null, {
          fr: `${liste.length} liens dont le texte seul ne dit pas où ils mènent : ${noms.map(fr).join(", ")}.`,
          en: `${liste.length} links whose text alone doesn't say where they lead: ${noms.map(en).join(", ")}.`,
        }),
      });
    } else if (PLURIELS[code] && liste.length > 1) {
      sortie.push({
        ...commun,
        ...composer(code, null, { fr: PLURIELS[code].fr(liste.length), en: PLURIELS[code].en(liste.length) }),
      });
    } else {
      for (const a of liste) {
        sortie.push({ code, sc: a.sc, ligne: a.ligne, lignes: a.ligne ? [a.ligne] : [], ...composer(code, a.p) });
      }
    }
  }
  // Alertes de la page d'abord, puis par ligne.
  sortie.sort((a, b) => (a.ligne ?? 0) - (b.ligne ?? 0));
  return sortie;
}
