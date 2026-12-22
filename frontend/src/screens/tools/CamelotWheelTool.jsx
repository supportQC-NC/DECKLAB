// screens/tools/CamelotWheelTool.jsx — roue Camelot interactive (DEC-021).
// Cliquez une tonalité : les compatibles s'illuminent selon les règles du
// mix harmonique (cf. l'article du blog) : même position, ±1, relative A/B,
// energy boost +2, quinte +7.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ToolLayout from "./ToolLayout";

// Tonalités réelles par position Camelot (1-12), cercle A (mineur) et B (majeur).
const KEYS_A = ["Lab m", "Mib m", "Sib m", "Fa m", "Do m", "Sol m", "Ré m", "La m", "Mi m", "Si m", "Fa# m", "Réb m"];
const KEYS_B = ["Si", "Fa#", "Réb", "Lab", "Mib", "Sib", "Fa", "Do", "Sol", "Ré", "La", "Mi"];
const KEYS_A_EN = ["Abm", "Ebm", "Bbm", "Fm", "Cm", "Gm", "Dm", "Am", "Em", "Bm", "F#m", "Dbm"];
const KEYS_B_EN = ["B", "F#", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E"];

const COLORS = {
  selected: "#E879F9",
  perfect: "#8B2FF5",
  energy: "#5B2DBE",
  quinte: "#3d2a6e",
  idle: "#171129",
};

// Secteur d'anneau SVG entre angles a1→a2 (degrés), rayons r1→r2.
const sectorPath = (cx, cy, r1, r2, a1, a2) => {
  const rad = (a) => ((a - 90) * Math.PI) / 180;
  const p = (r, a) => `${cx + r * Math.cos(rad(a))},${cy + r * Math.sin(rad(a))}`;
  return `M ${p(r1, a1)} A ${r1} ${r1} 0 0 1 ${p(r1, a2)} L ${p(r2, a2)} A ${r2} ${r2} 0 0 0 ${p(r2, a1)} Z`;
};

const CamelotWheelTool = () => {
  const { t, i18n } = useTranslation();
  const isFr = (i18n.resolvedLanguage || "fr").startsWith("fr");
  const [selected, setSelected] = useState(null); // { num: 0-11, ring: "A"|"B" }

  const relation = useMemo(() => {
    if (!selected) return () => null;
    return (num, ring) => {
      const diff = (num - selected.num + 12) % 12;
      if (ring === selected.ring) {
        if (diff === 0) return "selected";
        if (diff === 1 || diff === 11) return "perfect"; // ±1
        if (diff === 2) return "energy"; // energy boost
        if (diff === 7) return "quinte"; // +7 / −5
      } else if (diff === 0) {
        return "perfect"; // relative A↔B
      }
      return null;
    };
  }, [selected]);

  const cx = 260, cy = 260;
  const rings = [
    { ring: "B", r1: 160, r2: 250, labelR: 205, keys: isFr ? KEYS_B : KEYS_B_EN },
    { ring: "A", r1: 78, r2: 160, labelR: 119, keys: isFr ? KEYS_A : KEYS_A_EN },
  ];

  return (
    <ToolLayout titleKey="tools.items.camelot.title" hintKey="tools.camelot.hint">
      <div className="dl-camelot">
        <svg viewBox="0 0 520 520" role="img" aria-label={t("tools.items.camelot.title")}>
          {rings.map(({ ring, r1, r2, labelR, keys }) =>
            Array.from({ length: 12 }, (_, num) => {
              const a1 = num * 30 - 15;
              const a2 = num * 30 + 15;
              const rel = relation(num, ring);
              const mid = ((num * 30 - 90) * Math.PI) / 180;
              const lx = cx + labelR * Math.cos(mid);
              const ly = cy + labelR * Math.sin(mid);
              return (
                <g
                  key={`${ring}${num}`}
                  onClick={() =>
                    setSelected(
                      selected?.num === num && selected?.ring === ring
                        ? null
                        : { num, ring }
                    )
                  }
                  style={{ cursor: "pointer" }}
                >
                  <path
                    d={sectorPath(cx, cy, r2, r1, a1, a2)}
                    fill={rel ? COLORS[rel] : COLORS.idle}
                    stroke="#06040B"
                    strokeWidth="2"
                  />
                  <text
                    x={lx}
                    y={ly - 6}
                    textAnchor="middle"
                    fill={rel ? "#ffffff" : "#CAC2E0"}
                    fontFamily="Audiowide, sans-serif"
                    fontSize="17"
                  >
                    {num + 1}{ring}
                  </text>
                  <text
                    x={lx}
                    y={ly + 13}
                    textAnchor="middle"
                    fill={rel ? "#F4EFFB" : "#8d84a8"}
                    fontFamily="Manrope, sans-serif"
                    fontSize="12"
                  >
                    {keys[num]}
                  </text>
                </g>
              );
            })
          )}
          <circle cx={cx} cy={cy} r={74} fill="#06040B" stroke="#8B2FF5" strokeWidth="2" />
          <text x={cx} y={cy - 4} textAnchor="middle" fill="#F4EFFB" fontFamily="Audiowide, sans-serif" fontSize="18">
            {selected ? `${selected.num + 1}${selected.ring}` : "DeckLab"}
          </text>
          <text x={cx} y={cy + 18} textAnchor="middle" fill="#CAC2E0" fontFamily="Manrope, sans-serif" fontSize="12">
            {selected
              ? (selected.ring === "A" ? rings[1].keys : rings[0].keys)[selected.num]
              : t("tools.camelot.pick")}
          </text>
        </svg>

        <div className="dl-camelot__legend">
          <span><i style={{ background: COLORS.selected }} /> {t("tools.camelot.legendSelected")}</span>
          <span><i style={{ background: COLORS.perfect }} /> {t("tools.camelot.legendPerfect")}</span>
          <span><i style={{ background: COLORS.energy }} /> {t("tools.camelot.legendEnergy")}</span>
          <span><i style={{ background: COLORS.quinte }} /> {t("tools.camelot.legendQuinte")}</span>
        </div>

        <p className="dl-tool__hint">
          {t("tools.camelot.articleLink")}{" "}
          <Link to="/blog/mix-harmonique-roue-de-camelot">
            {t("tools.camelot.articleTitle")}
          </Link>
        </p>
      </div>
    </ToolLayout>
  );
};

export default CamelotWheelTool;
