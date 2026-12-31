// desktop/lib/backup.js — sauvegarde de la bibliothèque (§4.3).
// Copie miroir ADDITIVE : les fichiers sont copiés vers la destination,
// rien n'est jamais supprimé ni écrasé si la copie existe déjà à la même
// taille (reprise rapide). La destination ne doit pas être DANS la source.
"use strict";
const fs = require("fs");
const path = require("path");

const backupLibrary = (sourceRoot, destRoot, files, onProgress) => {
  const source = path.resolve(sourceRoot);
  const dest = path.resolve(destRoot);
  const relCheck = path.relative(source, dest);
  if (relCheck === "" || (!relCheck.startsWith("..") && !path.isAbsolute(relCheck))) {
    throw new Error("La destination ne peut pas être à l'intérieur de la bibliothèque");
  }

  let copied = 0;
  let skipped = 0;
  const errors = [];
  files.forEach((file, index) => {
    const target = path.join(dest, file.rel.split("/").join(path.sep));
    try {
      let existing = null;
      try {
        existing = fs.statSync(target);
      } catch {
        existing = null;
      }
      if (existing && existing.size === file.size) {
        skipped += 1;
      } else {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.copyFileSync(file.path, target);
        copied += 1;
      }
    } catch (error) {
      errors.push({ file: file.rel, error: error.message });
    }
    if (onProgress && index % 20 === 0) onProgress(index + 1, files.length);
  });
  return { copied, skipped, errors };
};

module.exports = { backupLibrary };
