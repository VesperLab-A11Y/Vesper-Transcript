// Version française des phrases du lecteur virtuel.
// Le lecteur parle anglais. On traduit seulement ce qu'on connaît (rôles et
// états courants). Le nom des éléments et le texte de la page ne sont jamais
// touchés. Une phrase inconnue reste telle quelle plutôt que d'être mal traduite.

import { analyserPhrase } from "./phrases.mjs";

const ROLES_FR = {
  document: "document", banner: "en-tête de page", navigation: "navigation", main: "contenu principal",
  contentinfo: "pied de page", complementary: "contenu complémentaire", region: "région",
  form: "formulaire", search: "recherche", article: "article", section: "section",
  heading: "titre", link: "lien", button: "bouton", image: "image", img: "image",
  paragraph: "paragraphe", list: "liste", listitem: "élément de liste", textbox: "champ de saisie",
  searchbox: "champ de recherche", checkbox: "case à cocher", radio: "bouton radio",
  combobox: "liste déroulante", listbox: "boîte de liste", option: "option", switch: "interrupteur",
  slider: "curseur", spinbutton: "champ numérique", table: "tableau", caption: "légende",
  rowgroup: "groupe de lignes", row: "ligne", cell: "cellule", columnheader: "en-tête de colonne",
  rowheader: "en-tête de ligne", gridcell: "cellule de grille", grid: "grille", alert: "alerte",
  alertdialog: "boîte de dialogue d'alerte", dialog: "boîte de dialogue", status: "message d'état",
  separator: "séparateur", figure: "figure", group: "groupe", radiogroup: "groupe de boutons radio",
  tab: "onglet", tablist: "liste d'onglets", tabpanel: "panneau d'onglet", menu: "menu",
  menubar: "barre de menus", menuitem: "élément de menu", progressbar: "barre de progression",
  tooltip: "info-bulle", toolbar: "barre d'outils", term: "terme", definition: "définition",
  blockquote: "citation", code: "code", emphasis: "emphase", strong: "texte important",
  time: "heure", marquee: "texte défilant", log: "journal", timer: "minuteur", meter: "jauge",
  feed: "flux", directory: "répertoire", math: "formule", note: "note", application: "application",
  generic: "élément générique",
};

const QUALIFS_FR = {
  "required": "obligatoire", "disabled": "désactivé", "read only": "lecture seule", "invalid": "invalide",
  "checked": "coché", "not checked": "non coché", "mixed": "partiellement coché",
  "expanded": "développé", "not expanded": "réduit", "selected": "sélectionné",
  "not selected": "non sélectionné", "pressed": "enfoncé", "not pressed": "non enfoncé",
  "current": "élément courant", "current true": "élément courant", "current page": "page courante",
  "current step": "étape courante", "current location": "emplacement courant",
  "current date": "date courante", "current time": "heure courante", "not invalid": "non invalide",
  "autocomplete in list": "suggestions dans une liste", "autocomplete inline": "complétion en ligne",
  "autocomplete both": "suggestions et complétion en ligne",
  "orientated horizontally": "orientation horizontale", "orientated vertically": "orientation verticale", "busy": "occupé", "multiselectable": "sélection multiple",
  "modal": "modale", "orientation horizontal": "horizontal", "orientation vertical": "vertical",
};

function qualifFr(q) {
  if (QUALIFS_FR[q]) return QUALIFS_FR[q];
  let m;
  if ((m = q.match(/^level (\d+)$/))) return `niveau ${m[1]}`;
  if ((m = q.match(/^position (\d+)$/))) return `position ${m[1]}`;
  if ((m = q.match(/^set size (\d+)$/))) return `sur ${m[1]}`;
  if ((m = q.match(/^has popup (\w+)$/))) return `ouvre un(e) ${ROLES_FR[m[1]] || m[1]}`;
  if (q === "has popup") return "ouvre une fenêtre";
  if ((m = q.match(/^(\d+) items?$/))) return `${m[1]} éléments`;
  if ((m = q.match(/^(\d+) controls?$/))) return `contrôle ${m[1]} élément${m[1] > 1 ? "s" : ""}`;
  if ((m = q.match(/^(max|min) value (.+)$/))) return `valeur ${m[1]} ${m[2]}`;
  return q;
}

export function enFrancais(brut) {
  const p = analyserPhrase(brut);
  if (p.texte) return brut;
  const role = ROLES_FR[p.role] || p.role;
  // « fin de bouton » mais « fin d'élément de liste » (élision devant une voyelle ou un h).
  const debutFin = /^[aeiouyéèêàâîôûh]/i.test(role) ? "fin d'" : "fin de ";
  const morceaux = [p.fin ? debutFin + role : role];
  if (p.nom) morceaux.push(p.nom);
  // « position 1, sur 2 » se lit mieux « position 1 sur 2 ».
  const qs = p.qualifs.map(qualifFr);
  for (let i = 0; i < qs.length; i++) {
    if (qs[i].startsWith("sur ") && i > 0 && qs[i - 1].startsWith("position ")) {
      morceaux[morceaux.length - 1] += " " + qs[i];
    } else {
      morceaux.push(qs[i]);
    }
  }
  return morceaux.join(", ");
}
