// Les trois sorties de la transcription : texte brut, Markdown, JSON d'annexe.
// `langue` vaut "fr" (phrases traduites) ou "en" (phrases brutes du lecteur).

// Libellés des exports, dans les deux langues.
const L = {
  fr: {
    avertissement:
      "Transcription faite par un lecteur d'écran virtuel (Guidepup), pas par VoiceOver, NVDA ni JAWS. " +
      "C'est une simulation : elle montre ce que l'arbre d'accessibilité annonce, pas la voix exacte d'un lecteur réel. " +
      "La page est lue dans un seul état (sans menu ouvert ni fenêtre modale).",
    titreTexte: "TRANSCRIPTION LECTEUR D'ÉCRAN (Vesper Transcript)",
    page: "Page", sansTitre: "(sans titre)", adresse: "Adresse", date: "Date", outil: "Outil",
    outilValeur: "Vesper Transcript (lecteur d'écran virtuel)",
    points: "Points à vérifier", aucun: "Aucun point repéré automatiquement.",
    transcription: "Transcription", titreMd: "Transcription lecteur d'écran",
    coupe: "lecture interrompue : la page est trop longue",
    ligne: "ligne", lignes: "lignes", laPage: "page",
    lignesLues: "Lignes lues", critere: "Critère", constat: "Constat", annonce: "Annoncé", colLigne: "Ligne",
  },
  en: {
    avertissement:
      "Transcript made by a virtual screen reader (Guidepup), not by VoiceOver, NVDA or JAWS. " +
      "It is a simulation: it shows what the accessibility tree announces, not the exact voice of a real screen reader. " +
      "The page is read in a single state (no open menu or modal dialog).",
    titreTexte: "SCREEN READER TRANSCRIPT (Vesper Transcript)",
    page: "Page", sansTitre: "(untitled)", adresse: "Address", date: "Date", outil: "Tool",
    outilValeur: "Vesper Transcript (virtual screen reader)",
    points: "Points to check", aucun: "No point flagged automatically.",
    transcription: "Transcript", titreMd: "Screen reader transcript",
    coupe: "reading interrupted: the page is too long",
    ligne: "line", lignes: "lines", laPage: "page",
    lignesLues: "Lines read", critere: "Criterion", constat: "Finding", annonce: "Announced", colLigne: "Line",
  },
};
const lg = (langue) => (langue === "en" ? "en" : "fr");

// Les phrases du lecteur : brutes en anglais, traduites en français.
const phrase = (l, langue) => (langue === "en" ? l.brut : l.fr);
const texteAlerte = (a, langue) => (a.textes ? a.textes[lg(langue)] : a.texte);
const dateCourte = (iso) => iso.slice(0, 10);

// « lignes 83, 86, 89 » / « lines 83, 86, 89 » (au plus 15 numéros, puis « … »).
export function ouAlerte(a, langue = "fr") {
  const t = L[lg(langue)];
  const l = a.lignes || [];
  if (l.length === 0) return t.laPage;
  if (l.length === 1) return `${t.ligne} ${l[0]}`;
  const vus = l.slice(0, 15).join(", ");
  return `${t.lignes} ${vus}${l.length > 15 ? ", …" : ""}`;
}

function lignesAlertes(r, langue) {
  return r.alertes.map((a) => {
    const sc = a.sc ? ` (WCAG ${a.sc})` : "";
    // Une espace avant « : » en français seulement.
    const deux = lg(langue) === "en" ? ": " : " : ";
    return `${ouAlerte(a, langue)}${deux}${texteAlerte(a, langue)}${sc}`;
  });
}

export function enTexte(r, langue = "fr") {
  const t = L[lg(langue)];
  const deux = lg(langue) === "en" ? ":" : " :";
  const largeur = String(r.transcription.length).length;
  const sortie = [];
  sortie.push(t.titreTexte);
  sortie.push(`${t.page}${deux} ${r.titre || t.sansTitre}`);
  sortie.push(`${t.adresse}${deux} ${r.urlFinale}`);
  sortie.push(`${t.date}${deux} ${dateCourte(r.date)}`);
  sortie.push("");
  sortie.push(t.avertissement);
  sortie.push("");
  sortie.push(`${t.points.toUpperCase()} (${r.alertes.length})`);
  if (r.alertes.length === 0) sortie.push(t.aucun);
  for (const l of lignesAlertes(r, langue)) sortie.push(`- ${l}`);
  sortie.push("");
  sortie.push(t.transcription.toUpperCase());
  for (const l of r.transcription) sortie.push(`${String(l.n).padStart(largeur)}  ${phrase(l, langue)}`);
  if (r.tronque) sortie.push(`(${t.coupe})`);
  return sortie.join("\n") + "\n";
}

export function enMarkdown(r, langue = "fr") {
  const t = L[lg(langue)];
  const deux = lg(langue) === "en" ? ":" : " :";
  const sortie = [];
  sortie.push(`## ${t.titreMd}${deux} ${r.titre || r.urlFinale}`);
  sortie.push("");
  sortie.push(`- ${t.adresse}${deux} ${r.urlFinale}`);
  sortie.push(`- ${t.date}${deux} ${dateCourte(r.date)}`);
  sortie.push(`- ${t.outil}${deux} ${t.outilValeur}`);
  sortie.push("");
  sortie.push(`> ${t.avertissement}`);
  sortie.push("");
  sortie.push(`### ${t.points} (${r.alertes.length})`);
  sortie.push("");
  if (r.alertes.length === 0) sortie.push(t.aucun);
  for (const l of lignesAlertes(r, langue)) sortie.push(`- ${l}`);
  sortie.push("");
  sortie.push(`### ${t.transcription}`);
  sortie.push("");
  sortie.push("```text");
  const largeur = String(r.transcription.length).length;
  for (const l of r.transcription) sortie.push(`${String(l.n).padStart(largeur)}  ${phrase(l, langue)}`);
  sortie.push("```");
  if (r.tronque) sortie.push(`\n(${t.coupe[0].toUpperCase()}${t.coupe.slice(1)}.)`);
  return sortie.join("\n") + "\n";
}

// Format « vesper-annexe » v1 (brouillon du 14 décembre, voir SPEC-format-annexe.md).
export function enAnnexe(r, langue = "fr") {
  const t = L[lg(langue)];
  const deux = lg(langue) === "en" ? ":" : " :";
  return {
    format: "vesper-annexe",
    version: 1,
    lang: lg(langue),
    tool: { slug: "transcript", name: "Vesper Transcript", url: "", build: dateCourte(r.date) },
    page: { url: r.urlFinale, title: r.titre, scannedAt: r.date },
    title: `${t.titreMd}${deux} ${r.titre || r.urlFinale}`,
    summary: [
      { id: "lines", label: t.lignesLues, value: r.transcription.length },
      { id: "alerts", label: t.points, value: r.alertes.length, status: r.alertes.length ? "warn" : "pass" },
    ],
    tables: [
      {
        id: "alerts",
        title: t.points,
        columns: [
          { id: "line", label: t.colLigne, type: "number", digits: 0 },
          { id: "sc", label: t.critere, type: "wcag" },
          { id: "text", label: t.constat, type: "text" },
        ],
        rows: r.alertes.map((a) => ({
          status: "warn",
          cells: { line: a.ligne, sc: a.sc || "", text: texteAlerte(a, langue) + ((a.lignes || []).length > 1 ? ` (${t.lignes} ${a.lignes.join(", ")})` : "") },
        })),
      },
      {
        id: "transcript",
        title: t.transcription,
        columns: [
          { id: "n", label: t.colLigne, type: "number", digits: 0 },
          { id: "phrase", label: t.annonce, type: "text" },
        ],
        rows: r.transcription.map((l) => ({ status: "info", cells: { n: l.n, phrase: phrase(l, langue) } })),
      },
    ],
    notes: [t.avertissement],
    raw: null,
  };
}
