# Rapport des notions du cours dans QuizUp

QuizUp est une application de quiz : React (Vite) dans `frontend/`, Express et Mongoose dans `backend/`. On s’inscrit, on joue, on crée un quiz, un admin gère les comptes, et une génération par IA appelle un script Python hors cours (`backend/ai`).

Les imports React Router viennent de `react-router-dom` (version 7), pas du paquet `react-router` seul. C’est le paquet prévu pour une application dans le navigateur.

| Chapitre | Notions utilisées |
| --- | --- |
| 1 — React de base | 7/7 |
| 2 — Interactivité et Hooks | 13/20 |
| 3 — Navigation et état | 12/17 |
| 4 — Backend | 16/20 |

Le score d’un chapitre est le nombre de lignes ✅ de son tableau. Les cinq Hooks `useRef`, `useMemo`, `useCallback`, `useReducer` et `useContext` sont absents. L’état partagé passe par des hooks qui rappellent l’API. Il n’y a pas de wrapper `ah` : chaque contrôleur a son `try/catch`. Zod vérifie les données avant Mongoose, donc `ValidationError` et `CastError` ne sont pas traités.

---

## 1. Tableau récapitulatif

### Chapitre 1

| Notion | Utilisée | Fichier principal |
| --- | --- | --- |
| Composant fonctionnel et composition | ✅ | `frontend/src/App.jsx` |
| JSX | ✅ | `frontend/src/App.jsx` |
| Props | ✅ | `frontend/src/components/quizup/question-editor.jsx` |
| Point d’entrée (`createRoot`, `StrictMode`, `#root`) | ✅ | `frontend/src/main.jsx` |
| Flux parent vers enfant | ✅ | `frontend/src/pages/QuizTypesPage.jsx` |
| `useState` | ✅ | `frontend/src/components/quizup/header.jsx` |
| Vite | ✅ | `frontend/package.json` |

### Chapitre 2

| Notion | Utilisée | Fichier principal |
| --- | --- | --- |
| Événements (`onClick`, `onChange`, `onSubmit`, `preventDefault`, `target.value`) | ✅ | `frontend/src/components/quizup/generate-screen.jsx` |
| `onKeyDown` | ❌ | — |
| Passer un argument au gestionnaire | ✅ | `frontend/src/components/quizup/pager.jsx` |
| Formulaire contrôlé | ✅ | `frontend/src/components/quizup/generate-screen.jsx` |
| Un seul state objet pour plusieurs champs | ✅ | `frontend/src/components/quizup/admin-screen.jsx` |
| Champ non contrôlé (`FormData`) | ✅ | `frontend/src/components/quizup/auth-screen.jsx` |
| Rendu conditionnel | ✅ | `frontend/src/pages/DashboardPage.jsx` |
| `map` avec `key`, `filter`, `find`, `some`, `slice` | ✅ | `frontend/src/components/quizup/create-quiz-dialog.jsx` |
| `reduce` | ❌ | — |
| Mise à jour sans mutation | ✅ | `frontend/src/components/quizup/create-quiz-dialog.jsx` |
| Mise à jour fonctionnelle `setX(prev => ...)` | ✅ | `frontend/src/components/quizup/play-quiz-screen.jsx` |
| `useEffect` et nettoyage | ✅ | `frontend/src/lib/search-page.js` |
| `fetch` avec chargement et erreur | ✅ | `frontend/src/lib/saved-quizzes.js` |
| `useRef` | ❌ | — |
| `useMemo` | ❌ | — |
| `useCallback` | ❌ | — |
| `useReducer` | ❌ | — |
| `useContext` | ❌ | — |
| Hooks personnalisés | ✅ | `frontend/src/lib/auth.js` |
| Règles des Hooks | ✅ | `frontend/src/components/quizup/header.jsx` |

### Chapitre 3

| Notion | Utilisée | Fichier principal |
| --- | --- | --- |
| `BrowserRouter` | ✅ | `frontend/src/main.jsx` |
| `Routes` et `Route` | ✅ | `frontend/src/App.jsx` |
| Route `index` | ❌ | — |
| `useParams` | ✅ | `frontend/src/pages/ResultPage.jsx` |
| `Link` et `NavLink` (`isActive`, `end`) | ✅ | `frontend/src/components/quizup/header.jsx` |
| Layout et `Outlet` | ✅ | `frontend/src/App.jsx` |
| Route 404 `path="*"` | ✅ | `frontend/src/App.jsx` |
| `useNavigate` | ✅ | `frontend/src/components/quizup/header.jsx` |
| `navigate(-1)` | ❌ | — |
| `Navigate` et `replace` | ✅ | `frontend/src/App.jsx` |
| Route protégée | ✅ | `frontend/src/App.jsx` |
| `useLocation` | ✅ | `frontend/src/components/quizup/header.jsx` |
| `useSearchParams` | ✅ | `frontend/src/App.jsx` |
| Context + `useReducer` | ❌ | — |
| Redux Toolkit | ❌ | — |
| Zustand | ❌ | — |
| État local, partagé, global | ✅ | `frontend/src/lib/auth.js` |

### Chapitre 4

| Notion | Utilisée | Fichier principal |
| --- | --- | --- |
| `package.json`, scripts, nodemon | ✅ | `backend/package.json` |
| Séparation des dossiers | ✅ | `backend/server.js` et `backend/src/` |
| `express()`, JSON limité, `listen` | ✅ | `backend/src/app.js` |
| `Router` et verbes HTTP | ✅ | `backend/src/routes/quizzes.js` |
| `req.params`, `req.query`, `req.body` | ✅ | `backend/src/controllers/quizController.js` |
| `res.json` et `res.status` | ✅ | `backend/src/controllers/authController.js` |
| `res.sendStatus` | ❌ | — |
| Codes 200, 201, 204, 400, 401, 403, 404, 409, 413, 500 | ✅ | voir le détail |
| Middleware `next`, erreur, 404 | ✅ | `backend/src/app.js` et `backend/src/middleware/auth.js` |
| Wrapper `ah` | ❌ | — |
| `.env`, dotenv, `.gitignore` | ✅ | `backend/server.js` |
| Contrôle de `MONGO_URI` et `JWT_SECRET` | ✅ | `backend/server.js` |
| Mongoose : connexion, schéma, `select: false` | ✅ | `backend/src/config/db.js` et `backend/src/models/User.js` |
| CRUD Mongoose utilisé | ✅ | `backend/src/controllers/quizController.js` |
| `findByIdAndUpdate`, `findByIdAndDelete`, `updateMany` | ❌ | — |
| Validation Zod | ✅ | `backend/src/controllers/authController.js` |
| `ValidationError` et `CastError` | ❌ | — |
| Helmet, CORS, limite du body | ✅ | `backend/src/app.js` |
| bcrypt, JWT, `protect`, `requireAdmin` | ✅ | `backend/src/middleware/auth.js` |
| `fetch`, token, `localStorage`, Log out | ✅ | `frontend/src/lib/auth.js` |

---

## 2. Notions utilisées

### Chapitre 1

### Composant fonctionnel et composition (chapitre 1)

- **Dans mon projet, elle sert à :** chaque écran est une fonction qui renvoie du JSX. `App` ne dessine pas les quiz : il compose les pages. Une page, par exemple `DashboardPage`, compose ensuite `HomeScreen`. On peut ainsi changer la barre de navigation sans réécrire le contenu.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 21 à 26 (composant `Layout`, appelé par `App` à la ligne 43)
- **Extrait :**

```jsx
  return (
    <>
      <Header defaultCategory={category || "Programming"} />
      <Outlet />
    </>
  );
```

- **Autres endroits :** toutes les pages dans `frontend/src/pages/` et les écrans dans `frontend/src/components/quizup/`.
- **Différence avec le cours :** `Layout` et `RouteProtegee` sont dans le même fichier que `App`, pas dans un fichier `Layout.jsx` séparé.

### JSX (chapitre 1)

- **Dans mon projet, elle sert à :** décrire l’interface comme du HTML, tout en glissant des valeurs JavaScript entre accolades. `className` remplace `class`. Les fragments `<>...</>` groupent le header et la page sans ajouter une `div` inutile, ce qui laisse le header sticky tel qu’il est dans le CSS.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 21 à 26 et 38 à 64
- **Extrait :**

```jsx
return (
  <>
    <Header defaultCategory={category || "Programming"} />
    <Outlet />
  </>
);
```

- **Autres endroits :** tous les fichiers `.jsx`.

### Props (chapitre 1)

- **Dans mon projet, elle sert à :** le parent donne au composant enfant ce qu’il doit afficher ou faire. L’éditeur de question reçoit le texte, le numéro, l’erreur, et deux fonctions `onChange` et `onDelete`. Il ne va pas chercher ces données tout seul. `Header` a une valeur par défaut : si personne ne donne de catégorie, c’est `"Programming"`.
- **Où la trouver :** `frontend/src/components/quizup/question-editor.jsx`, ligne 4 (composant `QuestionEditor`) ; défaut dans `frontend/src/components/quizup/header.jsx`, ligne 8
- **Extrait :**

```jsx
export function QuestionEditor({ question, number, error, onChange, onDelete }) {
  return <section className="question-card" aria-label={`Question ${number}`}>
```

- **Autres endroits :** `Pager` (`page`, `pages`, `onPage`), `PlayQuizScreen` (`category`, `quizId`), `AdminScreen` (`section`), `AuthScreen` (`mode`).

### Point d’entrée (chapitre 1)

- **Dans mon projet, elle sert à :** le navigateur charge `index.html`. La seule balise utile pour React est `<div id="root">`. `main.jsx` y accroche l’application. `StrictMode` aide à repérer des effets lancés deux fois en développement. Sans ce branchement, aucun écran QuizUp ne s’affiche.
- **Où la trouver :** `frontend/src/main.jsx`, lignes 1 à 13, et `frontend/index.html`, lignes 14 à 15
- **Extrait :**

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

- **Autres endroits :** aucun.

### Flux unidirectionnel (chapitre 1)

- **Dans mon projet, elle sert à :** la page lit l’URL, puis passe la catégorie et l’id du quiz à l’écran de jeu. L’enfant affiche ces valeurs. S’il doit prévenir le parent, il appelle une fonction reçue en prop (`onChange`, `onPage`), il ne modifie pas les variables du parent.
- **Où la trouver :** `frontend/src/pages/QuizTypesPage.jsx`, lignes 28 à 29
- **Extrait :**

```jsx
if (category && quiz) return <PlayQuizScreen category={category} quizId={quiz} />;
if (category || q) return <QuizListScreen category={category ?? ""} search={q ?? ""} />;
```

- **Autres endroits :** `create-quiz-dialog.jsx` passe `onChange` à `QuestionEditor` ; `AdminPage` passe `section` à `AdminScreen`.

### useState (chapitre 1)

- **Dans mon projet, elle sert à :** mémoriser ce qui change sans recharger la page. Dans le header, `menuOpen` ouvre le menu du compte et `createOpen` ouvre la fenêtre de création. Au clic, le setter demande à React de réafficher le composant.
- **Où la trouver :** `frontend/src/components/quizup/header.jsx`, lignes 9 à 10 (composant `Header`)
- **Extrait :**

```jsx
const [menuOpen, setMenuOpen] = useState(false);
const [createOpen, setCreateOpen] = useState(false);
```

- **Autres endroits :** `play-quiz-screen.jsx` (question en cours, réponses), `generate-screen.jsx` (prompt, attente), `admin-screen.jsx` (brouillon d’utilisateur).

### Vite (chapitre 1)

- **Dans mon projet, elle sert à :** lancer le site de développement et produire la version à déployer. `npm run dev` démarre Vite sur le port 5173, le même port que l’API autorise dans `CLIENT_URL`. Le plugin React permet d’écrire du JSX. Le rechargement à chaud (HMR) est celui de Vite : il n’y a pas de code QuizUp qui l’appelle.
- **Où la trouver :** `frontend/package.json`, lignes 6 à 9, et `frontend/vite.config.js`, lignes 5 à 7
- **Extrait :**

```js
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview"
}
```

- **Autres endroits :** `frontend/vite.config.js`.
- **Différence avec le cours :** Tailwind est branché dans `vite.config.js`. Ce n’est pas une notion du chapitre 1.

### Chapitre 2

### Événements (chapitre 2)

- **Dans mon projet, elle sert à :** relier les actions de la personne à l’état. Sur « Generate », `onSubmit` empêche le rechargement de la page, `onChange` copie le texte du prompt dans le state. Le bouton n’est cliquable que si la génération n’est pas déjà en cours (`disabled={busy}`).
- **Où la trouver :** `frontend/src/components/quizup/generate-screen.jsx`, lignes 20 et 50 à 54 (fonction `submit`, composant `GenerateScreen`)
- **Extrait :**

```jsx
<form className="generate-form" onSubmit={submit}>
  <label className="field-label" htmlFor="generate-prompt">Prompt</label>
  <textarea id="generate-prompt" className="quiz-input prompt-box" value={prompt} maxLength={500} placeholder="A short quiz about the planets of the solar system" onChange={(event) => setPrompt(event.target.value)} />
```

- **Autres endroits :** `auth-screen.jsx`, `admin-screen.jsx`, `play-quiz-screen.jsx`, `pager.jsx`.
- **Différence avec le cours :** `onKeyDown` n’apparaît dans aucun fichier de `frontend/src`.

### Passer un argument à un gestionnaire (chapitre 2)

- **Dans mon projet, elle sert à :** le composant `Pager` ne connaît pas la liste des quiz. Il prévient le parent de la nouvelle page. La flèche `() => onPage(page - 1)` fixe la valeur au moment du clic. Sans cela, `onPage` serait appelé tout de suite, au rendu.
- **Où la trouver :** `frontend/src/components/quizup/pager.jsx`, ligne 7 (composant `Pager`)
- **Extrait :**

```jsx
<Button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>
  Previous
</Button>
```

- **Autres endroits :** suppression d’un quiz (`onClick={() => remove(quiz.id, quiz.title)}` dans `quiz-list-screen.jsx`).

### Formulaires contrôlés (chapitre 2)

- **Dans mon projet, elle sert à :** le champ affiche exactement la valeur du state. Pour générer un quiz, le prompt et la catégorie sont des states. React est la source de vérité : on peut limiter la longueur, afficher une erreur, et désactiver le bouton pendant l’attente.
- **Où la trouver :** `frontend/src/components/quizup/generate-screen.jsx`, lignes 13 à 16 et 52 à 54
- **Extrait :**

```jsx
const [prompt, setPrompt] = useState("");
const [category, setCategory] = useState("");
const [error, setError] = useState("");
const [busy, setBusy] = useState(false);
```

- **Autres endroits :** recherches dans `profile-screen.jsx`, `quiz-list-screen.jsx`, `category-screen.jsx` ; édition dans `question-editor.jsx`.

### Un seul state objet pour plusieurs champs (chapitre 2)

- **Dans mon projet, elle sert à :** le formulaire admin « nouvel utilisateur » a un username, un email, un mot de passe et un rôle. Un seul objet `draft` les garde ensemble. Chaque frappe recopie l’objet et ne change qu’un champ, avec le spread.
- **Où la trouver :** `frontend/src/components/quizup/admin-screen.jsx`, ligne 42 et lignes 182 à 185 (composant `AdminScreen`)
- **Extrait :**

```jsx
const [draft, setDraft] = useState({ username: "", email: "", password: "", role: "player" });
onChange={(event) => setDraft({ ...draft, username: event.target.value })}
```

- **Autres endroits :** aucun autre formulaire ne regroupe tous ses champs dans un seul objet. La création de quiz utilise plusieurs states (`title`, `description`, `questions`).

### Champ non contrôlé et FormData (chapitre 2)

- **Dans mon projet, elle sert à :** l’inscription et la connexion ne lient pas chaque champ à un state. Au submit, `FormData` lit les champs qui ont un attribut `name`. Seuls le message d’erreur, l’attente et l’œil du mot de passe sont dans le state.
- **Où la trouver :** `frontend/src/components/quizup/auth-screen.jsx`, lignes 16 à 20 (fonction `submit`)
- **Extrait :**

```jsx
async function submit(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const username = String(data.get("username") || "").trim();
  const password = String(data.get("password") || "");
}
```

- **Autres endroits :** aucun.
- **Différence avec le cours :** le cours insiste sur les formulaires contrôlés. Ici, login et signup sont l’exception.

### Rendu conditionnel (chapitre 2)

- **Dans mon projet, elle sert à :** ne pas afficher l’accueil joueur tant que le rôle n’est pas connu, et envoyer un admin vers `/admin`. Trois formes sont utilisées : `if` avec `return`, le ternaire, et `&&`.
- **Où la trouver :** `frontend/src/pages/DashboardPage.jsx`, lignes 11 à 13
- **Extrait :**

```jsx
if (!ready) return null;
if (account?.role === "admin") return <Navigate to="/admin" replace />;
return <HomeScreen />;
```

- **Autres endroits :** `{error && ...}` dans `auth-screen.jsx` ; ternaire dans `question-editor.jsx` ligne 7 ; `signup &&` pour le champ email.

### Listes (chapitre 2)

- **Dans mon projet, elle sert à :** afficher les questions d’un quiz, les types, les liens du menu. `key` aide React à reconnaître chaque ligne. `filter` retire une question supprimée. `some` vérifie qu’un type existe déjà. `slice` garde les quatre quiz de la page d’accueil. `find` sert côté validation et dans les tableaux d’erreurs, pas comme méthode de liste de quiz à l’écran principal.
- **Où la trouver :** `frontend/src/components/quizup/create-quiz-dialog.jsx`, lignes 142 à 147
- **Extrait :**

```jsx
{questions.map((question, index) => (
  <QuestionEditor
    key={question.id}
    question={question}
    number={index + 1}
    error={errors[question.id]}
    onChange={(next) => { setQuestions((old) => old.map((item) => item.id === next.id ? next : item)); setErrors((old) => ({ ...old, [next.id]: "" })); }}
    onDelete={() => setQuestions((old) => old.filter((item) => item.id !== question.id))}
```

- **Autres endroits :** `home-screen.jsx` ligne 18 (`slice`) ; `generate-screen.jsx` (`map` avec `key={item.id}`) ; `lib/quiz.js` ligne 14 (`some`).
- **Différence avec le cours :** `reduce` n’est pas utilisé dans `frontend/src` ni dans `backend/src`.

### Mise à jour du state sans mutation (chapitre 2)

- **Dans mon projet, elle sert à :** ne pas modifier le tableau déjà affiché. Ajouter une question crée un nouveau tableau. Modifier une question crée un nouveau tableau avec `map`. Changer le brouillon admin crée un nouvel objet avec `{ ...draft, username }`.
- **Où la trouver :** `frontend/src/components/quizup/create-quiz-dialog.jsx`, lignes 142 et 147
- **Extrait :**

```jsx
<Button variant="quizOutline" className="add-question" onClick={() => { setQuestions((old) => [...old, newQuestion()]); setErrors((old) => ({ ...old, questions: "" })); }}><Plus />Add Question</Button>
```

- **Autres endroits :** `admin-screen.jsx` ligne 182 ; `question-editor.jsx` recopie `options` avec `map`.

### Mise à jour fonctionnelle (chapitre 2)

- **Dans mon projet, elle sert à :** enregistrer la réponse choisie pour la question en cours sans effacer les réponses déjà données. La fonction reçoit l’objet précédent `old` et en renvoie un nouveau.
- **Où la trouver :** `frontend/src/components/quizup/play-quiz-screen.jsx`, ligne 40 (fonction `choose`)
- **Extrait :**

```jsx
setAnswers((old) => ({ ...old, [question.id]: optionIndex }));
```

- **Autres endroits :** `setErrors((old) => ...)` et `setQuestions((old) => ...)` dans `create-quiz-dialog.jsx`.

### useEffect, dépendances et nettoyage (chapitre 2)

- **Dans mon projet, elle sert à :** attendre 300 ms après la frappe avant de relancer la recherche, pour ne pas appeler l’API à chaque lettre. Le `return` annule le minuteur si la personne tape encore. Le tableau `[value, delay]` redémarre l’effet seulement quand ces valeurs changent.
- **Où la trouver :** `frontend/src/lib/search-page.js`, lignes 5 à 8 (hook `useDebounced`)
- **Extrait :**

```jsx
useEffect(() => {
  const id = setTimeout(() => setDebounced(value), delay);
  return () => clearTimeout(id);
}, [value, delay]);
```

- **Autres endroits :** `lib/saved-quizzes.js` lignes 69 à 74 (retire un écouteur) ; `lib/auth.js` dans `useAccount` (flag `cancelled`) ; `header.jsx` ligne 17 ferme le menu quand l’URL change.

### fetch, chargement et erreur (chapitre 2)

- **Dans mon projet, elle sert à :** remplir les listes de quiz depuis l’API. Le hook garde trois informations : les quiz, `ready` (la requête est finie) et `error` (le message à montrer). L’écran peut afficher un vide, une erreur, ou les cartes.
- **Où la trouver :** `frontend/src/lib/saved-quizzes.js`, lignes 35 à 75 (hook `useSavedQuizzes`)
- **Extrait :**

```jsx
const [quizzes, setQuizzes] = useState([]);
const [ready, setReady] = useState(!enabled);
const [error, setError] = useState("");
apiFetch(`/api/quizzes?${query}`)
```

- **Autres endroits :** `lib/auth.js` (`apiFetch`, `loginRequest`) ; `lib/quiz-types.js` ; `lib/results.js` ; `admin-screen.jsx`.
- **Différence avec le cours :** les noms sont `ready` et `error`, pas `loading`. `ready === false` veut dire « pas encore chargé ».

### Hooks personnalisés (chapitre 2)

- **Dans mon projet, elle sert à :** éviter de recopier `fetch`, le chargement et l’erreur dans chaque écran. Le nom commence par `use`, donc React les traite comme des Hooks.
- **Où la trouver :** déclaration principale du compte dans `frontend/src/lib/auth.js`, ligne 34 (`useAccount`)
- **Extrait :**

```jsx
export function useAccount() {
  const [account, setAccount] = useState(() => {
    const role = getToken() ? storedRole() : "";
    return role ? { role } : null;
  });
```

- **Autres endroits :** `useSavedQuizzes` et `useQuiz` (`lib/saved-quizzes.js`) ; `useQuizTypes` (`lib/quiz-types.js`) ; `useResults` et `useResult` (`lib/results.js`) ; `useDebounced` et `useSearchPage` (`lib/search-page.js`).

### Règles des Hooks (chapitre 2)

- **Dans mon projet, elle sert à :** garantir que React retrouve le même state à chaque affichage. Dans `Header`, `useState`, `useAccount`, `useNavigate`, `useLocation` et `useEffect` sont appelés au début de la fonction, avant tout `if`. Aucun Hook n’est dans une condition ou une boucle.
- **Où la trouver :** `frontend/src/components/quizup/header.jsx`, lignes 9 à 17
- **Extrait :**

```jsx
const [menuOpen, setMenuOpen] = useState(false);
const [createOpen, setCreateOpen] = useState(false);
const { account, ready } = useAccount();
const navigate = useNavigate();
const location = useLocation();
useEffect(() => setMenuOpen(false), [location.pathname]);
```

- **Autres endroits :** les pages et les hooks de `frontend/src/lib/`.

### Chapitre 3

### BrowserRouter (chapitre 3)

- **Dans mon projet, elle sert à :** faire correspondre l’URL du navigateur (`/quizzes`, `/login`) aux pages React, sans recharger tout le site. Il entoure `App` une seule fois, dans le point d’entrée, pour que tous les `Link` et `useNavigate` fonctionnent.
- **Où la trouver :** `frontend/src/main.jsx`, lignes 3 et 9 à 11
- **Extrait :**

```jsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

- **Autres endroits :** aucun.
- **Différence avec le cours :** l’import vient de `react-router-dom`.

### Routes et Route (chapitre 3)

- **Dans mon projet, elle sert à :** déclarer l’adresse de chaque page. `path` est l’URL, `element` est le composant. `/` est l’inscription, `/login` la connexion, `/quizzes` la liste.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 39 à 61 (fonction `App`)
- **Extrait :**

```jsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="/quizzes" element={<QuizzesPage />} />
</Routes>
```

- **Autres endroits :** aucun autre `<Routes>`.
- **Différence avec le cours :** il n’y a pas de `<Route index ... />`. La page d’accueil est `path="/"`.

### useParams (chapitre 3)

- **Dans mon projet, elle sert à :** ouvrir un score précis. L’URL `/profile/abc123` donne `id = "abc123"`. Cet id est une chaîne MongoDB, passée à `ResultScreen`, qui appelle l’API. On ne le convertit pas avec `Number()`, parce que ce n’est pas un nombre.
- **Où la trouver :** `frontend/src/pages/ResultPage.jsx`, lignes 6 et 10, route déclarée dans `App.jsx` ligne 58
- **Extrait :**

```jsx
const { id } = useParams();
return <ResultScreen resultId={id} />;
```

- **Autres endroits :** aucun autre `useParams`. Les quiz ouverts utilisent `useSearchParams` (`?quiz=`), pas un segment `:id`.

### Link et NavLink (chapitre 3)

- **Dans mon projet, elle sert à :** changer de page sans recharger le navigateur. `NavLink` sait si le lien est la page courante grâce à `isActive`, et ajoute alors la classe `nav-link active` (texte blanc, fond bleu). `end` sur Dashboard admin évite qu’il reste allumé sur `/admin/users`.
- **Où la trouver :** `frontend/src/components/quizup/header.jsx`, lignes 25 à 34 (composant `Header`)
- **Extrait :**

```jsx
<NavLink
  to="/admin"
  end
  className={({ isActive }) =>
    isActive ? "nav-link active" : "nav-link"
  }
>
```

- **Autres endroits :** `Link` dans `auth-screen.jsx`, `NotFoundPage.jsx`, `home-screen.jsx`, `play-quiz-screen.jsx`.
- **Différence avec le cours :** le logo et les liens « Log in / Sign Up » restent des `Link`, parce qu’ils n’ont pas besoin d’un état actif.

### Layout et Outlet (chapitre 3)

- **Dans mon projet, elle sert à :** afficher le header une seule fois. Les pages enfants (accueil, quiz, profil, admin) s’affichent à la place de `<Outlet />`. Quand on passe de `/quizzes` à `/quiz-types`, le header reste, seul le contenu change.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 17 à 26 et 43 à 56
- **Extrait :**

```jsx
function Layout() {
  const [params] = useSearchParams();
  const category = params.get("category")?.trim();

  return (
    <>
      <Header defaultCategory={category || "Programming"} />
      <Outlet />
```

- **Autres endroits :** `result-screen.jsx` garde son propre `<Header />`, parce que `/profile/:id` est hors de ce Layout.
- **Différence avec le cours :** la route parent du Layout n’a pas de `path`. Les enfants ont des chemins absolus (`/home`, `/quizzes`).

### Route 404 (chapitre 3)

- **Dans mon projet, elle sert à :** afficher « Page not found » pour une URL qui ne correspond à aucune page, par exemple `/page-inconnue`. Elle est en dernier, hors du Layout, donc sans le menu QuizUp.
- **Où la trouver :** `frontend/src/App.jsx`, ligne 61, écran dans `frontend/src/pages/NotFoundPage.jsx`
- **Extrait :**

```jsx
<Route path="*" element={<NotFoundPage />} />
```

- **Autres endroits :** le 404 de l’API est une autre notion, dans `backend/src/app.js`.

### useNavigate (chapitre 3)

- **Dans mon projet, elle sert à :** quitter une page depuis un bouton, pas depuis un lien. Après « Log out », on va sur `/login`. `replace: true` retire la page protégée de l’historique : le bouton Retour ne la réaffiche pas.
- **Où la trouver :** `frontend/src/components/quizup/header.jsx`, lignes 12 et 134
- **Extrait :**

```jsx
<Button variant="ghost" className="w-full justify-start" onClick={() => { setMenuOpen(false); clearSession(); navigate("/login", { replace: true }); }}><LogOut />Log out</Button>
```

- **Autres endroits :** `auth-screen.jsx` après une connexion réussie (`navigate` vers `/home` ou `/admin`).
- **Différence avec le cours :** `navigate(-1)` n’est pas utilisé. Le retour se fait avec des `Link` (« Back »).

### Navigate (chapitre 3)

- **Dans mon projet, elle sert à :** rediriger pendant le rendu, quand une condition est vraie. Sans token, `RouteProtegee` envoie vers `/login`. Un admin qui ouvre `/home` est envoyé vers `/admin`. `replace` évite d’empiler ces adresses dans l’historique.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 29 à 33, et `frontend/src/pages/DashboardPage.jsx`, ligne 12
- **Extrait :**

```jsx
if (!getToken()) {
  return <Navigate to="/login" replace />;
}
```

- **Autres endroits :** `QuizzesPage` vers `/admin/quizzes` ; `QuizTypesPage` vers `/admin/categories` ; `AdminPage` vers `/home` si le rôle n’est pas admin ; `/create-quiz` vers `/quiz-types`.

### Route protégée (chapitre 3)

- **Dans mon projet, elle sert à :** écrire une seule fois « sans token, direction login ». Les pages `/home`, `/generate`, `/profile`, `/admin` et le détail d’un score en sont les enfants. `/quizzes` et `/quiz-types` restent dehors : on peut les lire sans compte.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 29 à 34 et 46 à 59 (composant `RouteProtegee`)
- **Extrait :**

```jsx
function RouteProtegee() {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
```

- **Autres endroits :** aucun.
- **Différence avec le cours :** le slide passe une prop `user`. Ici le test est `getToken()`, le même critère que `loggedIn` dans le header (`Boolean(getToken())`). Le rôle admin est encore vérifié dans les pages, pas dans `RouteProtegee`.

### useLocation (chapitre 3)

- **Dans mon projet, elle sert à :** connaître l’URL actuelle. Le header ferme le menu du compte dès que le chemin change. Il masque aussi le badge « Admin » quand on est déjà dans `/admin`.
- **Où la trouver :** `frontend/src/components/quizup/header.jsx`, lignes 13, 17 et 126
- **Extrait :**

```jsx
const location = useLocation();
useEffect(() => setMenuOpen(false), [location.pathname]);
```

- **Autres endroits :** `AdminPage.jsx` choisit la section (stats, users, quizzes, categories) avec `useLocation().pathname`.

### useSearchParams (chapitre 3)

- **Dans mon projet, elle sert à :** lire `?category=Math` pour que le bouton « Create a Quiz » propose déjà ce type. La même URL décide aussi, dans `QuizTypesPage`, si on voit la grille des types, la liste, ou le quiz à jouer.
- **Où la trouver :** `frontend/src/App.jsx`, lignes 18 à 23 (fonction `Layout`)
- **Extrait :**

```jsx
const [params] = useSearchParams();
const category = params.get("category")?.trim();
return (
  <>
    <Header defaultCategory={category || "Programming"} />
```

- **Autres endroits :** `frontend/src/pages/QuizTypesPage.jsx` lit `category`, `quiz` et `q`.

### État local, partagé et global (chapitre 3)

- **Dans mon projet, elle sert à :** garder petit ce qui n’intéresse qu’un écran, et partager le reste par des fonctions. L’index de la question en cours est local (`useState` dans `PlayQuizScreen`). Le token est partagé via `localStorage` et les fonctions de `auth.js`. Il n’y a pas de store global : après une création de quiz, les listes ouvertes écoutent un événement du navigateur et rappellent l’API.
- **Où la trouver :** `frontend/src/lib/auth.js`, lignes 3 à 5 et 28 à 32, et `frontend/src/lib/saved-quizzes.js`, lignes 69 à 74
- **Extrait :**

```js
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ROLE_KEY);
}
```

- **Autres endroits :** states locaux dans `header.jsx`, `generate-screen.jsx`, `play-quiz-screen.jsx`.
- **Différence avec le cours :** pas de Context, pas de Redux, pas de Zustand. Le partage se fait par hooks + `localStorage` + événements `window`.

### Chapitre 4

### package.json, scripts et nodemon (chapitre 4)

- **Dans mon projet, elle sert à :** décrire l’API et la lancer. `"type": "module"` permet les `import`. `npm start` lance Node, `npm run dev` relance le serveur avec nodemon quand un fichier change. nodemon est en `devDependencies` : il n’est pas nécessaire en production.
- **Où la trouver :** `backend/package.json`, lignes 5 à 9 et 25 à 27
- **Extrait :**

```json
"type": "module",
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

- **Autres endroits :** `frontend/package.json` a aussi `"type": "module"`, pour Vite.

### Structure des dossiers (chapitre 4)

- **Dans mon projet, elle sert à :** séparer le démarrage et l’application. `server.js` connecte la base et écoute le port. `app.js` monte Express. Les modèles décrivent les documents, les routes branchent les URL, les contrôleurs font le travail, le middleware vérifie le token.
- **Où la trouver :** `backend/server.js` (démarrage) et `backend/src/app.js` (application)
- **Extrait :**

```js
import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
```

- **Autres endroits :** `backend/src/config/`, `models/`, `routes/`, `controllers/`, `middleware/`, `utils/page.js`.

### Express (chapitre 4)

- **Dans mon projet, elle sert à :** recevoir les requêtes HTTP du site. `express.json({ limit: "100kb" })` lit le corps JSON et refuse un envoi trop gros (un quiz long passe, un fichier énorme non). `listen` est dans `server.js`, pas dans `app.js`, pour pouvoir connecter MongoDB avant d’ouvrir le port.
- **Où la trouver :** `backend/src/app.js`, lignes 11 et 19 ; `backend/server.js`, ligne 37
- **Extrait :**

```js
const app = express();
app.use(express.json({ limit: "100kb" }));
```

- **Autres endroits :** `server.js` ligne 37, `app.listen`.
- **Différence avec le cours :** la limite du slide est souvent `10kb`. Ici c’est `100kb`, parce qu’un quiz peut avoir beaucoup de questions.

### Routes et verbes HTTP (chapitre 4)

- **Dans mon projet, elle sert à :** exposer les quiz sous `/api/quizzes`. Lire est public. Créer, modifier, supprimer et générer exigent `protect`. Le routeur est un mini-application monté sur un préfixe.
- **Où la trouver :** `backend/src/routes/quizzes.js`, lignes 6 à 13, montage dans `backend/src/app.js`, ligne 25
- **Extrait :**

```js
const router = express.Router();
router.get("/", listQuizzes);
router.post("/generate", protect, generateQuiz);
router.get("/:id", getQuiz);
router.post("/", protect, createQuiz);
router.patch("/:id", protect, updateQuiz);
router.delete("/:id", protect, deleteQuiz);
```

- **Autres endroits :** `routes/auth.js`, `routes/categories.js`, `routes/results.js`, `routes/admin.js`.
- **Différence avec le cours :** les mises à jour utilisent `PATCH`, pas `PUT`. Il n’y a aucune route `put`.

### req.params, req.query, req.body (chapitre 4)

- **Dans mon projet, elle sert à :** distinguer trois endroits de la requête. `req.params.id` est l’id dans l’URL (`/api/quizzes/abc`). `req.query` porte la recherche (`?category=Math&q=python&page=2`). `req.body` est le JSON envoyé pour créer ou modifier un quiz, après vérification Zod.
- **Où la trouver :** `backend/src/controllers/quizController.js`, lignes 43 à 44 et 92 (fonctions `listQuizzes` et `getQuiz`)
- **Extrait :**

```js
const categoryName = typeof req.query.category === "string" ? req.query.category.trim() : "";
const keyword = typeof req.query.q === "string" ? req.query.q.trim() : "";
const quiz = await findQuiz(req.params.id);
```

- **Autres endroits :** `req.body` dans `authController.js` ligne 65 (`login`) ; `readPage` dans `backend/src/utils/page.js` lit `req.query.page`.

### Réponses HTTP (chapitre 4)

- **Dans mon projet, elle sert à :** renvoyer du JSON que le frontend sait lire (`message`, `token`, `user`, `quiz`). Le statut indique le résultat. Une suppression réussie ne renvoie pas de JSON : `204` et `send()`.
- **Où la trouver :** `backend/src/controllers/authController.js`, lignes 50 et 79 ; `backend/src/controllers/quizController.js`, ligne 169
- **Extrait :**

```js
return res.status(201).json({ token: signToken(user.id), user: toPublicUser(user) });
return res.status(401).json({ message: "Incorrect username or password." });
```

- **Autres endroits :** tous les contrôleurs.
- **Différence avec le cours :** `res.sendStatus` n’est pas utilisé. L’équivalent est `res.status(204).send()`.

### Codes de statut (chapitre 4)

- **Dans mon projet, elle sert à :** dire au frontend si l’action a réussi, si la personne doit se reconnecter, ou si la donnée est refusée. `apiFetch` traite tout statut qui n’est pas OK comme une erreur, et lit `message`.
- **Où la trouver :** un exemple principal par code

| Code | Exemple | Fichier et lignes |
| --- | --- | --- |
| 200 | `res.json({ token, user })` au login réussi | `authController.js`, ligne 85 |
| 201 | compte ou quiz créé | `authController.js`, ligne 50 ; `quizController.js`, ligne 122 |
| 204 | quiz supprimé | `quizController.js`, ligne 169 |
| 400 | formulaire invalide, ou JSON illisible | `authController.js`, ligne 67 ; `app.js`, ligne 37 |
| 401 | mot de passe faux, ou token absent | `authController.js`, ligne 79 ; `middleware/auth.js`, ligne 23 |
| 403 | compte désactivé, ou pas admin | `authController.js`, ligne 82 ; `middleware/auth.js`, ligne 47 |
| 404 | quiz introuvable, ou route inconnue | `quizController.js`, ligne 94 ; `app.js`, ligne 30 |
| 409 | email déjà pris | `authController.js`, ligne 43 |
| 413 | corps plus grand que 100 Ko | `app.js`, ligne 41 |
| 500 | exception non prévue | `app.js`, ligne 45 |

- **Extrait :**

```js
res.status(404).json({ message: "Route not found." });
```

- **Autres endroits :** `502` dans `generateController.js` lignes 70 et 88, quand le script Python ne renvoie pas un quiz. Ce code n’est pas dans la liste minimale du cours.
- **Différence avec le cours :** les messages utilisent la clé `message`, pas `erreur`.

### Middlewares (chapitre 4)

- **Dans mon projet, elle sert à :** enchaîner des contrôles avant le contrôleur. `protect` vérifie le Bearer, pose `req.user`, puis appelle `next()`. `requireAdmin` bloque avec 403 si le rôle n’est pas admin. Le middleware 404 répond quand aucune route n’a correspondu. Le middleware d’erreur (4 paramètres) traduit un JSON cassé en 400 et un body trop gros en 413.
- **Où la trouver :** `backend/src/middleware/auth.js`, lignes 18 à 35 et 45 à 49 ; `backend/src/app.js`, lignes 29 à 46
- **Extrait :**

```js
export const protect = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please log in." });
  }
```

- **Autres endroits :** `routes/admin.js` ligne 9, `router.use(protect, requireAdmin)` applique les deux à toutes les routes admin.
- **Différence avec le cours :** le middleware d’erreur ne traite pas `ValidationError` ni `CastError`. Il ne renvoie jamais la pile au client.

### Variables d’environnement (chapitre 4)

- **Dans mon projet, elle sert à :** garder hors du code l’adresse MongoDB, le secret JWT, le port et l’URL du site. `dotenv/config` charge `backend/.env` au démarrage. `.env.example` montre les noms sans secret. `.gitignore` empêche de committer `.env`.
- **Où la trouver :** `backend/server.js`, ligne 1 ; `backend/.env.example` ; `backend/.gitignore`, lignes 1 à 2
- **Extrait :**

```js
import "dotenv/config";
const PORT = process.env.PORT || 5000;
```

- **Autres endroits :** `app.js` ligne 18 (`CLIENT_URL`) ; `middleware/auth.js` lignes 5 et 12 (`JWT_SECRET`, `JWT_EXPIRES_IN`).
- **Différence avec le cours :** l’origine CORS s’appelle `CLIENT_URL`, pas `CORS_ORIGIN`.

### Contrôle au démarrage (chapitre 4)

- **Dans mon projet, elle sert à :** refuser de lancer l’API si la base ou le secret manque. Sinon le serveur démarrerait et échouerait plus tard, au premier login, avec un message moins clair.
- **Où la trouver :** `backend/server.js`, lignes 9 à 17
- **Extrait :**

```js
if (!process.env.MONGO_URI) {
  console.error("MONGO_URI manquant dans le fichier .env");
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET manquant dans le fichier .env");
  process.exit(1);
}
```

- **Autres endroits :** `getJwtSecret()` dans `middleware/auth.js` relance une erreur si le secret est lu plus tard et qu’il est vide.

### Mongoose (chapitre 4)

- **Dans mon projet, elle sert à :** parler à MongoDB avec des schémas. La connexion est dans un `try/catch` : si MongoDB est arrêté, le processus s’arrête. Le schéma utilisateur exige un nom, un email, un hash. `select: false` sur `passwordHash` empêche les `find` ordinaires de renvoyer le hash. Le login le redemande avec `.select("+passwordHash")`.
- **Où la trouver :** `backend/src/config/db.js`, lignes 3 à 10 ; `backend/src/models/User.js`, lignes 3 à 16
- **Extrait :**

```js
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["player", "admin"], default: "player" },
```

- **Autres endroits :** `Quiz.js` lignes 12 à 18 (`trim`, `default`, `ref` vers Category et User) ; `Category.js` ; `Result.js`.
- **Différence avec le cours :** le champ s’appelle `passwordHash`, pas `motDePasse`. `toPublicUser` ne copie de toute façon pas le hash dans la réponse.

### CRUD Mongoose (chapitre 4)

- **Dans mon projet, elle sert à :** lister, lire, créer, modifier et supprimer les quiz, les comptes, les types et les scores.
- **Où la trouver :** `backend/src/controllers/quizController.js`

| Opération | Exemple | Lignes |
| --- | --- | --- |
| `find` | `Quiz.find(filter)` | 53 |
| `findById` | `Quiz.findById(id)` | 32 |
| `findOne` | `User.findOne` au login | `authController.js` 71 |
| `create` | `Quiz.create` / `User.create` | `quizController.js` 114 ; `authController.js` 49 |
| `save` | après avoir modifié les champs du quiz | `quizController.js` 146 à 150 |
| `deleteOne` | `quiz.deleteOne()` | 168 |
| `deleteMany` | scores d’un utilisateur supprimé | `adminController.js` 179 |
| `updateOne` | type intégré remis en ordre | `models/Category.js` 50 |
| `countDocuments` | total pour la pagination | `quizController.js` 54 |
| `populate` | remplacer l’id de catégorie par son document | `quizController.js` 53 |
| `aggregate` | nombre de parties par quiz | `quizController.js` 58 |

- **Extrait :**

```js
quiz.title = parsed.data.title;
quiz.description = parsed.data.description ?? "";
quiz.category = category._id;
quiz.questions = parsed.data.questions;
await quiz.save();
```

- **Autres endroits :** `resultController.js`, `categoryController.js`, `seedQuizzes.js`.
- **Différence avec le cours :** pas de `findByIdAndUpdate`, pas de `findByIdAndDelete`, pas de `updateMany`. La modification charge le document, change les champs, puis `save()`. La suppression est `document.deleteOne()`.

### Validation Zod (chapitre 4)

- **Dans mon projet, elle sert à :** refuser un login ou une inscription avant d’interroger la base. `safeParse` ne lance pas d’exception : si le corps est invalide, on répond 400 avec la première phrase d’erreur, celle que le formulaire peut afficher.
- **Où la trouver :** `backend/src/controllers/authController.js`, lignes 65 à 68 (fonction `login`)
- **Extrait :**

```js
const parsed = loginSchema.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ message: firstIssue(parsed.error) });
}
```

- **Autres endroits :** schémas dans `quizController.js`, `categoryController.js`, `resultController.js`, `adminController.js`, `generateController.js`.
- **Différence avec le cours :** la validation du cours passe souvent par les erreurs Mongoose. Ici Zod passe avant.

### Helmet, CORS et limite du body (chapitre 4)

- **Dans mon projet, elle sert à :** Helmet ajoute des en-têtes de sécurité. CORS n’accepte le navigateur que depuis `CLIENT_URL` (ou `http://localhost:5173`). La limite 100 Ko évite qu’un client envoie un corps énorme. Si la limite est dépassée, le middleware d’erreur répond 413, pas 500.
- **Où la trouver :** `backend/src/app.js`, lignes 17 à 19 et 40 à 42
- **Extrait :**

```js
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
```

- **Autres endroits :** réponse 413 aux lignes 40 à 42 du même fichier.

### Authentification (chapitre 4)

- **Dans mon projet, elle sert à :** ne jamais stocker le mot de passe en clair. L’inscription le hash avec bcrypt (10 tours). Le login compare le mot de passe tapé au hash, puis signe un JWT avec `JWT_SECRET` et une durée (`JWT_EXPIRES_IN` ou 7 jours). `protect` lit `Authorization: Bearer`. 401 veut dire « pas connecté ». 403 veut dire « connecté, mais pas le droit » (compte désactivé, ou pas admin).
- **Où la trouver :** `backend/src/controllers/authController.js`, lignes 46 et 71 à 79 ; `backend/src/middleware/auth.js`, lignes 10 à 14 et 45 à 49
- **Extrait :**

```js
const user = await User.findOne({
  $or: [{ email: username.toLowerCase() }, { username }],
})
  .collation(usernameCollation)
  .select("+passwordHash");
const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;
```

- **Autres endroits :** `adminController.js` hash aussi lors de la création d’un utilisateur ; `routes/admin.js` enchaîne `protect` puis `requireAdmin`.
- **Différence avec le cours :** la bibliothèque est `bcryptjs`, pas `bcrypt`. Le secret n’est pas écrit dans le source : il vient de `.env`.

### Intégration React et API (chapitre 4)

- **Dans mon projet, elle sert à :** le navigateur appelle `http://localhost:5000` (ou `VITE_API_URL`). Après le login, le token, l’id et le rôle sont mis dans `localStorage`. `apiFetch(..., { auth: true })` ajoute `Authorization: Bearer`. « Log out » efface les trois clés puis va sur `/login`. CORS côté Express autorise cette origine.
- **Où la trouver :** `frontend/src/lib/auth.js`, lignes 121 à 129 et 28 à 31 ; bouton dans `header.jsx`, ligne 134
- **Extrait :**

```js
if (options.auth) {
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
}
```

- **Autres endroits :** `auth-screen.jsx` lignes 27 à 29 (`setToken`, `setUserId`, `rememberRole`).

---

## 3. Notions du cours absentes

- **`onKeyDown`.** Les formulaires utilisent `onSubmit` et `onChange`. On pourrait écouter Entrée dans une recherche, mais ce n’est pas nécessaire : le champ met déjà à jour le state à chaque frappe.
- **`reduce`.** Les totaux de quiz passent par `.length` après `filter`, ou par `countDocuments` côté API.
- **`useRef`.** Aucun focus programmé ni valeur mutable hors state. Utile plus tard pour focaliser le champ de recherche du profil au chargement.
- **`useMemo`.** Les calculs (score, listes courtes) sont légers. Pas de mémorisation.
- **`useCallback`.** Les fonctions passées aux enfants sont recréées à chaque rendu. Les listes ne sont pas optimisées avec `React.memo`.
- **`useReducer`.** L’état du quiz en cours est plusieurs `useState` (`index`, `answers`, `finished`), pas un reducer.
- **`useContext`.** Pas de Provider. Le compte est lu via `useAccount` et `getToken`.
- **Route `index`.** L’accueil est `path="/"`, pas une route index enfant.
- **`navigate(-1)`.** Les retours sont des `Link` vers une adresse connue (`/profile`, `/quiz-types`).
- **Context + `useReducer`, Redux Toolkit, Zustand.** L’état global du cours n’est pas installé. Un seul `AuthContext` suffirait si on voulait éviter de rappeler `/api/auth/me` dans le header et dans l’admin.
- **`res.sendStatus`.** Le code 204 s’écrit `res.status(204).send()`.
- **`PUT`.** Les modifications sont en `PATCH`.
- **Wrapper `ah`.** Chaque contrôleur répète `try/catch` et répond 500. On pourrait ajouter une fonction dans `backend/src/middleware/` plus tard, sans changer les réponses.
- **`findByIdAndUpdate`, `findByIdAndDelete`, `updateMany`.** Le projet charge le document puis `save()`, ou appelle `deleteOne()` sur le document.
- **`ValidationError` et `CastError`.** Zod valide le JSON, et `mongoose.isValidObjectId` évite un id impossible avant `findById`. Le middleware d’erreur ne cite pas ces deux noms.

## 4. Hors cours

- **Tailwind CSS 4.** Classes utilitaires et thème dans `frontend/src/index.css`, branché dans `vite.config.js`.
- **Radix UI et le style shadcn.** `components/ui/dialog.jsx` et `button.jsx` : fenêtres modales et boutons.
- **lucide-react.** Icônes du header et des écrans (maison, utilisateur, corbeille).
- **Sonner.** Petites notifications (`toast`) après une suppression ou une inscription.
- **class-variance-authority, clsx, tailwind-merge.** Variantes du bouton et fusion des classes (`cn` dans `lib/utils.js`).
- **Zod.** Validation des corps de requête avant Mongoose. Le cours valide plutôt avec les erreurs du schéma Mongoose.
- **Morgan.** Journal des requêtes en développement (`app.js`, seulement hors production).
- **Python, Gemini, Pydantic, truststore.** `backend/ai/` est lancé par `generateController.js` pour créer un quiz à partir d’un prompt. Ce n’est ni React ni Express. Il faut Python et `pip install -r backend/requirements.txt` sur chaque machine.

## 5. Flux d’une connexion

```mermaid
sequenceDiagram
  participant Ecran as AuthScreen
  participant Auth as auth.js
  participant API as Express app.js
  participant Ctrl as authController.login
  participant DB as MongoDB

  Ecran->>Auth: loginRequest(username, password)
  Auth->>API: POST /api/auth/login JSON
  API->>Ctrl: req.body
  Ctrl->>DB: User.findOne.select(+passwordHash)
  DB-->>Ctrl: utilisateur
  Ctrl->>Ctrl: bcrypt.compare puis jwt.sign
  Ctrl-->>Auth: 200 token et user
  Auth-->>Ecran: setToken, setUserId, rememberRole
  Ecran->>Ecran: navigate /home ou /admin
```

Ensuite, une page protégée envoie `Authorization: Bearer` via `apiFetch`. `protect` vérifie le JWT, charge l’utilisateur, appelle `next()`. Le contrôleur parle à Mongoose. La réponse JSON revient au hook (`useAccount`, `useSavedQuizzes`, etc.).

## 6. Dix fichiers pour l’oral

1. `frontend/src/main.jsx` — démarre React et le routeur.
2. `frontend/src/App.jsx` — toutes les URL, le Layout, la route protégée, la 404.
3. `frontend/src/components/quizup/header.jsx` — `NavLink`, menu, déconnexion.
4. `frontend/src/lib/auth.js` — token, `fetch`, hook `useAccount`.
5. `frontend/src/components/quizup/auth-screen.jsx` — formulaire de connexion qui enregistre la session.
6. `frontend/src/pages/QuizTypesPage.jsx` — l’URL choisit la grille, la liste ou le jeu.
7. `backend/server.js` — variables d’environnement, MongoDB, puis `listen`.
8. `backend/src/app.js` — sécurité, routes `/api`, 404 et erreurs.
9. `backend/src/middleware/auth.js` — JWT, `protect`, `requireAdmin`.
10. `backend/src/controllers/authController.js` — hash, comparaison, création du token.

Pour un quiz de bout en bout, ajouter `backend/src/controllers/quizController.js` et `frontend/src/lib/saved-quizzes.js`.
