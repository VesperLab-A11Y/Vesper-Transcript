// Les trois sorties de la transcription : texte brut, Markdown, JSON d'annexe.
// `langue` vaut "fr" (phrases traduites) ou "en" (phrases brutes du lecteur).

const AVERTISSEMENT =
  "Transcription faite par un lecteur d'écran virtuel (Guidepup), pas par VoiceOver, NVDA ni JAWS. " +
  "C'est une simulation : elle montre ce que l'arbre d'accessibilité annonce, pas la voix exacte d'un lecteur réel. " +
  "La page est lue dans un seul état (sans menu ouvert ni fenêtre modale).";

const phrase = (l, langue) => (langue === "en" ? l.brut : l.fr);
const dateCourte = (iso) => iso.slice(0, 10);

// « lignes 83, 86, 89 » (au plus 15 numéros, puis « … »).
export function ouAlerte(a) {
  const l = a.lignes || [];
  if (l.length === 0) return "page";
  if (l.length === 1) return `ligne ${l[0]}`;
  const vus = l.slice(0, 15).join(", ");
  return `lignes ${vus}${l.length > 15 ? ", …" : ""}`;
}

function lignesAlertes(r) {
  return r.alertes.map((a) => {
    const sc = a.sc ? ` (WCAG ${a.sc})` : "";
    return `${ouAlerte(a)} : ${a.texte}${sc}`;
  });
}

export function enTexte(r, langue = "fr") {
  const largeur = String(r.transcription.length).length;
  const sortie = [];
  sortie.push("TRANSCRIPTION LECTEUR D'ÉCRAN (Vesper Transcript)");
  sortie.push(`Page : ${r.titre || "(sans titre)"}`);
  sortie.push(`Adresse : ${r.urlFinale}`);
  sortie.push(`Date : ${dateCourte(r.date)}`);
  sortie.push("");
  sortie.push(AVERTISSEMENT);
  sortie.push("");
  sortie.push(`POINTS À VÉRIFIER (${r.alertes.length})`);
  if (r.alertes.length === 0) sortie.push("Aucun point repéré automatiquement.");
  for (const l of lignesAlertes(r)) sortie.push(`- ${l}`);
  sortie.push("");
  sortie.push("TRANSCRIPTION");
  for (const l of r.transcription) sortie.push(`${String(l.n).padStart(largeur)}  ${phrase(l, langue)}`);
  if (r.tronque) sortie.push("(lecture interrompue : la page est trop longue)");
  return sortie.join("\n") + "\n";
}

export function enMarkdown(r, langue = "fr") {
  const sortie = [];
  sortie.push(`## Transcription lecteur d'écran : ${r.titre || r.urlFinale}`);
  sortie.push("");
  sortie.push(`- Adresse : ${r.urlFinale}`);
  sortie.push(`- Date : ${dateCourte(r.date)}`);
  sortie.push(`- Outil : Vesper Transcript (lecteur d'écran virtuel)`);
  sortie.push("");
  sortie.push(`> ${AVERTISSEMENT}`);
  sortie.push("");
  sortie.push(`### Points à vérifier (${r.alertes.length})`);
  sortie.push("");
  if (r.alertes.length === 0) sortie.push("Aucun point repéré automatiquement.");
  for (const l of lignesAlertes(r)) sortie.push(`- ${l}`);
  sortie.push("");
  sortie.push("### Transcription");
  sortie.push("");
  sortie.push("```text");
  const largeur = String(r.transcription.length).length;
  for (const l of r.transcription) sortie.push(`${String(l.n).padStart(largeur)}  ${phrase(l, langue)}`);
  sortie.push("```");
  if (r.tronque) sortie.push("\n(Lecture interrompue : la page est trop longue.)");
  return sortie.join("\n") + "\n";
}

// Format « vesper-annexe » v1 (brouillon du 14 décembre, voir SPEC-format-annexe.md).
export function enAnnexe(r, langue = "fr") {
  return {
    format: "vesper-annexe",
    version: 1,
    lang: "fr",
    tool: { slug: "transcript", name: "Vesper Transcript", url: "", build: dateCourte(r.date) },
    page: { url: r.urlFinale, title: r.titre, scannedAt: r.date },
    title: `Transcription lecteur d'écran : ${r.titre || r.urlFinale}`,
    summary: [
      { id: "lines", label: "Lignes lues", value: r.transcription.length },
      { id: "alerts", label: "Points à vérifier", value: r.alertes.length, status: r.alertes.length ? "warn" : "pass" },
    ],
    tables: [
      {
        id: "alerts",
        title: "Points à vérifier",
        columns: [
          { id: "line", label: "Ligne", type: "number", digits: 0 },
          { id: "sc", label: "Critère", type: "wcag" },
          { id: "text", label: "Constat", type: "text" },
        ],
        rows: r.alertes.map((a) => ({
          status: "warn",
          cells: { line: a.ligne, sc: a.sc || "", text: a.texte + ((a.lignes || []).length > 1 ? ` (lignes ${a.lignes.join(", ")})` : "") },
        })),
      },
      {
        id: "transcript",
        title: "Transcription",
        columns: [
          { id: "n", label: "Ligne", type: "number", digits: 0 },
          { id: "phrase", label: "Annoncé", type: "text" },
        ],
        rows: r.transcription.map((l) => ({ status: "info", cells: { n: l.n, phrase: phrase(l, langue) } })),
      },
    ],
    notes: [AVERTISSEMENT],
    raw: null,
  };
}
