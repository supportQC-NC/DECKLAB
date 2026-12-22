// backend/loadEnv.js
// Charge les variables d'environnement AVANT tout autre import.
// En ESM, tous les `import` d'un module s'exécutent avant son code ;
// importer ce fichier en première ligne de server.js garantit donc que
// process.env est rempli avant l'évaluation des autres modules.
import dotenv from "dotenv";

dotenv.config();
