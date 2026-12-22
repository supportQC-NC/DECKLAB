// src/setupProxy.js
//
// Proxy du serveur de DÉVELOPPEMENT uniquement (`npm start` / `npm run dev`).
// En production, Express sert lui-même le build : ce fichier n'est pas utilisé.
//
// Le champ "proxy" de package.json ne relaie PAS les requêtes de NAVIGATION
// (en-tête `Accept: text/html`) : CRA sert index.html à la place. Ce middleware,
// enregistré avant le proxy de package.json, relaie /api et /uploads sans
// condition, ce qui permet aussi d'ouvrir une URL d'API dans un nouvel onglet.
const { createProxyMiddleware } = require("http-proxy-middleware");

const CIBLE = process.env.REACT_APP_API_TARGET || "http://localhost:5000";

module.exports = function (app) {
  app.use(
    ["/api", "/uploads"],
    createProxyMiddleware({
      target: CIBLE,
      changeOrigin: true,
      xfwd: true,
    })
  );
};
