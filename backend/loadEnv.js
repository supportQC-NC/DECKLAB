// backend/loadEnv.js
// Charge les variables d'environnement AVANT tout autre import.
// En ESM, tous les `import` d'un module s'exécutent avant son code ;
// importer ce fichier en première ligne de server.js garantit donc que
// process.env est rempli avant l'évaluation des autres modules.
import dotenv from "dotenv";
import dns from "node:dns";

dotenv.config();

// Certaines box Internet (DNS du routeur) refusent les requêtes SRV du
// resolver de Node (« querySrv ECONNREFUSED ») alors que la machine a bien
// accès à Internet — ce qui bloque les URI Atlas `mongodb+srv://`.
// Si DNS_SERVERS est défini dans le .env (ex. 8.8.8.8,1.1.1.1), ces serveurs
// sont utilisés pour tout le process : serveur comme scripts de seed.
if (process.env.DNS_SERVERS) {
  const servers = process.env.DNS_SERVERS.split(",").map((s) => s.trim()).filter(Boolean);
  if (servers.length) dns.setServers(servers);
}
