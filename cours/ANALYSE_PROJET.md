# Analyse pédagogique — QuizUp et le cours ESST

QuizUp est une application de quiz en deux parties : un frontend React (Vite) et une API Node.js (Express + Mongoose). On s’inscrit, on joue, on crée un quiz, un admin gère les comptes, et une génération par IA appelle un script Python.

Technologies réellement présentes : React 19, Vite, react-router-dom 7, Tailwind CSS 4, Express 5, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Zod, et Python (`requests`, `pydantic`, `truststore`) pour l’IA.

Le projet est le plus proche du **chapitre 4** (API REST, MongoDB, JWT) et du **chapitre 1** (composants, JSX, `useState`, listes). Le chapitre 3 est bien avancé sur les routes, mais sans `NavLink`, sans `Outlet`, et sans état global (Context, Redux ou Zustand). Le chapitre 2 couvre `useEffect`, `fetch` et les hooks personnalisés, pas `useRef`, `useMemo`, `useCallback` ni `useReducer`.

Cette analyse ne modifie aucun fichier de code. Elle décrit seulement ce qui est écrit dans le projet. Les PDF du cours servent de liste de notions à vérifier.

---

## Arborescence analysée

`node_modules`, `package-lock.json`, `.git`, `dist` et `build` sont ignorés. Les images sont regroupées. Le dossier `cours/` contient les PDF du cours : ce n’est pas du code de l’application.

```text
final_project/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .gitignore
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── assets/          (7 images)
│       ├── pages/           (11 pages)
│       ├── components/
│       │   ├── quizup/      (16 écrans)
│       │   └── ui/          (button, dialog, sonner)
│       └── lib/             (6 modules)
└── backend/
    ├── package.json
    ├── server.js
    ├── .gitignore
    ├── .env.example
    ├── requirements.txt
    ├── ai/
    │   ├── generate_quiz.py
    │   └── gemini.py
    └── src/
        ├── app.js
        ├── config/db.js
        ├── middleware/auth.js
        ├── models/          (User, Quiz, Category, Result, seedQuizzes)
        ├── routes/          (auth, quizzes, categories, results, admin)
        ├── controllers/     (6 contrôleurs)
        └── utils/page.js
```

---

## Partie 1 — Fiche par fichier

### Frontend — configuration

#### `frontend/package.json`

1. **Rôle.** Décrit l’application React : scripts `dev`, `build`, `preview`, et les bibliothèques installées.
2. **Cours.** `"type": "module"` (ligne 5) est la même idée que dans le chapitre 4, appliquée ici au frontend Vite. `dependencies` / `devDependencies` (lignes 11-29) : React et le routeur en dépendances, Vite et le plugin React en dev. Chapitre 1 : projet Vite.
3. **Liens.** Utilisé par npm. Le code n’importe pas ce fichier.

#### `frontend/vite.config.js`

1. **Rôle.** Configure Vite : plugin React, Tailwind, port 5173.
2. **Cours.** Chapitre 1, environnement Vite. Le port 5173 est aussi la valeur par défaut de `CLIENT_URL` côté API.
3. **Liens.** Lu par la commande `vite`. Aucun import depuis `src/`.

#### `frontend/index.html`

1. **Rôle.** Page HTML unique. Le `<div id="root">` reçoit React. Le script charge `/src/main.jsx`.
2. **Cours.** Chapitre 1 : point d’entrée d’une SPA Vite. Les `href` des lignes 5-10 chargent une icône et la police Poppins. Ce ne sont pas des liens de navigation React.
3. **Liens.** Vite sert ce fichier. Il charge `main.jsx`.

#### `frontend/.gitignore`

1. **Rôle.** Demande à Git d’ignorer `node_modules`, `dist` et des fichiers d’éditeur.
2. **Cours.** Chapitre 4 : ignorer `node_modules`. Il n’y a pas de ligne `.env` ici. Aucun fichier `.env` frontend n’est présent dans le projet ; l’URL d’API est lue avec `import.meta.env.VITE_API_URL` dans `src/lib/auth.js`.
3. **Liens.** Concerne seulement Git, pas l’exécution.

#### `frontend/src/index.css`

1. **Rôle.** Feuille de style de toute l’interface : Tailwind v4 (`@import "tailwindcss"`), couleurs, et classes QuizUp (`.quiz-input`, `.nav-link`, etc.).
2. **Cours.** Le cours ne détaille pas Tailwind. Le style n’est pas du CSS-in-JS du chapitre 1 ; c’est un fichier CSS global importé une fois.
3. **Liens.** Importé par `main.jsx`.

#### `frontend/src/assets/` (images)

1. **Rôle.** Photos et illustrations : trophée, bannière, couvertures de quiz (`quiz-trophy.png`, `hero-wide.jpg`, `cover-science.jpg`, etc.).
2. **Cours.** Aucune notion de chapitre. Ce sont des fichiers statiques importés par les écrans.
3. **Liens.** Importés par `auth-screen.jsx` et `home-screen.jsx`.

---

### Frontend — démarrage et routes

#### `frontend/src/main.jsx`

1. **Rôle.** Démarre React dans `#root`, en mode strict, et enveloppe `App` avec le routeur.
2. **Cours.** Chapitre 1 : `createRoot`. Chapitre 3 : `BrowserRouter` (lignes 3 et 9).
3. **Liens.** Importe `App` et `index.css`. Chargé par `index.html`.

#### `frontend/src/App.jsx`

1. **Rôle.** Déclare toutes les URL de l’application et affiche le système de notifications (`Toaster`).
2. **Cours.** Chapitre 3 : `Routes`, `Route` (lignes 18-34), `Navigate` avec `replace` pour `/create-quiz` (ligne 33), route 404 `path="*"` (ligne 34). Pas de routes imbriquées, donc pas de `Outlet`.
3. **Liens.** Importe les 11 pages et `components/ui/sonner.jsx`. Monté par `main.jsx`.

---

### Frontend — pages

Chaque page est un composant fonctionnel mince. Elle change le titre de l’onglet avec `useEffect`, puis affiche un écran. Plusieurs pages protègent l’accès avec `<Navigate>`.

#### `frontend/src/pages/HomePage.jsx`

1. **Rôle.** La route `/` affiche le formulaire d’inscription (`AuthScreen` en mode `signup`).
2. **Cours.** Chapitre 2 : `useEffect` avec tableau de dépendances vide (lignes 5-7), seulement pour `document.title`. Pas de nettoyage, parce qu’il n’y a rien à annuler.
3. **Liens.** Importé par `App.jsx`. Importe `auth-screen.jsx`.

#### `frontend/src/pages/SignupPage.jsx`

1. **Rôle.** Route `/signup`. Même écran d’inscription que la page d’accueil, avec un autre titre d’onglet.
2. **Cours.** Même `useEffect` que `HomePage`.
3. **Liens.** `App.jsx` → `SignupPage` → `AuthScreen`.

#### `frontend/src/pages/LoginPage.jsx`

1. **Rôle.** Route `/login`. Affiche `AuthScreen` en mode `login`.
2. **Cours.** `useEffect` pour le titre. La page elle-même ne vérifie pas le token : la redirection après connexion est dans `auth-screen.jsx`.
3. **Liens.** `App.jsx` → `LoginPage` → `AuthScreen`.

#### `frontend/src/pages/DashboardPage.jsx`

1. **Rôle.** Routes `/home` et `/dashboard`. Si personne n’est connecté, redirection vers `/login`. Si le compte est admin, redirection vers `/admin`. Sinon, écran d’accueil joueur.
2. **Cours.** Chapitre 3 : route protégée avec `Navigate` et `replace` (lignes 11-13). Chapitre 2 : hook personnalisé `useAccount` et `useEffect`.
3. **Liens.** Importe `home-screen.jsx` et `lib/auth.js`.

#### `frontend/src/pages/QuizzesPage.jsx`

1. **Rôle.** Route `/quizzes`. Liste publique des quiz. Un admin est renvoyé vers `/admin/quizzes`.
2. **Cours.** `Navigate` + `useAccount`. Cette page ne demande pas de token : un visiteur peut consulter les quiz.
3. **Liens.** Importe `all-quizzes-screen.jsx` et `lib/auth.js`.

#### `frontend/src/pages/QuizTypesPage.jsx`

1. **Rôle.** Route `/quiz-types`. Lit l’URL et choisit l’écran : liste des types, liste filtrée, ou quiz à jouer.
2. **Cours.** Chapitre 3 : `useSearchParams` (ligne 17). Les paramètres `category`, `quiz` et `q` restent des textes. Ce ne sont pas des ids numériques, donc `Number()` n’est pas utilisé ici. `Navigate` renvoie l’admin vers `/admin/categories`.
3. **Liens.** Importe `category-screen.jsx`, `quiz-list-screen.jsx`, `play-quiz-screen.jsx` et `lib/auth.js`.

#### `frontend/src/pages/GeneratePage.jsx`

1. **Rôle.** Route `/generate`. Réservée aux personnes connectées (`getToken()`), puis affiche le formulaire de génération.
2. **Cours.** Route protégée : `Navigate to="/login" replace` (ligne 10). `useEffect` pour le titre.
3. **Liens.** Importe `generate-screen.jsx` et `getToken` depuis `lib/auth.js`.

#### `frontend/src/pages/ProfilePage.jsx`

1. **Rôle.** Route `/profile`. Protégée. Affiche le profil et les scores.
2. **Cours.** `Navigate` si le token est absent (ligne 10).
3. **Liens.** Importe `profile-screen.jsx` et `lib/auth.js`.

#### `frontend/src/pages/ResultPage.jsx`

1. **Rôle.** Route dynamique `/profile/:id`. Passe l’id du score à l’écran de résultat.
2. **Cours.** Chapitre 3 : `useParams` (ligne 7). L’id est une chaîne MongoDB, transmise telle quelle à `ResultScreen`. `Number(id)` n’est pas appelé, et ce serait incorrect pour un ObjectId.
3. **Liens.** Importe `result-screen.jsx`. `App.jsx` déclare `path="/profile/:id"`.

#### `frontend/src/pages/AdminPage.jsx`

1. **Rôle.** Routes `/admin`, `/admin/users`, `/admin/quizzes`, `/admin/categories`. Vérifie le token, puis le rôle via `GET /api/auth/me`. Un joueur est renvoyé vers `/home`.
2. **Cours.** Chapitre 3 : `useLocation` (ligne 14) pour choisir la section, route protégée, `Navigate`. Chapitre 2 : `useState`, `useEffect` avec nettoyage `cancelled` (lignes 18-35), `fetch` via `apiFetch`.
3. **Liens.** Importe `admin-screen.jsx` et `lib/auth.js`.

#### `frontend/src/pages/NotFoundPage.jsx`

1. **Rôle.** Page 404 pour toute URL inconnue.
2. **Cours.** Chapitre 3 : cible de `path="*"`. Le retour se fait avec `<Link to="/">` (lignes 18-23), pas avec `<a href>`.
3. **Liens.** Importée par `App.jsx`. N’utilise pas `Header`.

---

### Frontend — écrans QuizUp

#### `frontend/src/components/quizup/auth-screen.jsx`

1. **Rôle.** Formulaire d’inscription et de connexion. Envoie les champs à l’API, enregistre le token, puis navigue vers `/admin` ou `/home`.
2. **Cours.** Chapitre 1 : `useState` (lignes 13-15), rendu conditionnel (`signup &&`, `error &&`), événement `onSubmit`. Chapitre 2 : appel API, état `submitting` et message d’erreur. Le formulaire login/signup n’est **pas** contrôlé : les champs n’ont pas de `value={...}`. La fonction `submit` lit un `FormData` (lignes 16-20). Chapitre 3 : `Link` (ligne 47), `useNavigate` (lignes 12 et 30).
3. **Liens.** Importé par `HomePage`, `LoginPage`, `SignupPage`. Importe `header.jsx`, `lib/auth.js`, `button.jsx`.

#### `frontend/src/components/quizup/header.jsx`

1. **Rôle.** Barre du haut : logo, liens selon le rôle, bouton « Create a Quiz », menu compte.
2. **Cours.** Chapitre 3 : `Link`, `useLocation`, `useNavigate` (lignes 28-29). La classe `active` est calculée à la main (lignes 36-38), à la place de `NavLink` / `isActive`. Chapitre 2 : `useEffect` qui ferme le menu quand l’URL change (ligne 34). Chapitre 1 : listes avec `key={link.to}` (lignes 47 et 52).
3. **Liens.** Importé par presque tous les écrans. Importe `useAccount`, `CreateQuizDialog`. Le bouton « Log out » (ligne 66) appelle seulement `navigate("/login")`. Il n’efface pas le token.

#### `frontend/src/components/quizup/home-screen.jsx`

1. **Rôle.** Accueil joueur : bannière et quatre quiz récents, avec un lien pour les jouer.
2. **Cours.** `useState` pour ouvrir le dialogue de création. Listes `key={quiz.id}`. `Link`. Le compteur d’affichage utilise `Number(count)` (ligne 74) sur un nombre de parties, pas sur un id d’URL.
3. **Liens.** Importé par `DashboardPage`. Importe `useSavedQuizzes`, `quizTypesPath`, `CreateQuizDialog`, `Header`.

#### `frontend/src/components/quizup/dashboard-screen.jsx`

1. **Rôle.** Cartes de navigation (parcourir, types, compte, et admin si le rôle l’est). Ce composant n’est importé par aucune page actuelle : `DashboardPage` affiche `HomeScreen`, pas `DashboardScreen`.
2. **Cours.** `useEffect` + nettoyage, `apiFetch("/api/auth/me")`, `Link`, liste avec `key`. Ligne 36 : `cards.push(...)` ajoute une carte à un tableau **local** créé juste au-dessus, puis le tableau est affiché. Ce n’est pas une mutation du state React.
3. **Liens.** Importe `useSavedQuizzes` et `apiFetch`. Aucun fichier de `pages/` ne l’importe.

#### `frontend/src/components/quizup/all-quizzes-screen.jsx`

1. **Rôle.** Tous les quiz, avec recherche, filtre par type, pagination, et suppression si on est l’auteur.
2. **Cours.** Formulaires contrôlés (`value={query}`, `value={type}`). `useEffect`. Listes avec `key`. `Link`.
3. **Liens.** Importé par `QuizzesPage`. Importe `useSavedQuizzes`, `useQuizTypes`, `useSearchPage`, `deleteQuiz`, `Pager`, `Header`.

#### `frontend/src/components/quizup/category-screen.jsx`

1. **Rôle.** Grille des types de quiz et des quiz, avec recherche, renommage et suppression pour l’auteur.
2. **Cours.** `useState`, formulaires contrôlés, listes avec `key`, `Link`, rendu conditionnel des boutons crayon / corbeille.
3. **Liens.** Importé par `QuizTypesPage`. Importe `useQuizTypes`, `useSavedQuizzes`, `deleteQuiz`, `renameQuizType`, `deleteQuizType`.

#### `frontend/src/components/quizup/quiz-list-screen.jsx`

1. **Rôle.** Quiz d’un type, ou résultat d’une recherche (`category` et `search` viennent des props, donc de l’URL).
2. **Cours.** Chapitre 1 : props `category` et `search` (ligne 13). Formulaires contrôlés. `useEffect` qui recopie `search` dans le champ (ligne 19).
3. **Liens.** Importé par `QuizTypesPage`. Importe `useSavedQuizzes`, `useSearchPage`, `deleteQuiz`.

#### `frontend/src/components/quizup/play-quiz-screen.jsx`

1. **Rôle.** Joue un quiz question par question, calcule le score, puis l’enregistre si un token existe.
2. **Cours.** `useState` pour l’index, les réponses et la fin. Les réponses sont mises à jour par copie (`setAnswers((old) => ({ ...old, ... }))`, ligne 42), pas par mutation. Rendu conditionnel chargement / introuvable / question / score. Props `category` et `quizId`.
3. **Liens.** Importé par `QuizTypesPage`. Importe `useQuiz`, `saveResult`, `AnswerOptions`, `Header`.

#### `frontend/src/components/quizup/answer-options.jsx`

1. **Rôle.** Affiche les 4 réponses. En jeu, ce sont des boutons. En correction, ce sont des blocs colorés (bonne réponse / mauvais choix).
2. **Cours.** Props, liste avec `key={optionIndex}`, événement `onClick`, rendu conditionnel.
3. **Liens.** Importé par `play-quiz-screen.jsx`, `result-screen.jsx` et `generate-screen.jsx`. N’importe aucun module du projet.

#### `frontend/src/components/quizup/result-screen.jsx`

1. **Rôle.** Détail d’un score enregistré : titre, points, correction question par question.
2. **Cours.** Prop `resultId`. Hook `useResult` (chargement et erreur). `Link` pour revenir au profil ou rejouer. Liste `key={item.id}`.
3. **Liens.** Importé par `ResultPage`. Importe `useResult` et `AnswerOptions`.

#### `frontend/src/components/quizup/profile-screen.jsx`

1. **Rôle.** Profil : identité lue sur `/api/auth/me`, puis liste paginée des scores.
2. **Cours.** Formulaire contrôlé de recherche. `useEffect` avec nettoyage. `Link` vers `/profile/${result.id}`.
3. **Liens.** Importé par `ProfilePage`. Importe `useResults`, `useSearchPage`, `apiFetch`, `Pager`.

#### `frontend/src/components/quizup/generate-screen.jsx`

1. **Rôle.** Formulaire « décris un quiz ». Envoie le prompt à `POST /api/quizzes/generate`, puis affiche le quiz créé.
2. **Cours.** Chapitre 2 : formulaire contrôlé (`value={prompt}`, `value={category}`, lignes 54-56), `useState` pour l’attente (`busy`) et l’erreur. Liste des questions avec `key`. `Link` pour jouer le quiz.
3. **Liens.** Importé par `GeneratePage`. Importe `apiFetch`, `useQuizTypes`, `AnswerOptions`.

#### `frontend/src/components/quizup/create-quiz-dialog.jsx`

1. **Rôle.** Fenêtre modale pour créer ou modifier un quiz : titre, type, description, questions.
2. **Cours.** Formulaires contrôlés. `useEffect` qui remplit le formulaire quand `open` ou `quiz` change. Les questions sont remplacées par un nouveau tableau (`map` et `[...old, newQuestion()]`), sans `push` sur le state.
3. **Liens.** Importé par `header.jsx` et `admin-screen.jsx`. Importe `QuestionEditor`, `addQuiz`, `updateQuiz`, `useQuizTypes`, `dialog.jsx`.

#### `frontend/src/components/quizup/question-editor.jsx`

1. **Rôle.** Une question du formulaire : texte, 4 options, bouton radio pour la bonne réponse.
2. **Cours.** Props (`question`, `number`, `error`, `onChange`, `onDelete`). Formulaire contrôlé. Liste `key={i}`. L’index `i` sert de clé : acceptable ici parce que les 4 options ne se réordonnent pas.
3. **Liens.** Importé seulement par `create-quiz-dialog.jsx`.

#### `frontend/src/components/quizup/admin-screen.jsx`

1. **Rôle.** Interface admin : statistiques, utilisateurs, quiz, types. Création, activation, renommage, suppression, selon la prop `section`.
2. **Cours.** Beaucoup de `useState`. Formulaires contrôlés. `useEffect` qui recharge les listes. Listes avec `key={user.id}` et `key={quiz.id}`. Appels `apiFetch` vers `/api/admin/...`. Pas de routeur dans ce fichier : la section vient de `AdminPage`.
3. **Liens.** Importé par `AdminPage`. Importe `CreateQuizDialog`, `Pager`, `useSearchPage`, `apiFetch`.

#### `frontend/src/components/quizup/pager.jsx`

1. **Rôle.** Boutons Précédent / Suivant et le texte « Page x of y ». N’affiche rien s’il n’y a qu’une page.
2. **Cours.** Props `page`, `pages`, `onPage`. Événements `onClick`. Rendu conditionnel (ligne 4).
3. **Liens.** Importé par les écrans de listes et par `admin-screen.jsx`. Importe `button.jsx`.

---

### Frontend — composants d’interface

Ces trois fichiers suivent le style shadcn/ui. Le cours ne les enseigne pas.

#### `frontend/src/components/ui/button.jsx`

1. **Rôle.** Bouton réutilisable, avec des variantes (`quiz`, `ghost`, etc.). `asChild` permet de dessiner un `<Link>` avec le style d’un bouton.
2. **Cours.** Composant fonctionnel et props. `React.forwardRef` (ligne 34) n’est pas au programme des quatre chapitres.
3. **Liens.** Importé par les écrans. Importe `lib/utils.js` (`cn`).

#### `frontend/src/components/ui/dialog.jsx`

1. **Rôle.** Fenêtre modale (fond sombre, croix de fermeture), basée sur Radix UI.
2. **Cours.** Hors cours. Composants et props.
3. **Liens.** Importé par `create-quiz-dialog.jsx` et `admin-screen.jsx`.

#### `frontend/src/components/ui/sonner.jsx`

1. **Rôle.** Configure les toasts (petites notifications) de la bibliothèque Sonner.
2. **Cours.** Hors cours.
3. **Liens.** Importé par `App.jsx`. `toast(...)` est appelé dans les écrans (auth, admin, listes, création).

---

### Frontend — logique partagée (`src/lib`)

#### `frontend/src/lib/utils.js`

1. **Rôle.** `cn` fusionne des classes CSS (utilisé par les composants `ui`).
2. **Cours.** Hors cours (`clsx`, `tailwind-merge`).
3. **Liens.** Importé par `button.jsx` et `dialog.jsx`.

#### `frontend/src/lib/auth.js`

1. **Rôle.** Token, id et rôle dans `localStorage`. Fonctions `signupRequest`, `loginRequest` et `apiFetch`. Hook `useAccount` qui appelle `/api/auth/me`.
2. **Cours.** Chapitre 2 : hook personnalisé `useAccount` (ligne 28), `useEffect` avec nettoyage (lignes 34-57), `fetch` (lignes 95 et 126). Chapitre 4 : en-tête `Authorization: Bearer` (ligne 120). `Number()` n’est pas utilisé. L’id utilisateur est une chaîne.
3. **Liens.** Importé par les pages protégées, le header, et les autres fichiers `lib` qui appellent l’API.

#### `frontend/src/lib/quiz.js`

1. **Rôle.** Question vide, validation du formulaire de quiz, et construction de l’URL `/quiz-types?category=...&quiz=...`.
2. **Cours.** Pas de hook. `URLSearchParams` prépare les paramètres lus plus tard par `useSearchParams`. La validation côté client complète Zod côté serveur.
3. **Liens.** Importé par les écrans de quiz et par `create-quiz-dialog.jsx`. N’importe rien du projet.

#### `frontend/src/lib/saved-quizzes.js`

1. **Rôle.** CRUD des quiz côté client : `addQuiz`, `updateQuiz`, `deleteQuiz`, et les hooks `useSavedQuizzes` / `useQuiz`.
2. **Cours.** Hooks personnalisés. `useEffect` dépend de `[category, search, page, enabled]` (ligne 74) et retire l’écouteur dans le nettoyage (lignes 70-73). `fetch` via `apiFetch`. `Number()` (lignes 121-123) convertit les numéros de page renvoyés par l’API, pas un id de route.
3. **Liens.** Importé par les écrans de listes, le jeu, et le dialogue de création. Importe `apiFetch`.

#### `frontend/src/lib/quiz-types.js`

1. **Rôle.** Liste, création, renommage et suppression des types (catégories). Hook `useQuizTypes`.
2. **Cours.** Hook personnalisé, `useEffect` avec dépendances et nettoyage, `fetch`. Ligne 84 : `types.push` sur un tableau local le temps de regrouper les pages, avant de le retourner. Le state React est mis à jour avec `setTypes`, pas avec `push`.
3. **Liens.** Importé par les écrans de types, la génération et le dialogue. Importe `apiFetch` et `QUIZ_CHANGE_EVENT`.

#### `frontend/src/lib/results.js`

1. **Rôle.** Enregistre un score (`saveResult`) et le relit (`useResults`, `useResult`).
2. **Cours.** Hooks personnalisés, `useEffect`, gestion `ready` / `error`, `fetch` authentifié.
3. **Liens.** Importé par `profile-screen.jsx`, `result-screen.jsx` et `play-quiz-screen.jsx`.

#### `frontend/src/lib/search-page.js`

1. **Rôle.** `useDebounced` attend 300 ms avant de chercher. `useSearchPage` remet la page à 1 quand la recherche change.
2. **Cours.** Deux hooks personnalisés. `useEffect` avec nettoyage `clearTimeout` (lignes 5-8) : c’est l’exemple classique du chapitre 2.
3. **Liens.** Importé par les écrans qui ont une barre de recherche, et par `admin-screen.jsx`.

---

### Backend — configuration

#### `backend/package.json`

1. **Rôle.** Décrit l’API : scripts, dépendances, point d’entrée `server.js`.
2. **Cours.** Chapitre 4 : `"type": "module"` (ligne 5), `"start": "node server.js"`, `"dev": "nodemon server.js"` (lignes 7-9). `nodemon` est dans `devDependencies` (ligne 26). Express, Mongoose, JWT, bcrypt, CORS, Helmet et dotenv sont dans `dependencies`.
3. **Liens.** npm s’en sert pour lancer l’API. Le code n’importe pas ce fichier.

#### `backend/.gitignore`

1. **Rôle.** Ignore `node_modules` et `.env`.
2. **Cours.** Chapitre 4 : les deux entrées demandées sont présentes (lignes 1-2).
3. **Liens.** Git seulement. Le fichier `.env` réel existe à côté de `.env.example` ; son contenu n’est pas recopié ici.

#### `backend/.env.example`

1. **Rôle.** Modèle sans secret : `MONGO_URI`, `JWT_SECRET` vide, `JWT_EXPIRES_IN`, `PORT`, `CLIENT_URL`, `ALLOW_ADMIN_SIGNUP`.
2. **Cours.** Chapitre 4 : variables d’environnement. Le cours cite souvent `CORS_ORIGIN` ; ici l’origine autorisée s’appelle `CLIENT_URL`.
3. **Liens.** Lu par les développeurs. Le serveur lit le vrai `.env` via dotenv.

#### `backend/requirements.txt`

1. **Rôle.** Dépendances Python du générateur : `pydantic`, `requests`, `truststore`.
2. **Cours.** Hors cours. Ce n’est pas le `package.json` Node.
3. **Liens.** Utilisé par `pip` avant de lancer `backend/ai/generate_quiz.py`.

#### `backend/server.js`

1. **Rôle.** Démarre le processus : charge `.env`, refuse de continuer sans `MONGO_URI` ou `JWT_SECRET`, connecte MongoDB, prépare les catégories et les quiz de départ, puis écoute le port.
2. **Cours.** Chapitre 4 : `import "dotenv/config"` (ligne 1), `process.env` (lignes 7-16), `process.exit(1)` si la config ou la préparation échoue. La connexion MongoDB elle-même est dans `config/db.js`.
3. **Liens.** Importe `app.js`, `db.js`, `Category.js` (`prepareCategories`) et `seedQuizzes.js`. C’est le fichier lancé par `npm start` / `npm run dev`.

#### `backend/src/app.js`

1. **Rôle.** Construit l’application Express : sécurité, JSON, journaux, routes `/api/...`, et un gestionnaire d’erreur.
2. **Cours.** `express()` (ligne 11), `express.json()` (ligne 19), `helmet()` (ligne 17), `cors` avec `process.env.CLIENT_URL` (ligne 18). Routes `/api/health`, `/api/auth`, `/api/categories`, `/api/quizzes`, `/api/results`, `/api/admin`. Le gestionnaire final (lignes 29-37) répond 400 si le JSON est illisible, sinon 500 avec le message fixe « Something went wrong. ». La pile n’est pas envoyée au client (`console.error` seulement). Il n’y a pas de middleware 404, ni de cas `ValidationError` / `CastError`. `express.json()` n’a pas de `limit`.
3. **Liens.** Importé par `server.js`. Importe les cinq fichiers de `routes/`.

#### `backend/src/config/db.js`

1. **Rôle.** Ouvre la connexion Mongoose.
2. **Cours.** `mongoose.connect` dans un `try/catch`, puis `process.exit(1)` (lignes 4-10).
3. **Liens.** Importé par `server.js`.

---

### Backend — modèles

#### `backend/src/models/User.js`

1. **Rôle.** Schéma utilisateur : username, email, mot de passe hashé, rôle, compte actif. `toPublicUser` prépare l’objet renvoyé au client, sans le hash.
2. **Cours.** `Schema`, `model`, `required`, `trim`, `default` (lignes 3-12). `passwordHash` n’a pas `select: false` : Mongoose le charge avec le document. Il n’est simplement pas copié dans `toPublicUser` (lignes 18-26).
3. **Liens.** Importé par `authController`, `adminController`, `seedQuizzes`, `middleware/auth.js`.

#### `backend/src/models/Quiz.js`

1. **Rôle.** Schéma quiz : titre, description, catégorie, questions imbriquées, auteur. `toPublicQuiz` transforme les ObjectId en chaînes.
2. **Cours.** `Schema`, `required`, `trim`, `default`, sous-document `questionSchema`. `ref: "Category"` et `ref: "User"` préparent `populate` (hors détail du cours, mais lié à Mongoose).
3. **Liens.** Importé par les contrôleurs quiz, résultat, admin, génération, et par `seedQuizzes.js`.

#### `backend/src/models/Category.js`

1. **Rôle.** Schéma des types de quiz. Crée les quatre types de base au démarrage et sait retrouver une catégorie par son nom.
2. **Cours.** `Schema`, `required`, `default`, `trim`. `Category.create` et `Category.updateOne` (lignes 46 et 50). `findOne` via `findCategoryByName`.
3. **Liens.** Importé par `server.js` et par les contrôleurs qui vérifient le type.

#### `backend/src/models/Result.js`

1. **Rôle.** Schéma d’un score : utilisateur, quiz, points, et le détail des réponses. `toPublicResult` peut omettre les questions dans les listes.
2. **Cours.** `Schema`, `required`, `trim`, `default`, `ref`.
3. **Liens.** Importé par `resultController`, `quizController` (pour compter les parties) et `adminController`.

#### `backend/src/models/seedQuizzes.js`

1. **Rôle.** Si la base n’a aucun quiz, crée un auteur technique et quatre quiz d’exemple.
2. **Cours.** `findOne`, `create`, `bcrypt.hash`. Le mot de passe de cet auteur est une valeur aléatoire hashée (ligne 71), jamais un mot de passe en clair dans le code.
3. **Liens.** Importé par `server.js`. Importe `Quiz`, `User`, `Category`.

---

### Backend — middleware, utilitaire, routes

#### `backend/src/middleware/auth.js`

1. **Rôle.** Signe un JWT, vérifie le header `Authorization: Bearer`, charge l’utilisateur, et bloque les non-admins.
2. **Cours.** `jwt.sign` avec `expiresIn` (lignes 11-14), secret lu dans `process.env.JWT_SECRET` (lignes 4-7). `jwt.verify` (ligne 27). `next()` dans `protect` (ligne 35) et `requireAdmin` (ligne 49). Codes 401 et 403.
3. **Liens.** Importé par toutes les routes protégées et par `authController` (`signToken`). Importe `User`.

#### `backend/src/utils/page.js`

1. **Rôle.** Lit `?page=`, calcule `skip` / `limit` (8 éléments), et échappe un texte avant une recherche par expression régulière.
2. **Cours.** `req.query` sera lu par `readPage`. `Number.parseInt` (ligne 4) concerne le numéro de page, pas un id de document.
3. **Liens.** Importé par les contrôleurs de listes.

#### `backend/src/routes/auth.js`

1. **Rôle.** `POST /signup`, `POST /login`, `GET /me` (cette dernière passe par `protect`).
2. **Cours.** `express.Router()`, verbes HTTP, middleware sur une route.
3. **Liens.** Monté sur `/api/auth` dans `app.js`. Importe `authController` et `protect`.

#### `backend/src/routes/quizzes.js`

1. **Rôle.** Liste et lecture publiques. Création, modification (`PATCH`), suppression et génération réservées aux connectés.
2. **Cours.** `Router`, `get` / `post` / `patch` / `delete`. Pas de `put`. `protect` sur les écritures.
3. **Liens.** Monté sur `/api/quizzes`. Importe `quizController` et `generateController`.

#### `backend/src/routes/categories.js`

1. **Rôle.** Liste publique des types. Création, renommage et suppression pour un utilisateur connecté.
2. **Cours.** Même schéma Router + `protect`.
3. **Liens.** Monté sur `/api/categories`.

#### `backend/src/routes/results.js`

1. **Rôle.** Toutes les routes de scores exigent `protect` : on ne lit que ses propres résultats.
2. **Cours.** Router et middleware.
3. **Liens.** Monté sur `/api/results`.

#### `backend/src/routes/admin.js`

1. **Rôle.** Espace `/api/admin`. `router.use(protect, requireAdmin)` (ligne 9) protège toutes les routes du fichier : stats, utilisateurs, quiz, catégories.
2. **Cours.** `Router()` importé nommément (ligne 1), deux middlewares chaînés qui appellent `next()`.
3. **Liens.** Monté sur `/api/admin`. Réutilise des fonctions de `adminController`, `categoryController` et `quizController`.

---

### Backend — contrôleurs

#### `backend/src/controllers/authController.js`

1. **Rôle.** Inscription, connexion, et route « qui suis-je ».
2. **Cours.** `req.body` validé par Zod. `bcrypt.hash` (ligne 46) et `bcrypt.compare` (ligne 75). `User.findOne`, `User.create`, `User.findById`. Codes 400, 401, 403, 409, 201, 500. Le 409 (doublon) n’est pas dans la liste minimale du cours, mais c’est un code REST correct. Pas de wrapper `ah` : chaque fonction a son `try/catch`.
3. **Liens.** Importé par `routes/auth.js`. Importe `User`, `signToken`, `bcryptjs`, `zod`.

#### `backend/src/controllers/quizController.js`

1. **Rôle.** CRUD des quiz, plus une liste admin et le nombre de parties.
2. **Cours.** `req.query` (`category`, `q`, page), `req.params.id`, `req.body`. `Quiz.find`, `findById`, `create`, `countDocuments`. La mise à jour affecte les champs puis `quiz.save()` (lignes 146-150) : ce n’est pas `findByIdAndUpdate`. La suppression est `quiz.deleteOne()` (ligne 168), pas `findByIdAndDelete`. `populate("category")`. Codes 200, 201, 204, 400, 403, 404, 500. Un id invalide devient 404 grâce à `mongoose.isValidObjectId` (lignes 30-32), ce qui évite en pratique un `CastError`.
3. **Liens.** Importé par `routes/quizzes.js` et `routes/admin.js`.

#### `backend/src/controllers/categoryController.js`

1. **Rôle.** Liste, crée, renomme et supprime un type. Un type intégré ou celui d’un autre auteur ne se modifie pas.
2. **Cours.** `find`, `findById`, `create`, `save` pour le renommage, `deleteOne`. `req.params`, `req.body`, `req.query`. Codes 201, 204, 400, 403, 404, 409, 500.
3. **Liens.** Importé par `routes/categories.js` et `routes/admin.js`.

#### `backend/src/controllers/resultController.js`

1. **Rôle.** Enregistre le score côté serveur (les bonnes réponses du quiz en base font foi) et relit les scores de l’utilisateur connecté.
2. **Cours.** `Result.find`, `findOne`, `create`. `Quiz.findById`. `req.params.id`, `req.body`, `req.user` posé par le middleware. Codes 201, 400, 404, 500.
3. **Liens.** Importé par `routes/results.js`.

#### `backend/src/controllers/adminController.js`

1. **Rôle.** Statistiques, création d’utilisateur, activation, suppression. La suppression d’un utilisateur efface aussi ses scores.
2. **Cours.** `bcrypt.hash`, `User.find`, `findById`, `create`, `save`, `Result.deleteMany` (ligne 179). Pas de `updateMany`. Codes 201, 204, 400, 403, 404, 409, 500.
3. **Liens.** Importé par `routes/admin.js`.

#### `backend/src/controllers/generateController.js`

1. **Rôle.** Reçoit un prompt, lance `python` sur `ai/generate_quiz.py`, valide le JSON, puis enregistre le quiz.
2. **Cours.** `req.body`, `Quiz.create`, code 201. Le code 502 (ligne 88) signifie « le service en aval a échoué ». Lancer un processus Python avec `spawn` n’est pas dans le cours.
3. **Liens.** Importé par `routes/quizzes.js` (`POST /generate`). Dépend du fichier Python et des paquets de `requirements.txt`.

---

### Backend — Python (hors cours)

#### `backend/ai/generate_quiz.py`

1. **Rôle.** Lit un JSON sur l’entrée standard (prompt + catégorie), demande un quiz à Gemini, vérifie la forme avec Pydantic, écrit le JSON du quiz sur la sortie standard.
2. **Cours.** Absent du cours React / Express. `import truststore` (ligne 4) explique l’erreur `No module named 'truststore'` si `pip install -r requirements.txt` n’a pas été fait avec le même `python`.
3. **Liens.** Lancé par `generateController.js`. Importe `gemini.py`.

#### `backend/ai/gemini.py`

1. **Rôle.** Envoie le prompt à l’endpoint HTTP de Gemini avec `requests`, puis reconstitue le texte de la réponse.
2. **Cours.** Hors cours. C’est un client HTTP Python, pas le `fetch` de React.
3. **Liens.** Importé par `generate_quiz.py`.

---

## Partie 2 — Points communs avec le cours

Légende : **✅** la notion est dans le code. **❌** elle n’y est pas. Une remarque précise le cas « presque ».

### Chapitre 1 — React de base

| Notion du cours | Présente ? | Fichier(s) | Remarque |
| --- | --- | --- | --- |
| Création du projet avec Vite | ✅ | `frontend/package.json`, `frontend/vite.config.js`, `frontend/src/main.jsx` | Scripts `dev` / `build` / `preview`. |
| Structure des dossiers | ✅ | `frontend/src/pages`, `components`, `lib` | Le cours montre souvent `components` seulement. Ici les pages et la logique API sont séparées. |
| Composants fonctionnels | ✅ | Tous les `.jsx` de `src/` | Pas de composant classe. |
| JSX | ✅ | Tous les écrans, par ex. `App.jsx` | |
| Props | ✅ | `AuthScreen`, `PlayQuizScreen`, `QuestionEditor`, `Pager`, `AdminScreen` | Ex. `QuestionEditor({ question, number, error, onChange, onDelete })`. |
| `useState` | ✅ | `auth-screen.jsx`, `play-quiz-screen.jsx`, `admin-screen.jsx`, les hooks de `lib/` | |
| Rendu conditionnel | ✅ | `auth-screen.jsx` (`signup &&`, `error &&`), `play-quiz-screen.jsx`, `pager.jsx` | |
| Listes avec `key` | ✅ | `header.jsx`, `home-screen.jsx`, `answer-options.jsx`, `admin-screen.jsx` | |
| Événements (`onSubmit`, `onClick`, `onChange`) | ✅ | Formulaires et boutons des écrans | |

**Score chapitre 1 : 9/9.**

### Chapitre 2 — Interactivité et hooks

| Notion du cours | Présente ? | Fichier(s) | Remarque |
| --- | --- | --- | --- |
| `useEffect`, dépendances et nettoyage | ✅ | `lib/auth.js`, `lib/search-page.js`, `lib/saved-quizzes.js`, `AdminPage.jsx` | Nettoyage : `cancelled = true`, `removeEventListener`, `clearTimeout`. |
| `fetch` / appels API | ✅ | `lib/auth.js` (`apiFetch`), puis tous les hooks de `lib/` | L’URL vient de `VITE_API_URL` ou de `http://localhost:5000`. |
| Formulaires contrôlés | ✅ | `generate-screen.jsx`, `create-quiz-dialog.jsx`, `question-editor.jsx`, recherches | Exception : login / signup dans `auth-screen.jsx` lit un `FormData`. Ces champs ne sont pas contrôlés. |
| `useRef` | ❌ | — | Aucune occurrence dans `frontend/src`. |
| `useMemo` | ❌ | — | Aucune occurrence. |
| `useCallback` | ❌ | — | Aucune occurrence. |
| `useReducer` | ❌ | — | Aucune occurrence. |
| Hooks personnalisés | ✅ | `useAccount`, `useSavedQuizzes`, `useQuiz`, `useQuizTypes`, `useResults`, `useResult`, `useDebounced`, `useSearchPage` | Tous commencent par `use` et vivent dans `src/lib`. |
| Chargement et erreurs | ✅ | Hooks (`ready`, `error`) et écrans (`busy`, `submitting`, messages) | |

**Score chapitre 2 : 5/9.**

### Chapitre 3 — Navigation et état global

| Notion du cours | Présente ? | Fichier(s) | Remarque |
| --- | --- | --- | --- |
| `BrowserRouter` | ✅ | `frontend/src/main.jsx` | Autour de `<App />`. |
| `Routes` et `Route` | ✅ | `frontend/src/App.jsx` | |
| `Link` | ✅ | Header, écrans, `NotFoundPage.jsx` | |
| `NavLink`, `isActive`, `end` | ❌ | `header.jsx` lignes 36-47 | Le lien actif est un `<Link>` avec une classe calculée via `useLocation`. Le composant `NavLink` n’est pas importé. |
| Route dynamique `useParams` | ✅ | `ResultPage.jsx` ligne 7, route `/profile/:id` dans `App.jsx` | |
| `Number(id)` sur un id d’URL | ❌ | — | Les ids sont des chaînes MongoDB. `Number()` sert aux pages et à un compteur (`saved-quizzes.js`, `home-screen.jsx`), pas à convertir un id de route. |
| Routes imbriquées, Layout, `Outlet` | ❌ | — | Pas de route parent. Chaque écran importe `<Header />` lui-même. |
| Route 404 `path="*"` | ✅ | `App.jsx` ligne 34, `NotFoundPage.jsx` | |
| `useNavigate` | ✅ | `auth-screen.jsx`, `header.jsx` | |
| `Navigate` et `replace` | ✅ | `DashboardPage`, `GeneratePage`, `ProfilePage`, `ResultPage`, `AdminPage`, `App.jsx` | |
| Route protégée | ✅ | Pages citées ci-dessus | Le test est recopié dans chaque page. Il n’existe pas un composant `ProtectedRoute` unique. |
| `useLocation` | ✅ | `header.jsx`, `AdminPage.jsx` | |
| `useSearchParams` | ✅ | `QuizTypesPage.jsx` | `category`, `quiz`, `q`. |
| Context + `useReducer` | ❌ | — | Pas de `createContext`. |
| Redux Toolkit (`createSlice`, `configureStore`, `useSelector`, `useDispatch`) | ❌ | — | Absent de `package.json` et du code. |
| Zustand (`create`, `set`) | ❌ | — | Absent de `package.json` et du code. |

**Score chapitre 3 : 10/16.**

Les données partagées (quiz, types, scores, compte) passent par des hooks qui rappellent l’API, et par des événements `window` (`QUIZ_CHANGE_EVENT`, `TYPE_CHANGE_EVENT`). Ce n’est pas l’état global du cours.

### Chapitre 4 — Backend

| Notion du cours | Présente ? | Fichier(s) | Remarque |
| --- | --- | --- | --- |
| `"type": "module"` | ✅ | `backend/package.json` ligne 5 | |
| Scripts `start` et `dev` | ✅ | `backend/package.json` lignes 7-9 | |
| `dependencies` et `devDependencies` | ✅ | `backend/package.json` | `nodemon` seul en dev. |
| nodemon | ✅ | script `dev` | |
| Séparation `server.js` / `app.js` | ✅ | `backend/server.js`, `backend/src/app.js` | |
| Dossiers `models`, `routes`, `middleware` | ✅ | `backend/src/` | En plus : `controllers`, `config`, `utils`. Le cours met parfois la logique directement dans les routes. |
| `express()` | ✅ | `app.js` ligne 11 | |
| `app.use(express.json())` | ✅ | `app.js` ligne 19 | Sans option `limit`. |
| `get` / `post` / `put` / `delete` | ✅ | Fichiers `routes/` | `put` n’est pas utilisé. Les modifications passent par `patch`, ce qui reste un verbe REST. |
| `express.Router()` | ✅ | Tous les fichiers de `routes/` | |
| `req.params` | ✅ | Contrôleurs, ex. `quizController.js` `req.params.id` | |
| `req.query` | ✅ | `q`, `category`, `page` dans les contrôleurs et `utils/page.js` | |
| `req.body` | ✅ | Contrôleurs, après validation Zod | |
| Middleware personnalisé et `next()` | ✅ | `middleware/auth.js` : `protect`, `requireAdmin` | |
| Routes `/api/...` | ✅ | `app.js` lignes 22-27 | |
| Codes 200, 201, 204, 400, 401, 403, 404, 500 | ✅ | Contrôleurs et `app.js` | 200 est le défaut de `res.json()`. Présents aussi : 409 (doublon) et 502 (échec de l’IA). |
| `.env`, dotenv, `process.env` | ✅ | `server.js`, `app.js`, `auth.js`, `.env.example` | |
| `.gitignore` pour `.env` et `node_modules` | ✅ | `backend/.gitignore` | `frontend/.gitignore` ignore `node_modules`, pas `.env` (pas de `.env` frontend dans le projet). |
| `mongoose.connect` + `try/catch` + `process.exit` | ✅ | `config/db.js` | `server.js` quitte aussi si `MONGO_URI` ou `JWT_SECRET` manque. |
| Schema, model, `required`, `default`, `trim` | ✅ | `User.js`, `Quiz.js`, `Category.js`, `Result.js` | |
| `find`, `findById`, `create` | ✅ | Contrôleurs | |
| `findByIdAndUpdate` avec `{ new: true, runValidators: true }` | ❌ | — | Les mises à jour font `document.save()` (`quizController.js` lignes 146-150, `categoryController.js`, `adminController.js`). |
| `findByIdAndDelete` | ❌ | — | Suppression par `document.deleteOne()`. |
| `updateOne` | ✅ | `models/Category.js` lignes 50 et 65 | |
| `updateMany` | ❌ | — | Aucune occurrence. |
| `deleteOne` | ✅ | `quizController.js`, `categoryController.js` | Méthode du document, pas `deleteOne` du modèle. |
| `deleteMany` | ✅ | `adminController.js` ligne 179 | Efface les scores d’un utilisateur supprimé. |
| Wrapper async `ah` | ❌ | — | Chaque contrôleur répète `try/catch`. |
| Middleware 404 | ❌ | `app.js` | Une URL d’API inconnue ne reçoit pas un JSON 404. Le 404 actuel concerne une ressource absente (`Quiz not found.`), pas une route absente. |
| Middleware d’erreur `ValidationError` / `CastError` | ❌ | `app.js` lignes 29-37 | Le middleware existe, mais il ne distingue pas ces deux erreurs Mongoose. Les ids sont filtrés avant avec `isValidObjectId`. La validation est faite avec Zod, avant Mongoose. |
| `helmet` | ✅ | `app.js` ligne 17 | |
| CORS | ✅ | `app.js` ligne 18 | Origine : `CLIENT_URL`, pas le nom `CORS_ORIGIN` du cours. |
| Limite de taille du body | ❌ | `app.js` ligne 19 | `express.json()` sans `limit`. |
| bcrypt `hash` / `compare` | ✅ | `authController.js`, `adminController.js`, `seedQuizzes.js` | |
| `select: false` sur le mot de passe | ❌ | `models/User.js` | Le champ s’appelle `passwordHash` et il est toujours chargé. `toPublicUser` ne le renvoie pas. |
| `jwt.sign`, `expiresIn`, `JWT_SECRET` dans `.env` | ✅ | `middleware/auth.js`, `server.js`, `.env.example` | Le secret n’est pas écrit dans le code source. |
| Middleware auth Bearer + `jwt.verify` | ✅ | `middleware/auth.js` lignes 18-35 | |
| `fetch` depuis React, CORS, `Authorization: Bearer` | ✅ | `lib/auth.js` lignes 115-126, `app.js` | |

**Score chapitre 4 : 30/38.** Les 8 absences sont : `findByIdAndUpdate`, `findByIdAndDelete`, `updateMany`, le wrapper `ah`, le middleware 404, les cas `ValidationError` / `CastError`, la limite de taille du JSON, et `select: false`.

---

## Partie 3 — Écarts et bonnes pratiques

### 1. Ce qui est dans le projet, pas dans le cours

- **Zod** (`backend/package.json`). Avant d’écrire en base, les contrôleurs vérifient `req.body` avec un schéma (`safeParse`). Le cours valide plutôt avec les erreurs Mongoose.
- **Contrôleurs séparés des routes.** Le cours montre souvent la fonction directement dans le routeur. Ici la route ne fait que brancher la fonction (`routes/quizzes.js`).
- **Tailwind CSS 4, Radix, class-variance-authority, lucide-react, Sonner.** Ce sont des outils d’interface. Ils ne remplacent pas les notions React du cours.
- **`toPublic...`.** `User.js`, `Quiz.js`, `Category.js` et `Result.js` transforment un document Mongoose en objet simple (`id` au lieu de `_id`). Le client ne reçoit pas le document brut.
- **Pagination.** `utils/page.js` et le composant `Pager`. Le cours CRUD renvoie souvent toute la collection.
- **Rôles.** `player` / `admin`, middleware `requireAdmin`, pages qui redirigent selon le rôle.
- **Populate et aggregation.** `quizController.js` relie un quiz à sa catégorie et compte les parties avec `Result.aggregate`.
- **Événements navigateur** `QUIZ_CHANGE_EVENT` et `TYPE_CHANGE_EVENT` (`saved-quizzes.js`, `quiz-types.js`). Après une création, les listes ouvertes se rechargent sans Redux.
- **Python et Gemini.** `generateController.js` lance `generate_quiz.py`. C’est une fonctionnalité en plus de l’API du cours. Elle demande Python et `pip install -r backend/requirements.txt` sur chaque machine.
- **Morgan.** Journal des requêtes en développement (`app.js`, seulement si `NODE_ENV` n’est pas `production`).
- **Collation** sur les noms (`User.js`, `Category.js`) pour que « Quiz » et « quiz » soient traités comme le même nom unique.
- **Bouton Google simulé** (`auth-screen.jsx` ligne 46). Il affiche un toast et envoie vers `/quiz-types` sans créer de compte ni de token. Ce n’est pas une vraie connexion.

### 2. Ce qui est dans le cours, absent du projet

| Notion absente | Où l’ajouter, simplement |
| --- | --- |
| `useRef` | Un champ recherche qu’on focus au chargement, par exemple dans `profile-screen.jsx`. |
| `useMemo` | Mémoriser le score ou une liste filtrée dans `play-quiz-screen.jsx` si le calcul devenait lourd. Aujourd’hui le filtre du score (ligne 38) est court : ce n’est pas obligatoire. |
| `useCallback` | Stabiliser `choose` dans `play-quiz-screen.jsx` si une liste d’enfants était mémoïsée. |
| `useReducer` | Regrouper `index`, `answers` et `finished` de `play-quiz-screen.jsx` dans un seul reducer. |
| `NavLink` | Remplacer la fonction `active` de `header.jsx` par `<NavLink className={({ isActive }) => ...}>`. |
| `Number(id)` | Inutile tant que les ids sont des ObjectId. À réserver à des ids numériques, ce que ce projet n’a pas. |
| Layout + `Outlet` | Une route parent dans `App.jsx` qui rend `<Header />` et `<Outlet />`, et des routes enfants pour `/home`, `/quizzes`, etc. Aujourd’hui chaque écran répète `<Header />`. |
| Context, Redux Toolkit, Zustand | Un petit `AuthContext` autour de `useAccount` éviterait de rappeler `/api/auth/me` dans `header.jsx`, `AdminPage.jsx`, `DashboardScreen` et `profile-screen.jsx`. Un seul des trois outils du cours suffit. |
| `findByIdAndUpdate(..., { new: true, runValidators: true })` | Dans `updateQuiz` (`quizController.js`), à la place des affectations + `save()`. |
| `findByIdAndDelete` | Dans `deleteQuiz`, à la place de `find` puis `deleteOne`. |
| `updateMany` | Pas de cas actuel évident. Utile si un renommage de catégorie devait modifier plusieurs quiz d’un coup. Ici le quiz garde un ObjectId, donc le nom suit déjà la catégorie. |
| Wrapper `ah` | Une fonction dans `backend/src/middleware/` qui fait `try/catch` et `next(err)`, pour retirer les `try/catch` copiés dans chaque contrôleur. |
| Middleware 404 | Dans `app.js`, **avant** le middleware d’erreur : `app.use((req, res) => res.status(404).json({ message: "Route not found." }))`. |
| `ValidationError` et `CastError` | Dans le middleware d’erreur de `app.js`, deux `if` sur `error.name`, avec un 400. Moins utile ici parce que Zod et `isValidObjectId` filtrent déjà. |
| Limite du body | `app.use(express.json({ limit: "100kb" }))` dans `app.js`. |
| `select: false` | Sur `passwordHash` dans `User.js`, puis `.select("+passwordHash")` seulement dans `login`. |
| `put` | Le cours le cite. Le projet utilise `patch`. On peut le laisser : les deux sont des mises à jour. Il faut savoir l’expliquer. |

### 3. Les six erreurs fréquentes du cours

| Erreur du cours | Dans ce projet ? | Constat |
| --- | --- | --- |
| `<a href>` à la place de `<Link>` | Non | Les changements de page utilisent `Link` ou `navigate`. Les `href` de `index.html` chargent la police et l’icône, pas une route React. |
| Comparer un id d’URL sans `Number()` | Non, pour une autre raison | Les ids sont des chaînes (`useParams` dans `ResultPage.jsx`, puis `findById`). `Number("674a...")` donnerait `NaN`. Ne pas convertir est le bon choix ici. |
| Layout sans `<Outlet />` | Non | Il n’y a pas de Layout. L’erreur ne peut pas se produire. L’inconvénient inverse existe : `<Header />` est copié dans chaque écran. |
| Un Context géant | Non | Il n’y a aucun Context. |
| Muter le state avec `push` | Non | `cards.push` (`dashboard-screen.jsx` ligne 36) et `types.push` (`quiz-types.js` ligne 84) visent des tableaux locaux, pas le state. Les `setState` utilisent des copies (`{ ...old }`, `.map`, `[...old, item]`). |
| Tout mettre en état global | Non | L’index du quiz, l’ouverture d’un menu ou d’un dialogue restent dans `useState` local. |

### 4. Sécurité

| Point | Constat dans le code |
| --- | --- |
| `.env` ignoré par Git | Oui pour le backend : `backend/.gitignore` contient `.env` et `node_modules`. Le modèle public est `.env.example`, avec `JWT_SECRET` vide. |
| Mots de passe en clair | Non. Inscription et admin font `bcrypt.hash(..., 10)`. La connexion fait `bcrypt.compare`. Le seed hash une valeur aléatoire (`seedQuizzes.js`). `toPublicUser` ne renvoie pas `passwordHash`. |
| `JWT_SECRET` hors du code | Oui. `server.js` s’arrête si la variable manque. `getJwtSecret()` lit `process.env.JWT_SECRET`. |
| Pile d’erreur renvoyée au client | Non. Les `catch` font `console.error` puis `res.status(500).json({ message: "Something went wrong." })`. Le middleware de `app.js` fait pareil. |
| Stockage du token | Le token est dans `localStorage` (`lib/auth.js`, clé `quizup_token`), avec l’id et le rôle. Un script injecté dans la page pourrait le lire. Le cours considère ce stockage comme risqué par rapport à un cookie `httpOnly`, qui n’est pas utilisé ici. |
| Déconnexion | `header.jsx` ligne 66 envoie vers `/login` sans `localStorage.removeItem`. Le token reste. Une visite directe à `/home` reconnecte la personne sans nouveau mot de passe. |
| `select: false` | Absent. Le hash n’est pas dans les réponses JSON, mais il est lu en mémoire à chaque `find`. |
| Taille du JSON | `express.json()` sans limite explicite. |
| Helmet et CORS | Présents. CORS n’autorise que `CLIENT_URL` (ou `http://localhost:5173`). |
| Droits | Un joueur ne modifie pas le quiz d’un autre (`quizController.js` lignes 135 et 165). L’admin est vérifié par `requireAdmin` et, côté React, par `AdminPage`. |

Le bouton « Continue with Google » ne pose pas de token. Il ouvre seulement `/quiz-types`, qui est une page consultable sans compte. Ce n’est pas une faille de connexion, parce qu’aucune session n’est créée. Il ne faut pas le présenter comme une vraie authentification.

---

## Partie 4 — Synthèse

### Scores

| Chapitre | Score | Lecture |
| --- | --- | --- |
| 1 — React de base | **9/9** | Le socle du cours est en place partout. |
| 2 — Hooks et données | **5/9** | `useEffect`, `fetch`, formulaires et hooks perso sont solides. Les quatre hooks « avancés » du cours ne sont pas utilisés. |
| 3 — Navigation et état global | **10/16** | Le routeur est réel (protection, 404, paramètres). `NavLink`, `Outlet`, `Number(id)` et les trois solutions d’état global manquent. |
| 4 — Backend | **30/38** | API, MongoDB, JWT et bcrypt sont là. Il manque surtout les helpers que le cours écrit toujours de la même façon : `ah`, 404, `findByIdAndUpdate`, `select: false`, limite du body. |

### Cinq points forts

1. **L’API ressemble à un vrai service du chapitre 4.** Routes sous `/api`, codes HTTP, validation, hash, JWT, Helmet et CORS sont branchés ensemble, pas seulement montrés dans un exemple isolé.
2. **Les hooks personnalisés évitent de copier `fetch` dans chaque écran.** `useSavedQuizzes`, `useQuizTypes` et `useResults` gèrent le chargement, l’erreur et le nettoyage.
3. **Les routes protégées existent des deux côtés.** React redirige avec `Navigate`. Express revérifie le Bearer avec `protect`. Cacher un bouton ne suffit pas : l’API refuse aussi.
4. **Le state local n’est pas muté.** Les mises à jour passent par des copies. Les six erreurs fréquentes du cours ne sont pas commises.
5. **Le client ne reçoit pas le document Mongoose brut.** `toPublicUser` retire le hash, et les réponses d’erreur 500 ne contiennent pas la pile.

### Cinq améliorations pour coller davantage au cours

1. **Un layout avec `<Outlet />` dans `App.jsx`.** Un seul `Header`, des routes enfants. Ça montre le chapitre 3 et supprime la répétition actuelle.
2. **`NavLink` dans `header.jsx`.** Remplacer la fonction `active` par `isActive`. C’est le composant prévu par le cours pour le lien courant.
3. **Un `AuthContext` (ou Redux, ou Zustand — un seul).** Aujourd’hui `/api/auth/me` est appelé depuis plusieurs composants. Le chapitre 3 demande un état global par sujet, pas un Context géant : un contexte « compte » suffit.
4. **Le middleware 404 et le wrapper `ah` dans `app.js`.** Les contrôleurs répètent le même `try/catch`. Le cours centralise ça, et ajoute les cas `ValidationError` et `CastError`.
5. **`select: false`, une vraie déconnexion, et `express.json({ limit })`.** Effacer `quizup_token` dans le bouton Log out de `header.jsx`. Masquer `passwordHash` dans `User.js`. Limiter le JSON dans `app.js`.

### Schéma du flux

```mermaid
flowchart TD
  subgraph react [React - Vite - port 5173]
    pages[Pages et écrans]
    authjs["lib/auth.js"]
    pages --> authjs
  end

  subgraph express [Express - port 5000]
    appjs["app.js"]
    protect["middleware protect"]
    controllers[Contrôleurs]
    appjs --> protect
    protect --> controllers
  end

  subgraph data [Données]
    mongoose[Mongoose]
    mongo[(MongoDB)]
    mongoose --> mongo
  end

  authjs -->|"fetch JSON + Authorization Bearer"| appjs
  controllers --> mongoose
  controllers -->|"POST /api/quizzes/generate"| python["generate_quiz.py"]
  python --> gemini[Service Gemini]
```

Parcours du token :

1. `auth-screen.jsx` envoie le mot de passe en JSON à `POST /api/auth/login` (ou `/signup`). Le mot de passe n’est pas stocké dans le navigateur.
2. `authController.js` compare avec bcrypt, puis `signToken` crée un JWT signé avec `JWT_SECRET` et une durée `JWT_EXPIRES_IN`.
3. Le navigateur garde ce JWT dans `localStorage` (`setToken`).
4. Chaque appel protégé passe par `apiFetch(..., { auth: true })`, qui ajoute `Authorization: Bearer <token>`.
5. `protect` vérifie la signature, charge l’utilisateur, refuse un compte désactivé, puis appelle `next()`.
6. Le bouton Log out actuel ne retire pas cette clé : la session reste jusqu’à ce que le token expire ou que le stockage soit vidé.
