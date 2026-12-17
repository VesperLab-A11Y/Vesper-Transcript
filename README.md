# Vesper Transcript

## English

A virtual screen reader reads a whole web page and writes down what a screen reader would announce. Copy the transcript as plain text, Markdown or a Vesper appendix and paste it into an audit report.

Presentation page: [transcript.vesperlab.dev](https://transcript.vesperlab.dev/). Built by [Vesper Lab](https://vesperlab.dev/).

### Install and run

You need [Google Chrome](https://www.google.com/chrome/) and [Node.js](https://nodejs.org/) (version 22.22, 24.15, or 26 and later).

```bash
git clone https://github.com/VesperLab-A11Y/Vesper-Transcript.git
cd Vesper-Transcript
npm install
npm start
```

Then open http://localhost:4190. Stop with `Ctrl+C`.

Chrome loads the page without a window, so it never takes focus. The server only listens on `127.0.0.1`: the tool answers only the computer it runs on. The addresses you read do not go through any Vesper Lab server.

### What it does

1. Chrome (windowless) loads the page and runs its JavaScript.
2. Elements hidden by CSS are marked so they are skipped, as a real screen reader would skip them.
3. The [Guidepup](https://github.com/guidepup/virtual-screen-reader) virtual screen reader reads the result, element by element.
4. A few points to check are flagged in the transcript: headings, fields without a label, buttons or links without a name, images without a text alternative, landmarks, tables, iframes. Identical points are grouped, with every line number. The **Voir** (View) button jumps to the line in the transcript.

### Limits

- This is a simulation, not VoiceOver, NVDA or JAWS. It complements a real test and does not replace it.
- The page is read in a single state: no open menu, no modal dialog, no error message.
- The content of iframes is not read (a point to check flags it).
- Pages behind a login are not read.
- The points to check are leads, not conformance verdicts.

### Output formats

- **Text** and **Markdown**: to paste into a report appendix.
- **Vesper appendix** (JSON): the `vesper-annexe` format, version 1, the same one the [Toolkit](https://toolkit.vesperlab.dev/) appendices use.
- Labels in **French** (roles and states translated, page names left as they are) or **English** (raw phrases from the reader). The interface itself is in French only for now.

### Tests

```bash
npm test
```

### Files

- `src/charger.mjs`: Chrome, final DOM
- `src/transcrire.mjs`: reading with the virtual screen reader
- `src/phrases.mjs`, `src/francais.mjs`: phrase parsing and translation
- `src/alertes.mjs`: points to check
- `src/formats.mjs`: text, Markdown, Vesper appendix
- `src/serveur.mjs`, `src/messages.mjs`, `public/`: local server, its error messages (French and English) and the tool's page
- `public/i18n.js`: interface texts in both languages, copied as is to `docs/i18n.js` (copy it again after any change)
- `docs/`: presentation page published with GitHub Pages (`CNAME`, copies of the style tokens, the shared header and the favicon)
- `test/essai.mjs`: `npm test`

### License

[MIT](LICENSE).

## Français

Un lecteur d'écran virtuel lit une page web en entier et écrit les phrases qu'un lecteur d'écran annoncerait. La transcription se copie en texte, en Markdown ou en annexe Vesper, pour la coller dans un rapport d'audit.

Page de présentation : [transcript.vesperlab.dev](https://transcript.vesperlab.dev/). Conçu par [Vesper Lab](https://vesperlab.dev/).

### Installer et lancer

Il faut [Google Chrome](https://www.google.com/chrome/) et [Node.js](https://nodejs.org/) (version 22.22, 24.15 ou 26 et suivantes).

```bash
git clone https://github.com/VesperLab-A11Y/Vesper-Transcript.git
cd Vesper-Transcript
npm install
npm start
```

Ouvrir ensuite http://localhost:4190. Arrêter avec `Ctrl+C`.

Chrome charge la page sans fenêtre, donc sans voler le focus. Le serveur n'écoute que sur `127.0.0.1` : l'outil ne répond qu'à l'ordinateur sur lequel il tourne.

### Ce que fait l'outil

1. Chrome (sans fenêtre) charge la page et exécute son JavaScript.
2. Les éléments cachés par le CSS sont marqués pour être ignorés, comme le ferait un vrai lecteur.
3. Le lecteur d'écran virtuel de [Guidepup](https://github.com/guidepup/virtual-screen-reader) lit le résultat, élément par élément.
4. Quelques points à vérifier sont repérés dans la transcription : titres, champs sans étiquette, boutons ou liens sans nom, images sans alternative, repères, tableaux, iframes. Les points identiques sont regroupés, avec tous les numéros de ligne. Le bouton « Voir » mène à la ligne dans la transcription.

### Limites

- C'est une simulation : ni VoiceOver, ni NVDA, ni JAWS. Elle complète un test réel, elle ne le remplace pas.
- La page est lue dans un seul état : pas de menu ouvert, pas de fenêtre modale, pas de message d'erreur.
- Le contenu des iframes n'est pas lu (un point à vérifier le signale).
- Les pages derrière une connexion ne sont pas lues.
- Les points à vérifier sont des pistes, pas des verdicts de conformité.

### Formats de sortie

- **Texte** et **Markdown** : à coller dans une annexe de rapport.
- **Annexe Vesper** (JSON) : format `vesper-annexe`, version 1, le même que celui des annexes du [Toolkit](https://toolkit.vesperlab.dev/).
- Libellés en **français** (rôles et états traduits, noms de la page intacts) ou en **anglais** (phrases brutes du lecteur).

### Tests

```bash
npm test
```

### Fichiers

- `src/charger.mjs` : Chrome, DOM final
- `src/transcrire.mjs` : lecture par le lecteur virtuel
- `src/phrases.mjs`, `src/francais.mjs` : analyse et traduction des phrases
- `src/alertes.mjs` : points à vérifier
- `src/formats.mjs` : texte, Markdown, annexe Vesper
- `src/serveur.mjs`, `src/messages.mjs`, `public/` : serveur local, ses messages d'erreur (français et anglais) et page de l'outil
- `public/i18n.js` : textes de l'interface dans les deux langues, recopié tel quel dans `docs/i18n.js` (à recopier après chaque modification)
- `docs/` : page de présentation publiée sur GitHub Pages (`CNAME`, copies des jetons de style, de la barre commune et du favicon)
- `test/essai.mjs` : `npm test`

### Style et barre commune

- La page utilise les jetons Vesper V2 (`public/assets/tokens.css`, `fonts.css`), copies de ceux du Toolkit. Aucune couleur en dur.
- La barre commune est générée par l'outil interne de Vesper Lab qui la partage entre tous les outils ; `docs/assets/vesper-nav` et `public/assets/vesper-nav` en sont des copies.
- Le favicon est la chauve-souris pleine de Vesper Lab.

### Licence

[MIT](LICENSE).
