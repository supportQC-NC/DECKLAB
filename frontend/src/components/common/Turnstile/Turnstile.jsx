// components/common/Turnstile/Turnstile.jsx — CAPTCHA Cloudflare (DEC-029).
// Invisible pour la quasi-totalité des humains. Clé de site servie par
// /api/config (clé de test Cloudflare par défaut).
import { useEffect, useRef } from "react";

let scriptLoading = null;
const loadScript = () => {
  if (window.turnstile) return Promise.resolve();
  if (!scriptLoading) {
    scriptLoading = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = resolve;
      document.head.appendChild(script);
    });
  }
  return scriptLoading;
};

const Turnstile = ({ siteKey, onToken }) => {
  const ref = useRef(null);
  const widgetId = useRef(null);

  useEffect(() => {
    if (!siteKey) return undefined;
    let cancelled = false;
    loadScript().then(() => {
      if (cancelled || !ref.current || widgetId.current !== null) return;
      widgetId.current = window.turnstile.render(ref.current, {
        sitekey: siteKey,
        theme: "dark",
        callback: onToken,
        "expired-callback": () => onToken(null),
      });
    });
    return () => {
      cancelled = true;
      if (widgetId.current !== null && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey]);

  return <div ref={ref} />;
};

export default Turnstile;
