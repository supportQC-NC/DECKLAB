// hooks/useSse.js — abonnement temps réel Server-Sent Events (IDEA-021).
// EventSource se reconnecte seul ; le polling (intervalle allongé) reste le
// filet de sécurité si le flux est indisponible.
import { useEffect, useRef } from "react";

const useSse = (url, onUpdate, enabled = true) => {
  const callbackRef = useRef(onUpdate);
  callbackRef.current = onUpdate;

  useEffect(() => {
    if (!enabled || !url || typeof EventSource === "undefined") return undefined;
    const source = new EventSource(url);
    const handler = () => callbackRef.current?.();
    source.addEventListener("update", handler);
    return () => {
      source.removeEventListener("update", handler);
      source.close();
    };
  }, [url, enabled]);
};

export default useSse;
