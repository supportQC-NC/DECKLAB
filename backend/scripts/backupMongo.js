// scripts/backupMongo.js — sauvegarde de la base (CLAUDE.md §13, DEC-082/083).
// Délègue à backupService (partagé avec le balayage quotidien BACKUP_ENABLED).
// Usage : npm run db:backup   (puis copiez le dossier hors de la machine)
import "../loadEnv.js";
import mongoose from "mongoose";
import { runBackup } from "../services/backupService.js";

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const result = await runBackup({ keep: Number(process.env.BACKUP_KEEP) || 0 });
  console.log(
    `✅ Sauvegarde : ${result.collections} collection(s), ${result.docs} documents → ${result.dir}`
  );
  console.log("⚠ Copiez ce dossier HORS de la machine (cloud, disque externe).");
  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
