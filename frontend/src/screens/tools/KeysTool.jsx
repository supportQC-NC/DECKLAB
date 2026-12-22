// screens/tools/KeysTool.jsx — correspondance des notations de clés (IDEA-003,
// DEC-033) : Camelot ↔ Open Key ↔ notation classique, avec filtre.
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";
import {
  camelotToOpenKey,
  NOTE_NAMES,
  NOTE_NAMES_FR,
} from "../../utils/analysis";

// Tonique (classe de hauteur, 0 = C) par numéro Camelot.
const MAJOR_TONIC = [11, 6, 1, 8, 3, 10, 5, 0, 7, 2, 9, 4]; // 1B..12B
const MINOR_TONIC = [8, 3, 10, 5, 0, 7, 2, 9, 4, 11, 6, 1]; // 1A..12A

const KeysTool = () => {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");

  const noteName = (tonic) => {
    const intl = NOTE_NAMES[tonic];
    return i18n.language === "fr" ? `${intl} (${NOTE_NAMES_FR[tonic]})` : intl;
  };

  const rows = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const num = i + 1;
        const major = `${noteName(MAJOR_TONIC[i])} ${t("tools.keys.major")}`;
        const minor = `${noteName(MINOR_TONIC[i])} ${t("tools.keys.minor")}`;
        return {
          camelotB: `${num}B`,
          camelotA: `${num}A`,
          openB: camelotToOpenKey(`${num}B`),
          openA: camelotToOpenKey(`${num}A`),
          major,
          minor,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [i18n.language]
  );

  const filtered = rows.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [r.camelotB, r.camelotA, r.openB, r.openA, r.major, r.minor]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return (
    <ToolLayout titleKey="tools.items.keys.title" hintKey="tools.keys.hint">
      <div className="dl-tool__field">
        <label htmlFor="keys-search">{t("tools.keys.search")}</label>
        <input
          id="keys-search"
          type="text"
          value={query}
          placeholder={t("tools.keys.placeholder")}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Camelot</th>
              <th>Open Key</th>
              <th>{t("tools.keys.majorCol")}</th>
              <th>Camelot</th>
              <th>Open Key</th>
              <th>{t("tools.keys.minorCol")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.camelotB}>
                <td>{r.camelotB}</td>
                <td>{r.openB}</td>
                <td>{r.major}</td>
                <td>{r.camelotA}</td>
                <td>{r.openA}</td>
                <td>{r.minor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="dl-tool__hint">{t("tools.keys.note")}</p>
    </ToolLayout>
  );
};

export default KeysTool;
