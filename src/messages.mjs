// Messages d'erreur montrés à la personne, dans la langue de l'interface.
// `code` vient de ErreurPrevue (charger.mjs) ou est déduit du message technique.

const MESSAGES = {
  fr: {
    "adresse-manquante": "Collez d'abord une adresse.",
    "adresse-invalide": "Cette adresse n'est pas valide. Collez une URL complète, avec https://",
    "protocole": "Seules les adresses http et https sont acceptées.",
    "chrome-introuvable": "Google Chrome est introuvable sur ce Mac. Installez-le, puis réessayez.",
    "domaine-inconnu": "Ce site est introuvable (nom de domaine inconnu). Vérifiez l'adresse.",
    "connexion-refusee": "Le site refuse la connexion (le serveur est-il démarré ?).",
    "delai": "Le site met trop de temps à répondre (plus de 30 secondes).",
    "page-impossible": (detail) => `Impossible d'ouvrir cette page (${detail}).`,
    "reseau": "erreur réseau",
    "demande-trop-grosse": "Demande trop grosse.",
    "inconnue": "Erreur inconnue.",
  },
  en: {
    "adresse-manquante": "Paste an address first.",
    "adresse-invalide": "This address is not valid. Paste a full URL, starting with https://",
    "protocole": "Only http and https addresses are accepted.",
    "chrome-introuvable": "Google Chrome could not be found on this Mac. Install it, then try again.",
    "domaine-inconnu": "This site could not be found (unknown domain name). Check the address.",
    "connexion-refusee": "The site refuses the connection (is its server running?).",
    "delai": "The site takes too long to respond (more than 30 seconds).",
    "page-impossible": (detail) => `This page could not be opened (${detail}).`,
    "reseau": "network error",
    "demande-trop-grosse": "Request too large.",
    "inconnue": "Unknown error.",
  },
};

export const langueDemandee = (v) => (v === "en" ? "en" : "fr");

// Transforme une erreur (prévue ou technique) en message dans la bonne langue.
export function messageErreur(erreur, langue) {
  const m = MESSAGES[langueDemandee(langue)];
  const brut = erreur?.message || "";
  if (erreur?.code && typeof m[erreur.code] === "string") return m[erreur.code];
  if (/Executable doesn't exist|Chromium distribution|chrome.*not found/i.test(brut)) return m["chrome-introuvable"];
  if (/net::ERR_NAME_NOT_RESOLVED/.test(brut)) return m["domaine-inconnu"];
  if (/net::ERR_CONNECTION_REFUSED/.test(brut)) return m["connexion-refusee"];
  if (/Timeout/i.test(brut)) return m["delai"];
  if (/net::ERR_/.test(brut)) return m["page-impossible"]((brut.match(/net::ERR_\w+/) || [m["reseau"]])[0]);
  if (/trop grosse/i.test(brut)) return m["demande-trop-grosse"];
  return brut || m["inconnue"];
}

export const messageSimple = (code, langue) => MESSAGES[langueDemandee(langue)][code];
