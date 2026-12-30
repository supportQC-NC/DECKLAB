// utils/ttlCache.js — cache mémoire minimal à durée de vie (audit 2026-12-30,
// finding §7.1) : les lectures de configuration (Setting, Plan) frappaient
// Mongo à CHAQUE dépense de crédit et à chaque affichage des offres.
// Process unique (contrainte documentée) → un Map suffit, zéro dépendance.
const store = new Map();

export const cacheGet = (key) => {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return entry.value;
};

export const cacheSet = (key, value, ttlMs = 60000) => {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
};

// Invalide une clé exacte ou tout un préfixe (ex. "setting:").
export const cacheDel = (keyOrPrefix) => {
  if (store.has(keyOrPrefix)) {
    store.delete(keyOrPrefix);
    return;
  }
  for (const key of store.keys()) {
    if (key.startsWith(keyOrPrefix)) store.delete(key);
  }
};

// Lecture avec remplissage : cache → sinon loader() → cache.
export const cached = async (key, ttlMs, loader) => {
  const hit = cacheGet(key);
  if (hit !== undefined) return hit;
  const value = await loader();
  // null est mis en cache aussi (évite de marteler Mongo sur une clé absente).
  return cacheSet(key, value, ttlMs);
};
