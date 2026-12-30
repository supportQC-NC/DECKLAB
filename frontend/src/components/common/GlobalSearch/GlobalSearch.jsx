// components/common/GlobalSearch/GlobalSearch.jsx — recherche globale
// (IDEA-040) : Ctrl+K (ou clic sur la loupe) ouvre une palette qui cherche
// dans cours, articles, DJs, établissements, offres (serveur) et outils
// (liste locale). Navigation clavier, résultats groupés.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RiSearchLine, RiCloseLine } from "react-icons/ri";
import { apiSlice } from "../../../slices/apiSlice";
import "./GlobalSearch.scss";

const searchApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    globalSearch: builder.query({
      query: (q) => ({ url: "/api/search", params: { q } }),
    }),
  }),
  overrideExisting: false,
});
const { useGlobalSearchQuery } = searchApi;

// Outils (routes frontend) — cherchés localement, sans appel serveur.
const TOOLS = [
  { key: "tapbpm", to: "/tools/tap-bpm" },
  { key: "camelot", to: "/tools/camelot" },
  { key: "pitch", to: "/tools/pitch" },
  { key: "bars", to: "/tools/bars" },
  { key: "metronome", to: "/tools/metronome" },
  { key: "converter", to: "/tools/converter" },
  { key: "sampler", to: "/tools/sampler" },
  { key: "stems", to: "/tools/stems" },
  { key: "routines", to: "/tools/routines" },
  { key: "keys", to: "/tools/keys" },
  { key: "tracklist", to: "/tools/tracklist" },
  { key: "settimer", to: "/tools/settimer" },
  { key: "loudness", to: "/tools/loudness" },
  { key: "fee", to: "/tools/fee" },
  { key: "library", to: "/tools/library" },
  { key: "party", to: "/party" },
  { key: "booth", to: "/booth" },
];

const GlobalSearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  // Ctrl+K / Cmd+K ouvre, Échap ferme.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 30);
    else {
      setQuery("");
      setDebounced("");
      setActive(0);
      // A11y : le focus revient au bouton déclencheur à la fermeture.
      triggerRef.current?.focus();
    }
  }, [open]);

  // Piège à focus (a11y) : Tab/Shift+Tab cyclent à l'intérieur de la palette,
  // le reste de la page est inaccessible au clavier tant qu'elle est ouverte.
  const trapFocus = (e) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusables = panelRef.current.querySelectorAll("input, button");
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Saisie débouncée (250 ms) avant l'appel serveur.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const { data } = useGlobalSearchQuery(debounced, {
    skip: !open || debounced.length < 2,
  });

  // Outils correspondants (nom traduit).
  const toolHits = useMemo(() => {
    if (debounced.length < 2) return [];
    const needle = debounced.toLowerCase();
    return TOOLS.filter((tool) => {
      const label = `${t(`tools.items.${tool.key}.title`)} ${t(`tools.items.${tool.key}.desc`)}`;
      return label.toLowerCase().includes(needle);
    }).slice(0, 5);
  }, [debounced, t]);

  // Liste à plat pour la navigation clavier : [{label, sub, to, group}]
  const flat = useMemo(() => {
    const rows = [];
    toolHits.forEach((tool) =>
      rows.push({ group: t("search.tools"), label: t(`tools.items.${tool.key}.title`), to: tool.to })
    );
    (data?.courses || []).forEach((c) =>
      rows.push({ group: t("search.courses"), label: c.title, to: `/academy/${c.slug}` })
    );
    (data?.djs || []).forEach((d) =>
      rows.push({ group: t("search.djs"), label: d.name, sub: d.city, to: `/dj/${d._id}` })
    );
    (data?.venues || []).forEach((v) =>
      rows.push({ group: t("search.venues"), label: v.name, sub: v.city, to: `/map?venue=${v._id}` })
    );
    (data?.gigs || []).forEach((g) =>
      rows.push({
        group: t("search.gigs"),
        label: g.title,
        sub: new Date(g.date).toLocaleDateString(),
        to: `/booking/${g._id}`,
      })
    );
    (data?.articles || []).forEach((a) =>
      rows.push({ group: t("search.articles"), label: a.title, to: `/blog/${a.slug}` })
    );
    return rows;
  }, [data, toolHits, t]);

  const go = useCallback(
    (row) => {
      if (!row) return;
      setOpen(false);
      navigate(row.to);
    },
    [navigate]
  );

  const onInputKey = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(flat[active]);
    }
  };

  // Regroupe pour l'affichage (en conservant l'index global).
  let lastGroup = null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="dl-bell"
        aria-label={t("search.open")}
        title={`${t("search.open")} (Ctrl+K)`}
        onClick={() => setOpen(true)}
      >
        <RiSearchLine />
      </button>

      {open && (
        <div
          className="dl-gsearch"
          role="dialog"
          aria-modal="true"
          aria-label={t("search.placeholder")}
          onClick={() => setOpen(false)}
          onKeyDown={trapFocus}
        >
          <div ref={panelRef} className="dl-gsearch__panel" onClick={(e) => e.stopPropagation()}>
            <div className="dl-gsearch__bar">
              <RiSearchLine aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                placeholder={t("search.placeholder")}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
              />
              <button type="button" aria-label={t("search.close")} onClick={() => setOpen(false)}>
                <RiCloseLine />
              </button>
            </div>

            <div className="dl-gsearch__results">
              {debounced.length >= 2 && flat.length === 0 && (
                <p className="dl-gsearch__empty">{t("search.empty")}</p>
              )}
              {flat.map((row, index) => {
                const showGroup = row.group !== lastGroup;
                lastGroup = row.group;
                return (
                  <div key={`${row.to}-${index}`}>
                    {showGroup && <span className="dl-gsearch__group">{row.group}</span>}
                    <button
                      type="button"
                      className={`dl-gsearch__row${index === active ? " is-active" : ""}`}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(row)}
                    >
                      <strong>{row.label}</strong>
                      {row.sub && <span>{row.sub}</span>}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="dl-gsearch__hint">{t("search.hint")}</p>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalSearch;
