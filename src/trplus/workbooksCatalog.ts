export type TrPlusAgeGroup =
  | '1re année'
  | 'Primaire (2e–6e)'
  | 'Secondaire (1–5)'
  | 'Tous âges (18+)';

export interface WorkbookExercise {
  prompt: string;
  hint?: string;
  choices?: string[];
  answerKey?: string;
}

export interface WorkbookChapter {
  title: string;
  summary: string;
  lessonNote?: string;
  exercises: WorkbookExercise[];
}

export interface DigitalWorkbook {
  id: string;
  title: string;
  ageGroup: TrPlusAgeGroup;
  ageRangeLabel: string;
  subject: string;
  pagesCount: number;
  edition: string;
  description: string;
  chapters: WorkbookChapter[];
}

export interface TrPlusDownloadRecord {
  id: string;
  ownerUid: string;
  workbookId: string;
  title: string;
  ageGroup: TrPlusAgeGroup;
  subject: string;
  format: 'HTML Interactif' | 'Impression PDF';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const TR_PLUS_CATALOG: DigitalWorkbook[] = [
  {
    id: 'wb_grand_universel',
    title: 'Grand cahier numérique ligné — Devoirs, notes et rédaction',
    ageGroup: 'Tous âges (18+)',
    ageRangeLabel: 'Tous niveaux',
    subject: 'Cahier général',
    pagesCount: 120,
    edition: 'Édition tr+ Canada',
    description:
      'Grand cahier numérique normal avec feuilles lignées, fiches de synthèse, résolution de problèmes et pages libres pour tous les cours.',
    chapters: [
      {
        title: 'Section 1 : Planification des devoirs et objectifs',
        summary: 'Organiser les travaux de la semaine et noter les notions prioritaires.',
        lessonNote:
          'Astuce méthode : divise chaque grand devoir en trois étapes simples (comprendre la consigne, rédiger au brouillon, relire avant remise).',
        exercises: [
          {
            prompt: 'Note les matières et travaux prioritaires de cette semaine :',
            hint: 'Indique la matière, la page ou le numéro de devoir et la date limite.',
          },
          {
            prompt: 'Quelles notions ou formules dois-tu réviser avant la prochaine évaluation ?',
          },
          {
            prompt: 'Résumé de lecture ou prise de notes du cours du jour :',
          },
        ],
      },
      {
        title: 'Section 2 : Feuille de calcul et résolution structurée',
        summary: 'Poser les données, la formule et la réponse complète avec unité.',
        lessonNote:
          'Rappel de présentation : écris toujours 1) Ce que je cherche, 2) Mes calculs, 3) Ma phrase réponse.',
        exercises: [
          {
            prompt: 'Données du problème et étape de calcul :',
          },
          {
            prompt: 'Vérification et phrase réponse finale :',
          },
        ],
      },
      {
        title: 'Section 3 : Rédaction longue et développement',
        summary: 'Espace d’écriture étendu avec introduction, développement et conclusion.',
        exercises: [
          {
            prompt: 'Idée principale et plan en trois points :',
          },
          {
            prompt: 'Texte rédigé complet :',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_1re_lecture',
    title: 'Mon grand cahier de lecture et syllabes — 1re année',
    ageGroup: '1re année',
    ageRangeLabel: '6–7 ans',
    subject: 'Français',
    pagesCount: 48,
    edition: 'Édition tr+ Canada',
    description:
      'Apprentissage progressif des sons complexes, décodage de mots courants, écriture guidée et compréhension de courtes histoires.',
    chapters: [
      {
        title: 'Chapitre 1 : Voyelles et consonnes de base',
        summary: 'Reconnaître les syllabes simples et tracer les premiers mots.',
        lessonNote:
          'À retenir : une syllabe se forme souvent avec une consonne suivie d’une voyelle (ma, mi, mo, la, li, lu).',
        exercises: [
          {
            prompt: 'Parmi ces mots, lequel contient la syllabe « ma » ?',
            choices: ['maman', 'soleil', 'tulipe', 'ballon'],
            answerKey: 'maman (syllabe « ma » au début du mot).',
          },
          {
            prompt: 'Écris 3 mots qui commencent par la lettre L.',
            hint: 'Ex. lune, livre, lapin.',
            answerKey: 'Exemples : lune, livre, lapin, lit, loup.',
          },
          {
            prompt: 'Recopie la phrase en respectant la majuscule et le point : « Le chat dort sur le tapis bleu. »',
            answerKey: 'Le chat dort sur le tapis bleu.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Sons « ch », « ou » et « on »',
        summary: 'Combiner les sons fréquents pour lire des phrases complètes.',
        lessonNote:
          'À retenir : c + h fait le son [ch] (chat), o + u fait le son [ou] (loup), o + n fait le son [on] (ballon).',
        exercises: [
          {
            prompt: 'Complète avec « ou » ou « on » : le m__t__n, la p__le, le ball__.',
            answerKey: 'le mouton, la poule, le ballon.',
          },
          {
            prompt: 'Quel mot contient le son « ch » ?',
            choices: ['chemin', 'camion', 'table', 'pomme'],
            answerKey: 'chemin.',
          },
          {
            prompt: 'Invente une courte phrase avec le mot « chien » ou « neige ».',
            answerKey: 'Exemple : Mon chien court dans la neige.',
          },
        ],
      },
      {
        title: 'Chapitre 3 : Compréhension de petite histoire',
        summary: 'Lire un court récit et répondre aux questions qui, quoi et où.',
        lessonNote:
          'Texte : « Ce matin, Sami met sa tuque rouge. Il va glisser sur la colline avec sa sœur. »',
        exercises: [
          {
            prompt: 'De quelle couleur est la tuque de Sami ?',
            choices: ['Rouge', 'Bleue', 'Verte'],
            answerKey: 'Rouge.',
          },
          {
            prompt: 'Où va Sami avec sa sœur ?',
            answerKey: 'Il va glisser sur la colline.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_1re_math',
    title: 'Calcul malin : additions et soustractions jusqu’à 20',
    ageGroup: '1re année',
    ageRangeLabel: '6–7 ans',
    subject: 'Mathématiques',
    pagesCount: 44,
    edition: 'Édition tr+ Canada',
    description:
      'Numératie concrète avec regroupement par dizaines, comparaison, suites logiques et problèmes quotidiens.',
    chapters: [
      {
        title: 'Chapitre 1 : Compter et comparer jusqu’à 20',
        summary: 'Ordonner les nombres et utiliser les symboles <, > et =.',
        lessonNote:
          'À retenir : la bouche du signe (< ou >) s’ouvre toujours vers le plus grand nombre (ex. 14 < 19).',
        exercises: [
          {
            prompt: 'Complète la suite : 8, 9, __, 11, __, 13, __.',
            answerKey: '10, 12, 14.',
          },
          {
            prompt: 'Compare avec <, > ou = : 14 __ 19 ; 12 __ 12 ; 17 __ 15.',
            answerKey: '14 < 19 ; 12 = 12 ; 17 > 15.',
          },
          {
            prompt: 'Quel nombre vient juste avant 20 ?',
            choices: ['18', '19', '21'],
            answerKey: '19.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Additions et paquets de 10',
        summary: 'Utiliser les compléments à 10 pour calculer rapidement.',
        lessonNote:
          'Astuce : 7 + 5 = 7 + 3 + 2 = 10 + 2 = 12.',
        exercises: [
          {
            prompt: 'Calcule : 7 + 5 = __ ; 10 + 6 = __ ; 8 + 4 = __ ; 9 + 6 = __.',
            answerKey: '12 ; 16 ; 12 ; 15.',
          },
          {
            prompt: 'Sarah a 9 billes et en gagne 4. Combien a-t-elle de billes au total ?',
            answerKey: '9 + 4 = 13 billes.',
          },
        ],
      },
      {
        title: 'Chapitre 3 : Soustractions et petits problèmes',
        summary: 'Enlever une quantité et vérifier sa réponse.',
        exercises: [
          {
            prompt: 'Calcule : 14 - 4 = __ ; 18 - 6 = __ ; 15 - 7 = __.',
            answerKey: '10 ; 12 ; 8.',
          },
          {
            prompt: 'Il y a 16 pommes dans un panier. On en mange 5. Combien en reste-t-il ?',
            answerKey: '16 - 5 = 11 pommes.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_1re_sciences',
    title: 'Saisons, météo et animaux du Canada — 1re année',
    ageGroup: '1re année',
    ageRangeLabel: '6–7 ans',
    subject: 'Découverte du monde',
    pagesCount: 34,
    edition: 'Édition tr+ Canada',
    description:
      'Observation des quatre saisons canadiennes, cycle du vivant, animaux nordiques et gestes écologiques.',
    chapters: [
      {
        title: 'Chapitre 1 : Les quatre saisons au Canada',
        summary: 'Associer température, vêtements et transformations de la nature.',
        lessonNote:
          'Les quatre saisons sont le printemps, l’été, l’automne et l’hiver.',
        exercises: [
          {
            prompt: 'À quelle saison les feuilles d’érable deviennent-elles rouges et orange ?',
            choices: ['Printemps', 'Été', 'Automne', 'Hiver'],
            answerKey: 'Automne.',
          },
          {
            prompt: 'Nomme deux vêtements essentiels pour jouer dehors en hiver au Canada.',
            answerKey: 'Exemples : manteau d’hiver, tuque, mitaines, bottes, foulard.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Animaux et environnement',
        summary: 'Découvrir comment les animaux s’adaptent au froid canadien.',
        exercises: [
          {
            prompt: 'Comment certains animaux comme l’ours noir passent-ils l’hiver ?',
            answerKey: 'Ils hibernent (dorment longtemps dans une tanière).',
          },
          {
            prompt: 'Écris un geste simple pour protéger l’eau et les parcs près de ton école.',
            answerKey: 'Exemples : fermer le robinet, jeter ses déchets dans le bac, recycler.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_pri_math34',
    title: 'Fractions, multiplications et géométrie — 3e et 4e année',
    ageGroup: 'Primaire (2e–6e)',
    ageRangeLabel: '8–10 ans',
    subject: 'Mathématiques',
    pagesCount: 56,
    edition: 'Édition tr+ Canada',
    description:
      'Tables de multiplication, divisions, fractions équivalentes sur droite numérique et périmètre/aire des polygones.',
    chapters: [
      {
        title: 'Chapitre 1 : Multiplications et divisions',
        summary: 'Stratégies de calcul mental et problèmes à deux étapes.',
        lessonNote:
          'À retenir : la division est l’opération inverse de la multiplication (si 7 × 8 = 56, alors 56 ÷ 8 = 7).',
        exercises: [
          {
            prompt: 'Calcule : 7 × 8 = __ ; 9 × 6 = __ ; 72 ÷ 8 = __ ; 63 ÷ 9 = __.',
            answerKey: '56 ; 54 ; 9 ; 7.',
          },
          {
            prompt: 'Une boîte contient 12 crayons. Combien de crayons y a-t-il dans 6 boîtes ?',
            answerKey: '12 × 6 = 72 crayons.',
          },
          {
            prompt: 'Un enseignant partage équitablement 48 cahiers entre 8 élèves. Combien chacun en reçoit-il ?',
            answerKey: '48 ÷ 8 = 6 cahiers par élève.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Fractions et droites numériques',
        summary: 'Représenter 1/2, 1/4, 3/4 et trouver des fractions équivalentes.',
        lessonNote:
          'Pour obtenir une fraction équivalente, multiplie le numérateur et le dénominateur par le même nombre.',
        exercises: [
          {
            prompt: 'Quelle fraction est équivalente à 1/2 ?',
            choices: ['2/3', '3/6', '3/5', '4/6'],
            answerKey: '3/6.',
          },
          {
            prompt: 'Trouve deux autres fractions équivalentes à 1/2 et explique pourquoi.',
            answerKey: 'Exemples : 2/4, 4/8, 5/10 (le numérateur vaut la moitié du dénominateur).',
          },
        ],
      },
      {
        title: 'Chapitre 3 : Périmètre et géométrie',
        summary: 'Mesurer le contour des polygones réguliers et rectangles.',
        exercises: [
          {
            prompt: 'Un terrain rectangulaire mesure 14 m sur 9 m. Quel est son périmètre ?',
            answerKey: '14 + 9 + 14 + 9 = 46 m.',
          },
          {
            prompt: 'Combien mesure chaque côté d’un carré dont le périmètre est 36 cm ?',
            answerKey: '36 ÷ 4 = 9 cm.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_pri_fr45',
    title: 'Orthographe, conjugaison et rédaction — 4e et 5e année',
    ageGroup: 'Primaire (2e–6e)',
    ageRangeLabel: '9–11 ans',
    subject: 'Français',
    pagesCount: 58,
    edition: 'Édition tr+ Canada',
    description:
      'Accords dans le groupe du nom, homophones grammaticaux, temps de verbes et écriture de paragraphes.',
    chapters: [
      {
        title: 'Chapitre 1 : Homophones grammaticaux',
        summary: 'Distinguer a/à, et/est, son/sont, ces/ses grâce au remplacement.',
        lessonNote:
          'Astuce : remplace « a » par « avait » et « est » par « était ». Si la phrase a du sens, il n’y a pas d’accent.',
        exercises: [
          {
            prompt: 'Complète : Il __ (a/à) rangé __ (ces/ses) cahiers avant d’aller __ (a/à) l’école.',
            answerKey: 'Il a rangé ses cahiers avant d’aller à l’école.',
          },
          {
            prompt: 'Choisis la bonne graphie : « Les élèves ___ prêts pour la sortie. »',
            choices: ['son', 'sont'],
            answerKey: 'sont (verbe être au présent : étaient).',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Accords et conjugaison',
        summary: 'Accorder le déterminant, le nom, l’adjectif et le verbe au passé composé.',
        exercises: [
          {
            prompt: 'Accorde les adjectifs : « Des feuilles (vert) et de (grand) fleurs (blanc). »',
            answerKey: 'Des feuilles vertes et de grandes fleurs blanches.',
          },
          {
            prompt: 'Conjugue au passé composé : « Les élèves (terminer) leur projet de sciences. »',
            answerKey: 'Les élèves ont terminé leur projet de sciences.',
          },
        ],
      },
      {
        title: 'Chapitre 3 : Rédiger un court récit structuré',
        summary: 'Écrire un paragraphe avec début, péripétie et fin claire.',
        exercises: [
          {
            prompt: 'Rédige un texte de 5 à 7 phrases racontant une journée d’hiver mémorable au Canada.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_pri_sci56',
    title: 'Sciences, énergie et écosystèmes — 5e et 6e année',
    ageGroup: 'Primaire (2e–6e)',
    ageRangeLabel: '10–12 ans',
    subject: 'Sciences et technologie',
    pagesCount: 46,
    edition: 'Édition tr+ Canada',
    description:
      'Démarche expérimentale, hydroélectricité canadienne, états de la matière et biodiversité boréale.',
    chapters: [
      {
        title: 'Chapitre 1 : Transformation de l’énergie',
        summary: 'Comprendre l’énergie hydraulique, solaire et éolienne au Canada.',
        lessonNote:
          'L’énergie ne se crée pas à partir de rien : elle se transforme (énergie mécanique de l’eau → énergie électrique).',
        exercises: [
          {
            prompt: 'Explique comment l’eau d’un barrage produit de l’électricité.',
            answerKey: 'L’eau qui chute fait tourner une turbine reliée à un alternateur qui produit du courant électrique.',
          },
          {
            prompt: 'Cite deux sources d’énergie renouvelable utilisées au Canada.',
            answerKey: 'Hydroélectricité, énergie éolienne, énergie solaire, biomasse.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Mélanges et matière',
        summary: 'Distinguer mélanges homogènes, hétérogènes et changements d’état.',
        exercises: [
          {
            prompt: 'Un verre d’eau sucrée (sucre dissous) est un mélange :',
            choices: ['Homogène', 'Hétérogène'],
            answerKey: 'Homogène (on ne distingue plus les constituants à l’œil nu).',
          },
          {
            prompt: 'Cite deux différences entre un mélange homogène et un mélange hétérogène.',
            answerKey: 'Homogène : une seule phase visible; hétérogène : au moins deux constituants visibles (ex. eau et sable).',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_pri_eng',
    title: 'English Starter Workbook — Primaire (2e à 6e année)',
    ageGroup: 'Primaire (2e–6e)',
    ageRangeLabel: '7–12 ans',
    subject: 'Anglais langue seconde',
    pagesCount: 42,
    edition: 'Édition tr+ Canada',
    description:
      'Vocabulaire quotidien, présent simple, dialogues guidés et compréhension de lecture.',
    chapters: [
      {
        title: 'Chapter 1: School & Everyday Vocabulary',
        summary: 'Use to be, to have, and present simple verbs clearly.',
        lessonNote:
          'Remember: add -s at the end of verbs with he / she / it in the simple present (e.g. She likes reading).',
        exercises: [
          {
            prompt: 'Translate into English: « J’ai un cahier bleu et deux crayons. »',
            answerKey: 'I have a blue notebook and two pencils.',
          },
          {
            prompt: 'Complete: My sister ___ reading books in the evening.',
            choices: ['like', 'likes', 'liking'],
            answerKey: 'likes.',
          },
        ],
      },
      {
        title: 'Chapter 2: Asking Questions & Short Paragraph',
        summary: 'Form simple questions with Do/Does and write about your favourite hobby.',
        exercises: [
          {
            prompt: 'Put in order: you / do / play / hockey / winter / in / ?',
            answerKey: 'Do you play hockey in winter?',
          },
          {
            prompt: 'Write 4 short sentences in English describing your favourite season or sport.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_sec_alg12',
    title: 'Algèbre, proportions et géométrie — Secondaire 1 & 2',
    ageGroup: 'Secondaire (1–5)',
    ageRangeLabel: '12–14 ans',
    subject: 'Mathématiques',
    pagesCount: 72,
    edition: 'Édition tr+ Canada',
    description:
      'Expressions algébriques, résolution d’équations du premier degré, pourcentages, proportions et aires.',
    chapters: [
      {
        title: 'Chapitre 1 : Équations du premier degré',
        summary: 'Isoler la variable x par opérations inverses et vérifier la solution.',
        lessonNote:
          'Méthode : regroupe les termes en x d’un côté et les constantes de l’autre, puis divise par le coefficient de x.',
        exercises: [
          {
            prompt: 'Résous : 4x - 7 = 21',
            answerKey: '4x = 28 → x = 7.',
          },
          {
            prompt: 'Résous : 3(x + 2) = 2x + 15',
            answerKey: '3x + 6 = 2x + 15 → x = 9.',
          },
          {
            prompt: 'Quelle valeur de x vérifie 5x + 10 = 35 ?',
            choices: ['x = 3', 'x = 5', 'x = 7', 'x = 9'],
            answerKey: 'x = 5.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Proportions et pourcentages',
        summary: 'Calculer rabais, taxes et taux unitaires.',
        exercises: [
          {
            prompt: 'Un manteau à 120 $ bénéficie d’un rabais de 25 % avant taxes. Quel est le prix réduit ?',
            answerKey: '120 × 0,75 = 90 $.',
          },
          {
            prompt: 'Un automobiliste parcourt 270 km en 3 heures. Combien de kilomètres parcourt-il en 5 heures à la même vitesse ?',
            answerKey: 'Vitesse = 90 km/h → 90 × 5 = 450 km.',
          },
        ],
      },
      {
        title: 'Chapitre 3 : Aire des figures planes',
        summary: 'Triangles, trapèzes, losanges et disques.',
        exercises: [
          {
            prompt: 'Calcule l’aire d’un trapèze de grande base 12 cm, petite base 8 cm et hauteur 5 cm.',
            answerKey: 'A = ((12 + 8) × 5) / 2 = 50 cm².',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_sec_cst34',
    title: 'Fonctions, systèmes et trigonométrie — Sec. 3 & 4',
    ageGroup: 'Secondaire (1–5)',
    ageRangeLabel: '14–16 ans',
    subject: 'Mathématiques',
    pagesCount: 84,
    edition: 'Édition tr+ Canada',
    description:
      'Taux de variation, systèmes d’équations linéaires, trigonométrie du triangle rectangle et statistiques.',
    chapters: [
      {
        title: 'Chapitre 1 : Droites et systèmes d’équations',
        summary: 'Méthodes de comparaison et substitution pour trouver le point d’intersection.',
        lessonNote:
          'Pour résoudre y = ax + b et y = cx + d par comparaison, pose ax + b = cx + d.',
        exercises: [
          {
            prompt: 'Trouve le point d’intersection de y = 2x + 3 et y = -x + 9.',
            answerKey: '2x + 3 = -x + 9 → 3x = 6 → x = 2 ; y = 7. Point (2, 7).',
          },
          {
            prompt: 'Quel est le taux de variation de la droite passant par A(1, 4) et B(5, 16) ?',
            choices: ['2', '3', '4', '12'],
            answerKey: '(16 - 4) / (5 - 1) = 12 / 4 = 3.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Trigonométrie du triangle rectangle',
        summary: 'Utiliser sin, cos et tan (SOH CAH TOA).',
        exercises: [
          {
            prompt: 'Dans un triangle rectangle, un angle aigu mesure 35° et l’hypoténuse vaut 12 cm. Calcule le côté opposé.',
            answerKey: 'côté opposé = 12 × sin(35°) ≈ 6,88 cm.',
          },
          {
            prompt: 'Un triangle rectangle a des cathètes de 6 cm et 8 cm. Calcule son hypoténuse.',
            answerKey: '√(6² + 8²) = √100 = 10 cm.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_sec_fr35',
    title: 'Texte argumentatif et dissertation — Secondaire 3 à 5',
    ageGroup: 'Secondaire (1–5)',
    ageRangeLabel: '14–17 ans',
    subject: 'Français',
    pagesCount: 66,
    edition: 'Édition tr+ Canada',
    description:
      'Construction de thèse, procédés justificatifs, réfutation structurée et préparation aux épreuves ministérielles.',
    chapters: [
      {
        title: 'Chapitre 1 : Introduction et séquence argumentative',
        summary: 'Maîtriser le sujet amené, le sujet posé, la thèse et le sujet divisé.',
        lessonNote:
          'Une bonne thèse prend position de manière claire et nuancée sans employer « je pense que » à outrance.',
        exercises: [
          {
            prompt: 'Rédige une thèse nuancée sur l’intégration des cahiers et tablettes numériques à l’école secondaire.',
          },
          {
            prompt: 'Quel procédé consiste à s’appuyer sur des chiffres ou une étude vérifiable ?',
            choices: ['Argument par l’exemple', 'Argument statistique / factuel', 'Réfutation directe'],
            answerKey: 'Argument statistique / factuel.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Paragraphe de réfutation',
        summary: 'Concéder un point à l’adversaire puis démontrer la limite de son argument.',
        exercises: [
          {
            prompt: 'Rédige un paragraphe complet de réfutation d’environ 120 mots sur un enjeu scolaire ou environnemental.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_sec_hist',
    title: 'Histoire du Canada et citoyenneté — Secondaire 3 & 4',
    ageGroup: 'Secondaire (1–5)',
    ageRangeLabel: '14–16 ans',
    subject: 'Histoire et citoyenneté',
    pagesCount: 60,
    edition: 'Édition tr+ Canada',
    description:
      'Confédération de 1867, industrialisation, droits et libertés et fonctionnement des paliers de gouvernement.',
    chapters: [
      {
        title: 'Chapitre 1 : La Confédération canadienne (1867)',
        summary: 'Comprendre les causes politiques, économiques et militaires de l’union de 1867.',
        lessonNote:
          'En 1867, l’Acte de l’Amérique du Nord britannique unit quatre provinces : Québec, Ontario, Nouveau-Brunswick et Nouvelle-Écosse.',
        exercises: [
          {
            prompt: 'Nomme deux compétences exclusives aux provinces selon la Constitution canadienne.',
            answerKey: 'Éducation, santé, municipalités, administration de la justice provinciale.',
          },
          {
            prompt: 'Quelle province ne faisait PAS partie des quatre provinces fondatrices en 1867 ?',
            choices: ['Nouveau-Brunswick', 'Colombie-Britannique', 'Nouvelle-Écosse', 'Ontario'],
            answerKey: 'Colombie-Britannique (entrée en 1871).',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Industrialisation et développement de l’Ouest',
        summary: 'Politique nationale, chemin de fer transcontinental et urbanisation.',
        exercises: [
          {
            prompt: 'Explique le rôle du chemin de fer transcontinental dans l’expansion économique du Canada.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_sec_phy45',
    title: 'Physique, chimie et optique — Secondaire 4 & 5',
    ageGroup: 'Secondaire (1–5)',
    ageRangeLabel: '15–17 ans',
    subject: 'Sciences',
    pagesCount: 74,
    edition: 'Édition tr+ Canada',
    description:
      'Lois de Newton, stœchiométrie, circuits électriques, échelle de pH et optique géométrique.',
    chapters: [
      {
        title: 'Chapitre 1 : Électricité et loi d’Ohm',
        summary: 'Calculer U, R, I et la puissance électrique P = U·I.',
        lessonNote:
          'Formules clés : U = R × I (en volts, ohms, ampères) et P = U × I (en watts).',
        exercises: [
          {
            prompt: 'Un circuit sous 12 V traverse une résistance de 4 Ω. Calcule l’intensité du courant.',
            answerKey: 'I = U / R = 12 / 4 = 3 A.',
          },
          {
            prompt: 'Quelle est la puissance dissipée dans l’exercice précédent ?',
            choices: ['3 W', '16 W', '36 W', '48 W'],
            answerKey: 'P = 12 × 3 = 36 W.',
          },
        ],
      },
      {
        title: 'Chapitre 2 : Réactions chimiques et mécanique',
        summary: 'Conservation de la masse et deuxième loi de Newton (F = m·a).',
        exercises: [
          {
            prompt: 'Équilibre l’équation chimique : Fe + O2 → Fe2O3.',
            answerKey: '4 Fe + 3 O2 → 2 Fe2O3.',
          },
          {
            prompt: 'Une force résultante de 30 N agit sur un chariot de 6 kg. Calcule son accélération.',
            answerKey: 'a = F / m = 30 / 6 = 5 m/s².',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_all_frpro',
    title: 'Français professionnel, grammaire et rédaction claire',
    ageGroup: 'Tous âges (18+)',
    ageRangeLabel: 'Tous âges · 18+',
    subject: 'Français & Communication',
    pagesCount: 54,
    edition: 'Édition tr+ Canada',
    description:
      'Perfectionnement accessible à tous âges : syntaxe claire, accords complexes, courriels et synthèses.',
    chapters: [
      {
        title: 'Chapitre 1 : Accords complexes et clarté',
        summary: 'Éviter les pléonasmes et maîtriser les participes passés.',
        exercises: [
          {
            prompt: 'Corrige : « Les documents que j’ai préparé vous ont étés envoyés ce matin. »',
            answerKey: 'Les documents que j’ai préparés vous ont été envoyés ce matin.',
          },
          {
            prompt: 'Rédige un courriel professionnel de demande de rendez-vous en 5 phrases claires.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_all_fin',
    title: 'Mathématiques pratiques et finances personnelles au Canada',
    ageGroup: 'Tous âges (18+)',
    ageRangeLabel: 'Tous âges · 18+',
    subject: 'Mathématiques pratiques',
    pagesCount: 52,
    edition: 'Édition tr+ Canada',
    description:
      'Calcul de budget, intérêts composés, CELI/REER, TPS/TVQ/TVH et comparaison de taux.',
    chapters: [
      {
        title: 'Chapitre 1 : Budget, taxes et intérêts composés',
        summary: 'Maîtriser les pourcentages appliqués à la vie quotidienne au Canada.',
        lessonNote:
          'Formule des intérêts composés : Valeur finale = Capital × (1 + taux)^années.',
        exercises: [
          {
            prompt: 'Un placement de 2 000 $ rapporte 5 % par an composé annuellement. Quelle est sa valeur après 3 ans ?',
            answerKey: '2 000 × (1,05)³ = 2 315,25 $.',
          },
          {
            prompt: 'Calcule le total taxes incluses (14,975 %) d’un achat de 85,00 $.',
            answerKey: '85,00 × 1,14975 = 97,73 $.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_all_bilingue',
    title: 'Cahier bilingue Français–Anglais : conversation et écrit',
    ageGroup: 'Tous âges (18+)',
    ageRangeLabel: 'Tous âges · 18+',
    subject: 'Langues',
    pagesCount: 56,
    edition: 'Édition tr+ Canada',
    description:
      'Situations concrètes au Canada (travail, services, voyages), faux amis et expression idiomatique.',
    chapters: [
      {
        title: 'Chapitre 1 : Faux amis et formules utiles',
        summary: 'Éviter les confusions courantes entre le français et l’anglais.',
        exercises: [
          {
            prompt: 'Corrige l’erreur : « Je vais à la librairie pour emprunter un roman gratuit. »',
            answerKey: 'À la bibliothèque (library) pour emprunter ; la librairie (bookstore) sert à acheter.',
          },
          {
            prompt: 'Rédige 4 questions polies en anglais pour un entretien ou un service à la clientèle.',
          },
        ],
      },
    ],
  },
  {
    id: 'wb_all_num',
    title: 'Culture numérique, logique et sécurité en ligne',
    ageGroup: 'Tous âges (18+)',
    ageRangeLabel: 'Tous âges · 18+',
    subject: 'Numérique & Logique',
    pagesCount: 44,
    edition: 'Édition tr+ Canada',
    description:
      'Raisonnement logique, hygiène des mots de passe, repérage d’hameçonnage et protection des données.',
    chapters: [
      {
        title: 'Chapitre 1 : Protection des comptes',
        summary: 'Identifier un message frauduleux et sécuriser ses accès personnels.',
        exercises: [
          {
            prompt: 'Cite trois indices permettant d’identifier un courriel d’hameçonnage.',
            answerKey: 'Urgence artificielle, adresse d’expéditeur suspecte, lien vers un domaine inhabituel, demande de mot de passe.',
          },
          {
            prompt: 'Pourquoi une phrase secrète longue est-elle plus sûre qu’un mot court complexe ?',
          },
        ],
      },
    ],
  },
];

export function exerciseStorageKey(chapterIdx: number, exerciseIdx: number): string {
  return `c${chapterIdx}_e${exerciseIdx}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildDownloadableWorkbookHtml(
  workbook: DigitalWorkbook,
  accountLabel: string,
  answersMap: Record<string, string> = {},
  freeNotes = '',
): string {
  const chaptersMarkup = workbook.chapters
    .map(
      (ch, cIdx) => `
      <section class="chapter">
        <h2>${escapeHtml(ch.title)}</h2>
        <p class="summary">${escapeHtml(ch.summary)}</p>
        ${
          ch.lessonNote
            ? `<div class="lesson-box"><strong>À retenir :</strong> ${escapeHtml(ch.lessonNote)}</div>`
            : ''
        }
        <ol class="exercises">
          ${ch.exercises
            .map((ex, eIdx) => {
              const savedAnswer = answersMap[exerciseStorageKey(cIdx, eIdx)] || '';
              return `
            <li>
              <p class="prompt">${escapeHtml(ex.prompt)}</p>
              ${ex.hint ? `<p class="hint">Indice : ${escapeHtml(ex.hint)}</p>` : ''}
              ${
                ex.choices && ex.choices.length > 0
                  ? `<p class="choices">Choix : ${ex.choices.map((c) => escapeHtml(c)).join(' · ')}</p>`
                  : ''
              }
              ${
                savedAnswer
                  ? `<div class="saved-answer">${escapeHtml(savedAnswer).replace(/\n/g, '<br/>')}</div>`
                  : `<div class="answer-lines" aria-label="Zone de réponse">
                      <div class="line"></div>
                      <div class="line"></div>
                      <div class="line"></div>
                    </div>`
              }
              ${
                ex.answerKey
                  ? `<details class="corrige no-print"><summary>Voir le corrigé</summary><p>${escapeHtml(ex.answerKey)}</p></details>`
                  : ''
              }
            </li>
          `;
            })
            .join('')}
        </ol>
      </section>
    `,
    )
    .join('');

  const notesMarkup = `
    <section class="chapter">
      <h2>Feuille lignée libre — Notes et brouillon</h2>
      <p class="summary">Espace personnel de prise de notes, calculs et résumés.</p>
      ${
        freeNotes.trim()
          ? `<div class="saved-answer">${escapeHtml(freeNotes).replace(/\n/g, '<br/>')}</div>`
          : `<div class="answer-lines">
              <div class="line"></div><div class="line"></div><div class="line"></div>
              <div class="line"></div><div class="line"></div><div class="line"></div>
              <div class="line"></div><div class="line"></div><div class="line"></div>
            </div>`
      }
    </section>
  `;

  return `<!doctype html>
<html lang="fr-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(workbook.title)} — tr+</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px 20px; line-height: 1.65; }
    .sheet { max-width: 860px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 48px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #0f172a; padding-bottom: 20px; margin-bottom: 28px; }
    .brand { font-size: 20px; font-weight: 800; color: #1d4ed8; letter-spacing: -0.02em; }
    .meta { font-size: 12px; color: #475569; margin-top: 6px; }
    h1 { font-size: 26px; margin: 8px 0 6px; line-height: 1.25; }
    .desc { color: #334155; font-size: 15px; margin: 0 0 24px; }
    .chapter { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e2e8f0; }
    .chapter h2 { font-size: 19px; margin: 0 0 6px; color: #0f172a; }
    .summary { font-size: 13px; color: #475569; margin: 0 0 14px; }
    .lesson-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #1e293b; margin-bottom: 18px; }
    .exercises { padding-left: 20px; margin: 0; }
    .exercises li { margin-bottom: 24px; }
    .prompt { font-weight: 600; font-size: 15px; margin: 0 0 4px; }
    .hint, .choices { font-size: 13px; color: #475569; margin: 0 0 8px; }
    .answer-lines { margin-top: 8px; }
    .line { height: 28px; border-bottom: 1px dashed #cbd5e1; }
    .saved-answer { margin-top: 8px; padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; color: #0f172a; }
    .corrige { margin-top: 8px; font-size: 13px; color: #1e40af; }
    .corrige summary { cursor: pointer; font-weight: 600; }
    .print-btn { background: #1d4ed8; color: #ffffff; border: none; padding: 10px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; padding: 0; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <article class="sheet">
    <header class="top">
      <div>
        <div class="brand">tr+ Grand cahier numérique</div>
        <h1>${escapeHtml(workbook.title)}</h1>
        <div class="meta">${escapeHtml(workbook.ageGroup)} (${escapeHtml(workbook.ageRangeLabel)}) · ${escapeHtml(workbook.subject)} · ${workbook.pagesCount} pages · ${escapeHtml(workbook.edition)}</div>
        <div class="meta">Compte titulaire : ${escapeHtml(accountLabel)}</div>
      </div>
      <button class="print-btn no-print" onclick="window.print()">Imprimer / PDF</button>
    </header>
    <p class="desc">${escapeHtml(workbook.description)}</p>
    ${chaptersMarkup}
    ${notesMarkup}
  </article>
</body>
</html>`;
}

export function triggerWorkbookFileDownload(
  workbook: DigitalWorkbook,
  accountLabel: string,
  answersMap: Record<string, string> = {},
  freeNotes = '',
): void {
  const html = buildDownloadableWorkbookHtml(workbook, accountLabel, answersMap, freeNotes);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${workbook.id}_grand_cahier_tr_plus.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
