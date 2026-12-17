/* Vesper Transcript : langue de l'interface (FR/EN).
   Le texte par défaut du HTML est en français ; ce script le remplace par la langue choisie.
   Ordre de priorité : ?lang= dans l'adresse, puis le choix enregistré, puis la langue du navigateur.
   Ce fichier est partagé par l'outil (public/) et la page de présentation (docs/) : en cas de
   modification, recopier public/i18n.js dans docs/ (voir le README). */
(function () {
  'use strict';
  var LS = 'vesperlab-transcript:lang';
  var lang = 'fr';
  var ecouteurs = [];

  // Liens repris dans plusieurs textes.
  var GUIDEPUP = 'https://github.com/guidepup/virtual-screen-reader';

  var DICT = {
    fr: {
      skip_app: "Aller à la transcription",
      skip_docs: "Aller au contenu",
      meta_desc: "La lecture d'une page web par un lecteur d'écran virtuel, ligne par ligne, avec les points à vérifier. Outil libre à lancer sur votre ordinateur.",
      kicker: "Simulateur de lecteur d'écran",
      lead: "La lecture d'une page, ligne par ligne, telle qu'un lecteur d'écran l'annonce, avec les points à vérifier repérés au passage.",
      about_h: "À propos de cet outil",
      about_p1: 'Vesper Transcript a été créé grâce au <a href="' + GUIDEPUP + '" target="_blank" rel="noopener">lecteur d\'écran virtuel de Guidepup</a>, une bibliothèque libre qui lit l\'arbre d\'accessibilité d\'une page et écrit les phrases qu\'un lecteur d\'écran annoncerait.',
      about_p2: "<strong>Utilisation :</strong> Un Chrome sans fenêtre charge la page et exécute son JavaScript. Le lecteur virtuel la parcourt ensuite élément par élément, du début à la fin. L'outil repère au passage quelques points à vérifier : titres, champs, boutons, liens, images, repères et tableaux.",
      limits_btn: "Limites : ce que cette transcription ne remplace pas",
      limits_p1: "<strong>Cette transcription ne remplace pas un test manuel au lecteur d'écran</strong> et n'a pas vocation à remplacer une vérification humaine. Elle montre ce que l'arbre d'accessibilité annonce, pas la voix exacte de VoiceOver, NVDA ou JAWS.",
      limits_li1: "La page est lue dans un seul état, sans menu ouvert ni fenêtre modale.",
      limits_li2: "Le contenu des iframes n'est pas lu, ni celui des pages derrière une connexion.",
      limits_li3: "Les points à vérifier sont des pistes, pas des verdicts de conformité.",
      limits_p2: 'Cet outil devrait toujours être utilisé en parallèle d\'un test manuel guidé, idéalement mené par une personne concernée, ou d\'un <a href="https://vesperlab.dev/diagnostic-accessibilite/">diagnostic professionnel</a>.',

      form_label: "Adresse de la page",
      form_placeholder: "https://exemple.org/contact",
      form_help: "Adresse complète, avec https://. La lecture dure de 5 à 30 secondes.",
      btn_lire: "Lire la page",
      btn_effacer: "Effacer",
      result_h: "Résultat",
      alerts_h: "Points à vérifier",
      copy_h: "Transcription à copier",
      legend_labels: "Libellés",
      opt_fr: "Français",
      opt_en: "Anglais (phrases brutes du lecteur)",
      legend_format: "Format",
      fmt_texte: "Texte",
      fmt_markdown: "Markdown",
      fmt_annexe: "Annexe Vesper",
      sortie_label: "Contenu (lecture seule)",
      btn_copier: "Copier",
      btn_telecharger: "Télécharger",
      footer_1: 'Vesper Transcript, conçu par <a href="https://vesperlab.dev/" target="_blank" rel="noopener">Vesper Lab</a>',
      footer_2: 'Lecture par <a href="' + GUIDEPUP + '" target="_blank" rel="noopener">Guidepup</a>, points à vérifier selon <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">WCAG 2.2</a>',
      footer_3: "Code source sur GitHub",

      // Messages de l'outil (JavaScript)
      err_adresse: "Collez d'abord une adresse.",
      lecture_en_cours: "Lecture en cours, cela peut prendre jusqu'à 30 secondes…",
      lecture_echec: "La lecture a échoué.",
      lecture_finie: "Lecture terminée : {lignes} lignes, {alertes} point(s) à vérifier.",
      resume: "{lignes} lignes lues, {alertes} point(s) à vérifier, en {s} s. Adresse lue : {url}",
      aucune_alerte: "Aucun point repéré automatiquement. Cela ne veut pas dire que la page est conforme.",
      ou_page: "Page : ",
      ou_ligne: "Ligne {n} : ",
      ou_lignes: "Lignes {liste} : ",
      voir: "Voir",
      voir_aria: "Voir la ligne {n} dans la transcription",
      voir_aria_n: "Voir la ligne {n} dans la transcription ({i} sur {total})",
      ligne_introuvable: "Ligne {n} introuvable dans cette sortie.",
      ligne_selectionnee: "Ligne {n} sélectionnée dans la transcription.",
      efface: "Champ et résultat effacés. Vous pouvez coller une nouvelle adresse.",
      copie: "Copié dans le presse-papiers.",
      telecharge: "Fichier téléchargé.",

      // Page de présentation (docs/)
      install_h: "Installer et lancer",
      install_p1: "Transcript tourne sur votre ordinateur, dans votre navigateur. Les adresses que vous lisez ne passent par aucun serveur de Vesper Lab.",
      install_avant: "Avant de commencer",
      install_chrome: '<a href="https://www.google.com/chrome/" target="_blank" rel="noopener">Google Chrome</a>, installé sur l\'ordinateur.',
      install_node: '<a href="https://nodejs.org/" target="_blank" rel="noopener">Node.js</a>, en version 22.22, 24.15 ou 26 et suivantes.',
      install_git: 'Git, ou le dépôt téléchargé en ZIP depuis <a href="https://github.com/VesperLab-A11Y/Vesper-Transcript" target="_blank" rel="noopener">GitHub</a>.',
      install_etapes: "Les étapes",
      step_1: "Récupérez le code et ouvrez le dossier dans un terminal.",
      step_2: "Installez les dépendances.",
      step_3: "Lancez l'outil.",
      step_4: "Ouvrez <code>http://localhost:4190</code> dans votre navigateur, collez l'adresse d'une page et lancez la lecture. Pour arrêter l'outil, appuyez sur <code>Ctrl+C</code> dans le terminal.",
      install_p2: "La page ne répond qu'à votre ordinateur (<code>127.0.0.1</code>) : personne d'autre sur le réseau ne peut l'utiliser."
    },
    en: {
      skip_app: "Skip to the transcript",
      skip_docs: "Skip to the content",
      meta_desc: "A web page read by a virtual screen reader, line by line, with the points to check. Open source tool to run on your own computer.",
      kicker: "Screen reader simulator",
      lead: "A page read line by line, the way a screen reader announces it, with the points to check flagged along the way.",
      about_h: "About this tool",
      about_p1: 'Vesper Transcript was built with <a href="' + GUIDEPUP + '" target="_blank" rel="noopener">Guidepup\'s virtual screen reader</a>, an open source library that reads a page\'s accessibility tree and writes the sentences a screen reader would announce.',
      about_p2: "<strong>How it works:</strong> A windowless Chrome loads the page and runs its JavaScript. The virtual reader then goes through it element by element, from start to end. Along the way, the tool flags a few points to check: headings, fields, buttons, links, images, landmarks and tables.",
      limits_btn: "Limits: what this transcript does not replace",
      limits_p1: "<strong>This transcript does not replace a manual screen reader test</strong> and is not meant to replace a human check. It shows what the accessibility tree announces, not the exact voice of VoiceOver, NVDA or JAWS.",
      limits_li1: "The page is read in a single state, with no open menu or modal dialog.",
      limits_li2: "The content of iframes is not read, nor is that of pages behind a login.",
      limits_li3: "The points to check are leads, not compliance verdicts.",
      limits_p2: 'This tool should always be used alongside a guided manual test, ideally led by someone with lived experience, or a <a href="https://vesperlab.dev/en/accessibility-diagnosis/">professional audit</a>.',

      form_label: "Page address",
      form_placeholder: "https://example.org/contact",
      form_help: "Full address, starting with https://. Reading takes 5 to 30 seconds.",
      btn_lire: "Read the page",
      btn_effacer: "Clear",
      result_h: "Result",
      alerts_h: "Points to check",
      copy_h: "Transcript to copy",
      legend_labels: "Labels",
      opt_fr: "French",
      opt_en: "English (raw reader phrases)",
      legend_format: "Format",
      fmt_texte: "Text",
      fmt_markdown: "Markdown",
      fmt_annexe: "Vesper appendix",
      sortie_label: "Content (read-only)",
      btn_copier: "Copy",
      btn_telecharger: "Download",
      footer_1: 'Vesper Transcript, designed by <a href="https://vesperlab.dev/en/" target="_blank" rel="noopener">Vesper Lab</a>',
      footer_2: 'Reading by <a href="' + GUIDEPUP + '" target="_blank" rel="noopener">Guidepup</a>, points to check based on <a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noopener">WCAG 2.2</a>',
      footer_3: "Source code on GitHub",

      err_adresse: "Paste an address first.",
      lecture_en_cours: "Reading in progress, this can take up to 30 seconds…",
      lecture_echec: "The reading failed.",
      lecture_finie: "Reading finished: {lignes} lines, {alertes} point(s) to check.",
      resume: "{lignes} lines read, {alertes} point(s) to check, in {s} s. Address read: {url}",
      aucune_alerte: "No point flagged automatically. This does not mean the page is compliant.",
      ou_page: "Page: ",
      ou_ligne: "Line {n}: ",
      ou_lignes: "Lines {liste}: ",
      voir: "View",
      voir_aria: "View line {n} in the transcript",
      voir_aria_n: "View line {n} in the transcript ({i} of {total})",
      ligne_introuvable: "Line {n} not found in this output.",
      ligne_selectionnee: "Line {n} selected in the transcript.",
      efface: "Field and result cleared. You can paste a new address.",
      copie: "Copied to the clipboard.",
      telecharge: "File downloaded.",

      install_h: "Install and run",
      install_p1: "Transcript runs on your own computer, in your browser. The addresses you read don't go through any Vesper Lab server.",
      install_avant: "Before you start",
      install_chrome: '<a href="https://www.google.com/chrome/" target="_blank" rel="noopener">Google Chrome</a>, installed on your computer.',
      install_node: '<a href="https://nodejs.org/" target="_blank" rel="noopener">Node.js</a>, version 22.22, 24.15 or 26 and later.',
      install_git: 'Git, or the repository downloaded as a ZIP from <a href="https://github.com/VesperLab-A11Y/Vesper-Transcript" target="_blank" rel="noopener">GitHub</a>.',
      install_etapes: "Steps",
      step_1: "Get the code and open the folder in a terminal.",
      step_2: "Install the dependencies.",
      step_3: "Start the tool.",
      step_4: "Open <code>http://localhost:4190</code> in your browser, paste a page address and start the reading. To stop the tool, press <code>Ctrl+C</code> in the terminal.",
      install_p2: "The page only answers your own computer (<code>127.0.0.1</code>): nobody else on the network can use it."
    }
  };

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // Texte d'une clé, avec les {variables} remplacées.
  function t(key, vars) {
    var v = DICT[lang][key];
    if (v == null) v = DICT.fr[key];
    if (v == null) return '';
    if (vars) Object.keys(vars).forEach(function (k) { v = v.split('{' + k + '}').join(vars[k]); });
    return v;
  }

  // Applique la langue à la page : data-i18n (texte), data-i18n-html (HTML maison),
  // data-i18n-attr ("placeholder:clé;content:clé") pour les attributs.
  function apply() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'), function (el) {
      el.innerHTML = t(el.getAttribute('data-i18n-html')); // contenu écrit par nous, jamais de saisie
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (paire) {
        var p = paire.split(':');
        if (p.length === 2) el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    if (window.VesperNav) window.VesperNav.setLang(lang);
    ecouteurs.forEach(function (fn) { fn(lang); });
  }

  function setLang(next) {
    if (!DICT[next]) return;
    lang = next;
    lsSet(LS, next);
    apply();
  }

  // La pastille de langue de l'en-tête : on change la langue sans recharger la page.
  document.addEventListener('vesper-nav:lang', function (e) { e.preventDefault(); setLang(e.detail.lang); });

  window.TrI18n = {
    t: t,
    getLang: function () { return lang; },
    setLang: setLang,
    onChange: function (fn) { ecouteurs.push(fn); }
  };

  // Démarrage : ?lang= prime sur le choix enregistré, puis la langue du navigateur.
  var m = /[?&]lang=(fr|en)\b/.exec(location.search);
  var voulu = (m && m[1]) || lsGet(LS) || ((navigator.language || '').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en');
  setLang(voulu);
})();
