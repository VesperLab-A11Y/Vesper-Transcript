# Vesper Transcript

Un lecteur d'écran virtuel lit une page web en entier et écrit les phrases qu'un lecteur d'écran annoncerait. La transcription se copie en texte, en Markdown ou en annexe Vesper, pour la coller dans un rapport d'audit.

Page de présentation : [transcript.vesperlab.dev](https://transcript.vesperlab.dev/). Conçu par [Vesper Lab](https://vesperlab.dev/).

## Installer et lancer

Il faut [Google Chrome](https://www.google.com/chrome/) et [Node.js](https://nodejs.org/) (version 22.22, 24.15 ou 26 et suivantes).

```bash
git clone https://github.com/VesperLab-A11Y/Vesper-Transcript.git
cd Vesper-Transcript
npm install
npm start
```

Ouvrir ensuite http://localhost:4190. Arrêter avec `Ctrl+C`.

Chrome charge la page sans fenêtre, donc sans voler le focus. Le serveur n'écoute que sur `127.0.0.1` : l'outil ne répond qu'à l'ordinateur sur lequel il tourne.

## Ce que fait l'outil

1. Chrome (sans fenêtre) charge la page et exécute son JavaScript.
2. Les éléments cachés par le CSS sont marqués pour être ignorés, comme le ferait un vrai lecteur.
3. Le lecteur d'écran virtuel de [Guidepup](https://github.com/guidepup/virtual-screen-reader) lit le résultat, élément par élément.
4. Quelques points à vérifier sont repérés dans la transcription : titres, champs sans étiquette, boutons ou liens sans nom, images sans alternative, repères, tableaux, iframes. Les points identiques sont regroupés, avec tous les numéros de ligne. Le bouton « Voir » mène à la ligne dans la transcription.

## Limites

- C'est une simulation : ni VoiceOver, ni NVDA, ni JAWS. Elle complète un test réel, elle ne le remplace pas.
- La page est lue dans un seul état : pas de menu ouvert, pas de fenêtre modale, pas de message d'erreur.
- Le contenu des iframes n'est pas lu (un point à vérifier le signale).
- Les pages derrière une connexion ne sont pas lues.
- Les points à vérifier sont des pistes, pas des verdicts de conformité.

## Formats de sortie

- **Texte** et **Markdown** : à coller dans une annexe de rapport.
- **Annexe Vesper** (JSON) : format `vesper-annexe`, version 1, le même que celui des annexes du [Toolkit](https://toolkit.vesperlab.dev/).
- Libellés en **français** (rôles et états traduits, noms de la page intacts) ou en **anglais** (phrases brutes du lecteur).

## Tests

```bash
npm test
```

## Fichiers

- `src/charger.mjs` : Chrome, DOM final
- `src/transcrire.mjs` : lecture par le lecteur virtuel
- `src/phrases.mjs`, `src/francais.mjs` : analyse et traduction des phrases
- `src/alertes.mjs` : points à vérifier
- `src/formats.mjs` : texte, Markdown, annexe Vesper
- `src/serveur.mjs`, `public/` : serveur local et page de l'outil
- `docs/` : page de présentation publiée sur GitHub Pages (`CNAME`, copies des jetons de style, de la barre commune et du favicon)
- `test/essai.mjs` : `npm test`

## Style et barre commune

- La page utilise les jetons Vesper V2 (`public/assets/tokens.css`, `fonts.css`), copies de ceux du Toolkit. Aucune couleur en dur.
- La barre commune est générée par l'outil interne de Vesper Lab qui la partage entre tous les outils ; `docs/assets/vesper-nav` et `public/assets/vesper-nav` en sont des copies.
- Le favicon est la chauve-souris pleine de Vesper Lab.

## Licence

[MIT](LICENSE).
