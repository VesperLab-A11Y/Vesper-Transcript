// Analyse d'une phrase du lecteur virtuel, par exemple :
//   "textbox, Nom, required"        -> rôle textbox, nom « Nom », qualificatifs [required]
//   "end of navigation, Pied"       -> fin d'un bloc navigation nommé « Pied »
//   "heading, Titre, level 2"       -> rôle heading, nom « Titre », qualificatif level 2
//   "Texte du paragraphe"           -> pas de rôle : c'est du texte de la page
//
// Les noms peuvent contenir des virgules : on ne coupe donc pas bêtement.
// On retire d'abord les qualificatifs connus à la FIN de la phrase, puis ce qui
// reste après le rôle est le nom.

export const ROLES = new Set([
  "document", "banner", "navigation", "main", "contentinfo", "complementary", "region",
  "form", "search", "article", "section", "heading", "link", "button", "image", "img",
  "paragraph", "list", "listitem", "textbox", "searchbox", "checkbox", "radio", "combobox",
  "listbox", "option", "switch", "slider", "spinbutton", "table", "caption", "rowgroup",
  "row", "cell", "columnheader", "rowheader", "gridcell", "grid", "alert", "alertdialog",
  "dialog", "status", "separator", "figure", "group", "radiogroup", "tab", "tablist",
  "tabpanel", "menu", "menubar", "menuitem", "progressbar", "tooltip", "toolbar", "term",
  "definition", "blockquote", "code", "emphasis", "strong", "time", "marquee", "log",
  "timer", "meter", "feed", "directory", "math", "note", "application", "generic",
]);

// Qualificatifs fixes que le lecteur ajoute à la fin d'une phrase.
const QUALIFS_FIXES = new Set([
  "required", "disabled", "read only", "invalid", "checked", "not checked", "mixed",
  "expanded", "not expanded", "selected", "not selected", "pressed", "not pressed",
  "current", "current page", "current step", "current location", "current date", "current time",
  "current true", "not invalid", "autocomplete in list", "autocomplete inline", "autocomplete both",
  "orientated horizontally", "orientated vertically", "busy", "multiselectable", "modal", "orientation horizontal", "orientation vertical",
]);

const QUALIFS_MOTIF = [
  /^level \d+$/, /^position \d+$/, /^set size \d+$/, /^has popup \w+$/, /^has popup$/,
  /^(max|min) value .+$/, /^value (now|text) .+$/, /^\d+ items?$/, /^\d+ controls?$/, /^row \d+$/, /^column \d+$/,
];

function estQualif(morceau) {
  return QUALIFS_FIXES.has(morceau) || QUALIFS_MOTIF.some((re) => re.test(morceau));
}

export function analyserPhrase(brut) {
  let reste = brut;
  let fin = false;
  if (reste.startsWith("end of ")) {
    fin = true;
    reste = reste.slice("end of ".length);
  }
  const premier = reste.split(", ")[0];
  if (!ROLES.has(premier)) {
    return { texte: true, brut };
  }
  const role = premier;
  const apres = reste.slice(role.length);
  let morceaux = apres.startsWith(", ") ? apres.slice(2).split(", ") : [];
  const qualifs = [];
  // On retire les qualificatifs un à un, depuis la fin.
  while (morceaux.length && estQualif(morceaux[morceaux.length - 1])) {
    qualifs.unshift(morceaux.pop());
  }
  const nom = morceaux.join(", ");
  return { texte: false, fin, role, nom, qualifs, brut };
}
