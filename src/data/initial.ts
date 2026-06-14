import type { AppDB } from '../types';

// ─── Phases ────────────────────────────────────────────────────────────────────

export const INIT_PHASES: AppDB['phases'] = {
  '1': {
    id: 1, name: 'Algorithmes – QCM', type: 'qcm', icon: '🧠', color: '#00d4ff',
    exercises: [
      {
        id: 'p1q1',
        question: "Qu'est-ce qu'un algorithme ?",
        options: [
          'Un programme Python',
          'Une suite finie d\'instructions pour résoudre un problème',
          'Un type de données complexe',
          'Un compilateur de code',
        ],
        correct: 1,
        explanation: "Un algorithme est une suite finie et ordonnée d'instructions permettant de résoudre un problème. Il est totalement indépendant du langage de programmation utilisé.",
      },
      {
        id: 'p1q2',
        question: 'Quelle structure suit le principe LIFO (Dernier entré, Premier sorti) ?',
        options: ['File (Queue)', 'Tableau trié', 'Pile (Stack)', 'Arbre binaire'],
        correct: 2,
        explanation: "La Pile (Stack) fonctionne selon le principe LIFO : Last In, First Out. Imaginez une pile d'assiettes – vous posez et reprenez toujours par le dessus.",
      },
      {
        id: 'p1q3',
        question: 'Quelle est la complexité du QuickSort en moyenne ?',
        options: ['O(1)', 'O(n log n)', 'O(n²)', 'O(log n)'],
        correct: 1,
        explanation: 'QuickSort a une complexité moyenne de O(n log n), ce qui en fait l\'un des algorithmes de tri les plus efficaces. Dans le pire cas (liste déjà triée), il atteint O(n²).',
      },
    ],
  },

  '2': {
    id: 2, name: "Écriture d'Algorithmes", type: 'algorithm', icon: '✏️', color: '#a855f7',
    exercises: [
      {
        id: 'p2a1',
        question: "Écrivez un algorithme qui calcule la factorielle d'un entier n (n!).\nRappel : n! = 1 × 2 × 3 × ... × n (ex: 5! = 120)",
        hint: 'Initialisez une variable résultat à 1, puis multipliez-la par chaque entier de 1 à n avec une boucle POUR.',
        correctAnswer: `ALGORITHME Factorielle(n)
VARIABLES
  resultat : entier
  i : entier
DEBUT
  resultat ← 1
  POUR i DE 1 À n FAIRE
    resultat ← resultat × i
  FIN POUR
  RETOURNER resultat
FIN`,
      },
    ],
  },

  '3': {
    id: 3, name: 'Algorithmes Avancés', type: 'algorithm', icon: '⚙️', color: '#f59e0b',
    exercises: [
      {
        id: 'p3a1',
        question: "Écrivez l'algorithme de la recherche binaire (dichotomique) dans un tableau trié.\nRetournez l'indice de l'élément cible, ou -1 s'il est absent.",
        hint: "Comparez la cible avec l'élément du milieu. Réduisez de moitié l'espace de recherche à chaque itération.",
        correctAnswer: `ALGORITHME RechercheBinaire(tableau, cible)
VARIABLES
  gauche, droite, milieu : entiers
DEBUT
  gauche ← 0
  droite ← longueur(tableau) - 1
  TANT QUE gauche ≤ droite FAIRE
    milieu ← (gauche + droite) ÷ 2
    SI tableau[milieu] = cible ALORS
      RETOURNER milieu
    SINON SI tableau[milieu] < cible ALORS
      gauche ← milieu + 1
    SINON
      droite ← milieu - 1
    FIN SI
  FIN TANT QUE
  RETOURNER -1
FIN`,
      },
    ],
  },

  '4': {
    id: 4, name: 'Python – QCM', type: 'qcm', icon: '🐍', color: '#10b981',
    exercises: [
      {
        id: 'p4q1',
        question: 'Comment créer une copie inversée d\'une liste my_list en Python ?',
        options: ['my_list.reverse()', 'reversed(my_list)', 'my_list[::-1]', 'my_list.sort(reverse=True)'],
        correct: 2,
        explanation: "my_list[::-1] crée une NOUVELLE liste inversée. .reverse() inverse en place (modifie l'originale). reversed() retourne un itérateur, pas une liste directement.",
      },
      {
        id: 'p4q2',
        question: "Que retourne '5' + '3' en Python ?",
        options: ['8', "'8'", '53', "'53'"],
        correct: 3,
        explanation: "En Python, + sur des chaînes de caractères fait de la concaténation, pas de l'addition. '5' + '3' donne '53'. Pour additionner, il faut convertir : int('5') + int('3').",
      },
      {
        id: 'p4q3',
        question: 'Quel est le résultat de print(2**10) ?',
        options: ['20', '210', '1024', '512'],
        correct: 2,
        explanation: "** est l'opérateur de puissance en Python. 2**10 = 2¹⁰ = 1024. C'est plus lisible que math.pow(2,10).",
      },
    ],
  },

  '5': {
    id: 5, name: 'Python Facile', type: 'coding', icon: '💻', color: '#3b82f6',
    exercises: [
      {
        id: 'p5c1',
        question: "Écrivez un programme Python qui :\n1️⃣ Demande un nombre à l'utilisateur\n2️⃣ Affiche si ce nombre est pair ou impair\n\nExemple attendu :\nEntrez un nombre: 4\n4 est pair",
        hint: "Utilisez input() pour lire, int() pour convertir, et l'opérateur % (modulo) pour vérifier la parité.",
        example: 'Entrez un nombre: 7\n7 est impair',
      },
    ],
  },

  '6': {
    id: 6, name: 'Python Avancé', type: 'coding', icon: '🚀', color: '#ef4444',
    exercises: [
      {
        id: 'p6c1',
        question: "Écrivez une fonction Python est_palindrome(mot) qui retourne True si le mot est un palindrome, False sinon.\nUn palindrome se lit pareil dans les deux sens.\nExemples : 'radar', 'niveau', 'kayak'",
        hint: "Comparez le mot avec son inverse. Pour inverser une chaîne en Python : mot[::-1]",
        example: "est_palindrome('radar') → True\nest_palindrome('python') → False\nest_palindrome('niveau') → True",
      },
    ],
  },

  '7': {
    id: 7, name: 'Projets Guidés', type: 'project', icon: '🎯', color: '#f97316',
    projects: [
      {
        id: 'proj1',
        name: '🧮 Calculatrice Interactive',
        description: 'Créez une calculatrice complète en Python avec gestion des erreurs.',
        difficulty: 2,
        steps: [
          {
            step: 1,
            title: 'Les 4 opérations de base',
            description: 'Créez 4 fonctions : additionner(a,b), soustraire(a,b), multiplier(a,b), diviser(a,b). Chacune prend 2 paramètres et retourne le résultat.',
            code_example: 'def additionner(a, b):\n    return a + b\n\ndef soustraire(a, b):\n    return a - b\n\n# À vous de créer multiplier et diviser !',
          },
          {
            step: 2,
            title: 'Gérer la division par zéro',
            description: "Modifiez diviser(a,b) pour qu'elle retourne le message 'Erreur : division par zéro' si b vaut 0.",
            code_example: "def diviser(a, b):\n    if b == 0:\n        return 'Erreur : division par zéro'\n    return a / b",
          },
          {
            step: 3,
            title: 'Créer le menu principal',
            description: "Créez une fonction afficher_menu() qui affiche les options disponibles à l'écran.",
            code_example: "def afficher_menu():\n    print('\\n=== CALCULATRICE ===')\n    print('1. Addition')\n    print('2. Soustraction')\n    print('3. Multiplication')\n    print('4. Division')\n    print('5. Quitter')",
          },
          {
            step: 4,
            title: "Lire les entrées utilisateur",
            description: "Créez lire_nombres() qui demande deux nombres à l'utilisateur et retourne le tuple (a, b).",
            code_example: "def lire_nombres():\n    a = float(input('Premier nombre : '))\n    b = float(input('Deuxième nombre : '))\n    return a, b",
          },
          {
            step: 5,
            title: 'Assembler le programme complet',
            description: "Créez une boucle while True qui affiche le menu, lit le choix, lit les nombres, appelle la bonne fonction et affiche le résultat. Quittez si choix == '5'.",
            code_example: "while True:\n    afficher_menu()\n    choix = input('\\nVotre choix : ')\n    if choix == '5':\n        print('Au revoir !')\n        break\n    a, b = lire_nombres()\n    if choix == '1':\n        print(f'Résultat : {additionner(a, b)}')\n    # Ajoutez les autres cas...",
          },
        ],
      },
      {
        id: 'proj2',
        name: '🎲 Jeu de Devinette',
        description: "L'ordinateur choisit un nombre secret entre 1 et 100. Devinez-le en un minimum de tentatives !",
        difficulty: 2,
        steps: [
          {
            step: 1,
            title: 'Générer le nombre secret',
            description: 'Importez le module random et générez un nombre entier entre 1 et 100 avec random.randint().',
            code_example: "import random\nnombre_secret = random.randint(1, 100)\nprint('Le nombre a été choisi, bonne chance !')",
          },
          {
            step: 2,
            title: 'Demander la première devinette',
            description: "Utilisez input() pour récupérer la devinette et int() pour la convertir en entier.",
            code_example: "devinette = int(input('Devinez un nombre entre 1 et 100 : '))",
          },
          {
            step: 3,
            title: 'Donner des indices au joueur',
            description: 'Comparez la devinette au nombre secret et affichez le bon message.',
            code_example: "if devinette > nombre_secret:\n    print('⬇ Trop grand !')\nelif devinette < nombre_secret:\n    print('⬆ Trop petit !')\nelse:\n    print('🎉 Bravo ! Vous avez trouvé !')",
          },
          {
            step: 4,
            title: 'Compter les tentatives',
            description: "Ajoutez une variable tentatives=0, incrémentez-la à chaque essai, affichez le total à la fin.",
            code_example: "tentatives = 0\n# Avant chaque saisie :\ntentatives += 1\n# À la fin :\nprint(f'Trouvé en {tentatives} tentatives !')",
          },
          {
            step: 5,
            title: 'Ajouter la boucle de jeu + score',
            description: 'Enveloppez tout dans while et calculez un score basé sur le nombre de tentatives.',
            code_example: "while devinette != nombre_secret:\n    devinette = int(input('Réessayez : '))\n    tentatives += 1\n    if devinette > nombre_secret: print('Trop grand !')\n    elif devinette < nombre_secret: print('Trop petit !')\n\nscore = max(100 - (tentatives-1)*10, 10)\nprint(f'Score final : {score}/100')",
          },
        ],
      },
    ],
  },
};

// ─── Initial database ─────────────────────────────────────────────────────────

export const INIT_DB: AppDB = {
  teachers: [
    { email: 'israe04.business@gmail.com', password: 'israe2026', name: 'Israe' },
  ],
  students: [
    { username: 'salma', password: 'salma123', name: 'salma berada' },
    { username: 'omar',  password: 'omar123',  name: 'Omar Benali'  },
  ],
  phases: INIT_PHASES,
  wallOfFame: [],
  notifications: {
    salma: [{ id: 1, msg: 'Bienvenue sur CodeQuest ! Commence par la Phase 1 🚀', date: new Date().toISOString(), read: false }],
    omar:  [{ id: 1, msg: 'Bienvenue Omar ! Ton aventure commence ici 🎯',        date: new Date().toISOString(), read: false }],
  },
  battleRooms: {},
  progress: {
    salma: {
      xp: 160, streak: 3,
      lastLogin: new Date(Date.now() - 90_000_000).toISOString(),
      trophies: ['first_phase', 'xp_100'],
      phases: { '1': { completed: true, score: 100, answers: {} } },
    },
    omar: {
      xp: 80, streak: 1,
      lastLogin: new Date().toISOString(),
      trophies: [],
      phases: { '1': { completed: true, score: 66, answers: {} } },
    },
  },
};
