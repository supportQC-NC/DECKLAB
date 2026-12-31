// desktop/preload.js — pont sécurisé renderer ↔ main (DEC-093).
// contextBridge : l'interface n'accède qu'à cette API explicite, jamais à
// Node. Les canaux d'évènements passent par des abonnements contrôlés.
"use strict";
const { contextBridge, ipcRenderer } = require("electron");

const invoke = (channel) => (...args) => ipcRenderer.invoke(channel, ...args);
const on = (channel) => (callback) => {
  const listener = (event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

contextBridge.exposeInMainWorld("decklab", {
  selectFolder: invoke("dialog:selectFolder"),
  scan: invoke("library:scan"),
  readTags: invoke("library:readTags"),
  readFile: invoke("file:read"),
  reveal: invoke("file:reveal"),
  duplicates: invoke("library:duplicates"),
  suspicious: invoke("library:suspicious"),
  organizePlan: invoke("organize:plan"),
  organizeApply: invoke("organize:apply"),
  organizeUndo: invoke("organize:undo"),
  exportSave: invoke("export:save"),
  watchStart: invoke("watch:start"),
  watchStop: invoke("watch:stop"),
  watchMove: invoke("watch:moveToLibrary"),
  backupRun: invoke("backup:run"),
  onScanProgress: on("library:scanProgress"),
  onTagsProgress: on("library:tagsProgress"),
  onDupProgress: on("library:dupProgress"),
  onBackupProgress: on("backup:progress"),
  onNewFile: on("watch:newFile"),
});
