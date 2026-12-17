// Petit serveur local pour Vesper Transcript.
// Il sert la page (public/index.html) et une seule route : POST /api/transcrire.
// Il n'écoute QUE sur ta machine (127.0.0.1) : personne d'autre sur le réseau
// ne peut l'utiliser.

import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { transcrire } from "./transcrire.mjs";
import { enTexte, enMarkdown, enAnnexe } from "./formats.mjs";

const PORT = Number(process.env.PORT) || 4190;
const HOTE = "127.0.0.1";
const dossierPublic = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".png": "image/png", ".ico": "image/x-icon",
};

function repondreJson(res, code, objet) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(objet));
}

function lireCorps(req, max = 10_000) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const morceaux = [];
    req.on("data", (m) => {
      total += m.length;
      if (total > max) { reject(new Error("Demande trop grosse.")); req.destroy(); return; }
      morceaux.push(m);
    });
    req.on("end", () => resolve(Buffer.concat(morceaux).toString("utf8")));
    req.on("error", reject);
  });
}

// Protection contre un site tiers qui ferait appeler ton serveur à ton insu :
// on n'accepte que les demandes dont l'origine est cette page elle-même.
function origineAcceptee(req) {
  const hote = req.headers.host;
  if (hote !== `${HOTE}:${PORT}` && hote !== `localhost:${PORT}`) return false;
  const origine = req.headers.origin;
  return !origine || origine === `http://${hote}`;
}

const serveur = http.createServer(async (req, res) => {
  try {
    if (!origineAcceptee(req)) { res.writeHead(403); res.end("Refusé"); return; }
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "POST" && url.pathname === "/api/transcrire") {
      const corps = JSON.parse((await lireCorps(req)) || "{}");
      if (!corps.url) return repondreJson(res, 400, { erreur: "Collez d'abord une adresse." });
      const r = await transcrire(String(corps.url));
      return repondreJson(res, 200, {
        titre: r.titre, urlFinale: r.urlFinale, date: r.date, dureeMs: r.dureeMs, tronque: r.tronque,
        lignes: r.transcription.length,
        alertes: r.alertes,
        sorties: {
          fr: { texte: enTexte(r, "fr"), markdown: enMarkdown(r, "fr"), annexe: JSON.stringify(enAnnexe(r, "fr"), null, 2) },
          en: { texte: enTexte(r, "en"), markdown: enMarkdown(r, "en"), annexe: JSON.stringify(enAnnexe(r, "en"), null, 2) },
        },
      });
    }

    if (req.method === "GET") {
      // Sous-dossiers permis (assets/…), mais jamais en dehors de public/ (pas de « .. »).
      const nom = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
      const chemin = path.resolve(dossierPublic, nom);
      const type = TYPES[path.extname(nom)];
      if (!type || !chemin.startsWith(dossierPublic + path.sep)) { res.writeHead(404); res.end("Introuvable"); return; }
      const contenu = await fs.readFile(chemin).catch(() => null);
      if (!contenu) { res.writeHead(404); res.end("Introuvable"); return; }
      res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
      res.end(contenu);
      return;
    }

    res.writeHead(405); res.end("Méthode non permise");
  } catch (erreur) {
    // Les messages des erreurs prévues (adresse invalide) sont lisibles tels quels.
    // Pour le reste (Chrome introuvable, site injoignable), on explique en français.
    let message = erreur.message || "Erreur inconnue.";
    if (/Executable doesn't exist|Chromium distribution|chrome.*not found/i.test(message)) {
      message = "Google Chrome est introuvable sur ce Mac. Installez-le, puis réessayez.";
    } else if (/net::ERR_NAME_NOT_RESOLVED/.test(message)) {
      message = "Ce site est introuvable (nom de domaine inconnu). Vérifiez l'adresse.";
    } else if (/net::ERR_CONNECTION_REFUSED/.test(message)) {
      message = "Le site refuse la connexion (le serveur est-il démarré ?).";
    } else if (/Timeout/i.test(message)) {
      message = "Le site met trop de temps à répondre (plus de 30 secondes).";
    } else if (/net::ERR_/.test(message)) {
      message = "Impossible d'ouvrir cette page (" + (message.match(/net::ERR_\w+/) || ["erreur réseau"])[0] + ").";
    }
    repondreJson(res, 500, { erreur: message });
  }
});

serveur.listen(PORT, HOTE, () => {
  console.log(`Vesper Transcript est prêt : http://localhost:${PORT}`);
});
