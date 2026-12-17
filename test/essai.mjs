// Test de bout en bout : on sert une page d'essai pleine de défauts connus,
// on la transcrit, puis on vérifie que le lecteur et les alertes les voient.

import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { transcrire } from "../src/transcrire.mjs";
import { enTexte, enMarkdown, enAnnexe } from "../src/formats.mjs";
import { enFrancais } from "../src/francais.mjs";

const html = fs.readFileSync(fileURLToPath(new URL("./page-riche.html", import.meta.url)));
const serveur = http.createServer((q, r) => {
  r.setHeader("content-type", "text/html; charset=utf-8");
  r.end(html);
});
await new Promise((ok) => serveur.listen(0, "127.0.0.1", ok));
const port = serveur.address().port;

try {
  const r = await transcrire(`http://127.0.0.1:${port}/`);
  const brut = r.transcription.map((l) => l.brut);
  const codes = r.alertes.map((a) => a.code);

  // Ce que le lecteur doit lire, et ce qu'il doit taire.
  assert.ok(brut.includes("heading, Un titre 2 sans h1, level 2"), "titre lu");
  assert.ok(!brut.some((l) => l.includes("Texte caché")), "display:none ignoré");
  assert.ok(!brut.some((l) => l.includes("Invisible")), "visibility:hidden ignoré");
  assert.ok(brut.includes("textbox, Nom, required"), "champ nommé, obligatoire");
  assert.ok(brut.some((l) => l.startsWith("table, Résultats")), "accents préservés");
  assert.equal(brut.at(-1), "end of document", "la lecture s'arrête à la fin");

  // Les défauts de la page d'essai doivent tous sortir en alerte.
  for (const attendu of [
    "h1-absent", "niveau-saute", "nav-sans-nom", "lien-vague", "image-sans-nom",
    "champ-placeholder", "champ-sans-nom", "bouton-sans-nom", "lien-sans-nom", "iframes",
  ]) {
    assert.ok(codes.includes(attendu), `alerte attendue : ${attendu} (reçu : ${codes.join(", ")})`);
  }
  // L'image sans nom DANS un lien sans nom ne doit pas être signalée deux fois.
  assert.equal(codes.filter((c) => c === "image-sans-nom").length, 1, "pas de doublon image/lien");
  // Pas de fausse alerte : la page a un titre, une langue et un main.
  for (const absent of ["titre-page", "langue", "main-absent"]) {
    assert.ok(!codes.includes(absent), `fausse alerte : ${absent}`);
  }

  // Français : rôles et états traduits, noms intacts.
  assert.equal(enFrancais("heading, Un titre, level 2"), "titre, Un titre, niveau 2");
  assert.equal(enFrancais("checkbox, J'accepte, not checked"), "case à cocher, J'accepte, non coché");
  assert.equal(enFrancais("listitem, level 1, position 1, set size 2"), "élément de liste, niveau 1, position 1 sur 2");
  assert.equal(enFrancais("end of navigation, Pied"), "fin de navigation, Pied");
  assert.equal(enFrancais("end of listitem, level 1"), "fin d'élément de liste, niveau 1");
  assert.equal(enFrancais("tab, Export, not selected, 1 control, position 2, set size 2"), "onglet, Export, non sélectionné, contrôle 1 élément, position 2 sur 2");
  assert.equal(enFrancais("link, Library, current page"), "lien, Library, page courante");
  assert.equal(enFrancais("Du texte de la page"), "Du texte de la page");

  // Les trois formats se produisent sans erreur et contiennent l'essentiel.
  assert.match(enTexte(r), /TRANSCRIPTION LECTEUR D'ÉCRAN/);
  assert.match(enMarkdown(r), /### Points à vérifier/);
  const annexe = enAnnexe(r);
  assert.equal(annexe.format, "vesper-annexe");
  assert.equal(annexe.tables[1].rows.length, r.transcription.length);

  // Adresse invalide : message clair.
  await assert.rejects(() => transcrire("pas une adresse"), /pas valide/);
  await assert.rejects(() => transcrire("file:///etc/passwd"), /http et https/);

  console.log(`OK : ${r.transcription.length} lignes, ${r.alertes.length} alertes, ${r.dureeMs} ms`);
} finally {
  serveur.close();
}
