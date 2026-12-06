import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import { prepareCategories } from "./src/models/Category.js";
import { prepareStarterQuizzes } from "./src/models/seedQuizzes.js";

const PORT = process.env.PORT || 5000;

if (!process.env.MONGO_URI) {
  console.error("MONGO_URI manquant dans le fichier .env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET manquant dans le fichier .env");
  process.exit(1);
}

await connectDB();

try {
  await prepareCategories();
} catch (error) {
  console.error("Could not prepare quiz categories.");
  console.error(error);
  process.exit(1);
}

try {
  await prepareStarterQuizzes();
} catch (error) {
  console.error("Could not prepare starter quizzes.");
  console.error(error);
  process.exit(1);
}

app.listen(PORT, () => console.log(`API démarrée sur http://localhost:${PORT}`));
