// backend/services/realtimeService.js — temps réel par Server-Sent Events
// (IDEA-021), SANS dépendance : un bus d'événements en mémoire, des flux SSE
// par canal (soirée Live Requests, notifications utilisateur). Les clients
// EventSource se reconnectent automatiquement ; le polling reste le filet de
// sécurité côté frontend (intervalle allongé).
import { EventEmitter } from "events";

const bus = new EventEmitter();
bus.setMaxListeners(0); // nombre d'auditeurs illimité (un par client connecté)

export const emitPartyUpdate = (code) => {
  bus.emit(`party:${String(code).toUpperCase()}`);
};

export const emitUserEvent = (userId) => {
  bus.emit(`user:${String(userId)}`);
};

// Gestionnaire Express d'un flux SSE sur un canal donné.
export const openSseStream = (req, res, channel) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.write("retry: 5000\n\n");

  const onEvent = () => res.write("event: update\ndata: 1\n\n");
  bus.on(channel, onEvent);

  // Battement de cœur : maintient la connexion ouverte à travers les proxys.
  const heartbeat = setInterval(() => res.write(": ping\n\n"), 25000);

  req.on("close", () => {
    clearInterval(heartbeat);
    bus.off(channel, onEvent);
  });
};
