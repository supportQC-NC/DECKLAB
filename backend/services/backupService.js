// services/backupService.js — sauvegarde MongoDB (CLAUDE.md §13, DEC-083).
// Exporte chaque collection en JSON — zéro dépendance (pas de mongodump),
// adapté à la volumétrie actuelle. Utilisé par le script npm run db:backup
// ET par le balayage quotidien automatique (BACKUP_ENABLED=true).
import fs from "fs";
import path from "path";
import mongoose from "mongoose";

let lastRun = null; // exposé sur /admin/health

export const getBackupStatus = () => lastRun;

// Exécute une sauvegarde complète. Suppose la connexion Mongoose ouverte.
export const runBackup = async ({ dir, keep = 0 } = {}) => {
  const baseDir = path.resolve(dir || process.env.BACKUP_DIR || "backups");
  const stamp = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-");
  const target = path.join(baseDir, stamp);
  fs.mkdirSync(target, { recursive: true });

  const collections = await mongoose.connection.db.listCollections().toArray();
  let totalDocs = 0;
  for (const { name } of collections) {
    const docs = await mongoose.connection.db.collection(name).find().toArray();
    fs.writeFileSync(path.join(target, `${name}.json`), JSON.stringify(docs), "utf8");
    totalDocs += docs.length;
  }

  // Rotation : ne conserver que les `keep` sauvegardes les plus récentes.
  let pruned = 0;
  if (keep > 0) {
    const entries = fs
      .readdirSync(baseDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && /^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}$/.test(e.name))
      .map((e) => e.name)
      .sort();
    for (const name of entries.slice(0, Math.max(0, entries.length - keep))) {
      fs.rmSync(path.join(baseDir, name), { recursive: true, force: true });
      pruned += 1;
    }
  }

  lastRun = {
    at: new Date(),
    collections: collections.length,
    docs: totalDocs,
    dir: target,
    pruned,
  };
  return lastRun;
};

// Balayage quotidien (DEC-083) : activé par BACKUP_ENABLED=true dans le .env.
// BACKUP_DIR (défaut backups/) et BACKUP_KEEP (défaut 7) sont configurables.
// ⚠ Une sauvegarde locale ne protège pas d'une panne disque : copiez le
// dossier hors de la machine (voir docs/PRODUCTION.md).
export const scheduleBackups = () => {
  if (process.env.BACKUP_ENABLED !== "true") return;
  const keep = Math.max(1, Number(process.env.BACKUP_KEEP) || 7);
  const sweep = async () => {
    try {
      const result = await runBackup({ keep });
      console.log(
        `[backup] ${result.collections} collection(s), ${result.docs} doc(s) → ${result.dir}` +
          (result.pruned ? ` (${result.pruned} ancienne(s) purgée(s))` : "")
      );
    } catch (error) {
      console.error(`[backup] échec: ${error.message}`);
    }
  };
  setTimeout(sweep, 5 * 60 * 1000); // première passe 5 min après le démarrage
  setInterval(sweep, 24 * 60 * 60 * 1000).unref();
  console.log(`[backup] Sauvegarde quotidienne activée (rotation : ${keep}).`);
};
