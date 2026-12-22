// backend/config/dnsFix.js
// Repli DNS : le resolver du poste ne répond pas aux requêtes SRV
// qu'exige mongodb+srv:// (erreur « querySrv ECONNREFUSED » au démarrage).
// On force des résolveurs publics pour le module dns de Node — même correctif
// que le projet de référence, mais embarqué dans le projet plutôt que via un
// NODE_OPTIONS global de poste.
import dns from "node:dns";

dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
