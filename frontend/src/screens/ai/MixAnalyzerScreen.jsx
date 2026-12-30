// screens/ai/MixAnalyzerScreen.jsx — Mix Analyzer v1 (DEC-039, CLAUDE.md §4.8).
// L'audio est analysé 100 % LOCALEMENT (BPM par segment, courbe d'énergie,
// LUFS estimé, écrêtage) ; seul le rapport IA (métriques → conseils) passe
// par le serveur et consomme des crédits.
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  RiSoundModuleLine,
  RiSparkling2Line,
  RiCheckboxCircleFill,
  RiErrorWarningLine,
} from "react-icons/ri";
import FilePicker from "../tools/FilePicker";
import Button from "../../components/common/Button/Button";
import { CreditsBar } from "../../components/credits/CreditsPanel";
import { useMixReportMutation } from "../../slices/aiApiSlice";
import { analyzeMix } from "../../utils/analysis";
import "../tools/Tools.scss";
import "./MixAnalyzer.scss";

const fmtTime = (sec) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`;
};

const MixAnalyzerScreen = () => {
  const { t } = useTranslation();
  const [analyzing, setAnalyzing] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [failed, setFailed] = useState(null);
  const [report, setReport] = useState(null);
  const [mixReport, { isLoading: reporting }] = useMixReportMutation();
  const [reportError, setReportError] = useState(null);

  const analyze = async (buffer) => {
    setAnalyzing(true);
    setMetrics(null);
    setReport(null);
    setFailed(null);
    try {
      await new Promise((r) => setTimeout(r, 30));
      const res = await analyzeMix(buffer);
      if (res) setMetrics(res);
      else setFailed(t("mixanalyzer.tooShort"));
    } catch {
      setFailed(t("mixanalyzer.failed"));
    } finally {
      setAnalyzing(false);
    }
  };

  const askReport = async () => {
    setReportError(null);
    try {
      const res = await mixReport({ metrics }).unwrap();
      setReport(res.report);
    } catch (err) {
      setReportError(err?.data?.message || t("auth.errors.generic"));
    }
  };

  // Courbe d'énergie normalisée pour l'affichage en barres.
  const energyBars = () => {
    const values = metrics.segments.map((s) => s.energyDb);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(1, max - min);
    return metrics.segments.map((s) => ({
      ...s,
      heightPct: 12 + ((s.energyDb - min) / span) * 88,
    }));
  };

  return (
    <div className="dl-tool container">
      <div className="dl-tool__card">
        <h1 className="dl-tool__title">
          <RiSoundModuleLine aria-hidden="true" /> {t("mixanalyzer.title")}
        </h1>
        <p className="dl-tool__hint">{t("mixanalyzer.hint")}</p>

        <FilePicker onLoaded={(buffer) => analyze(buffer)} />
        {analyzing && <p className="dl-tool__hint">{t("mixanalyzer.analyzing")}</p>}
        {failed && <p className="dl-admin-page__error">{failed}</p>}

        {metrics && (
          <>
            {/* ===== Synthèse chiffrée ===== */}
            <div className="dl-mixa__stats">
              <div className="dl-mixa__stat">
                <strong>{metrics.bpmMain ?? "—"}</strong>
                <span>{t("mixanalyzer.mainBpm")}</span>
              </div>
              <div className="dl-mixa__stat">
                <strong>{metrics.lufs ?? "—"}</strong>
                <span>LUFS</span>
              </div>
              <div className="dl-mixa__stat">
                <strong>{metrics.peakDb}</strong>
                <span>{t("mixanalyzer.peak")}</span>
              </div>
              <div className="dl-mixa__stat">
                <strong>{fmtTime(metrics.durationSec)}</strong>
                <span>{t("mixanalyzer.duration")}</span>
              </div>
            </div>

            <table>
              <tbody>
                <tr>
                  <td>{t("mixanalyzer.clipping")}</td>
                  <td>
                    {metrics.clipPct} %{" "}
                    {metrics.clipPct > 0.01 ? (
                      <RiErrorWarningLine className="dl-mixa__warn" aria-label="!" />
                    ) : (
                      <RiCheckboxCircleFill className="dl-mixa__ok" aria-label="ok" />
                    )}
                  </td>
                </tr>
                <tr>
                  <td>{t("mixanalyzer.plr")}</td>
                  <td>{metrics.plr ?? "—"} dB</td>
                </tr>
                <tr>
                  <td>{t("mixanalyzer.bpmStability")}</td>
                  <td>
                    {metrics.bpmStability ?? "—"}{" "}
                    {metrics.bpmStability !== null &&
                      (metrics.bpmStability <= 4 ? (
                        <RiCheckboxCircleFill className="dl-mixa__ok" aria-label="ok" />
                      ) : (
                        <RiErrorWarningLine className="dl-mixa__warn" aria-label="!" />
                      ))}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* ===== Balance spectrale (§4.8, DEC-086) ===== */}
            {metrics.bands && (
              <>
                <h2 className="dl-mixa__subtitle">{t("mixanalyzer.spectral")}</h2>
                <div className="dl-mixa__bands" role="img" aria-label={t("mixanalyzer.spectral")}>
                  {[
                    { key: "lowPct", label: t("mixanalyzer.bandLow"), cls: "is-low" },
                    { key: "midPct", label: t("mixanalyzer.bandMid"), cls: "is-mid" },
                    { key: "highPct", label: t("mixanalyzer.bandHigh"), cls: "is-high" },
                  ].map(({ key, label, cls }) => (
                    <div key={key} className="dl-mixa__band">
                      <span>{label}</span>
                      <div className="dl-mixa__band-track">
                        <i className={cls} style={{ width: `${metrics.bands[key]}%` }} />
                      </div>
                      <strong>{metrics.bands[key]} %</strong>
                    </div>
                  ))}
                </div>
                <p className="dl-tool__hint">
                  {metrics.bands.lowPct > 65
                    ? `⚠ ${t("mixanalyzer.bassHeavy")}`
                    : metrics.bands.highPct > 40
                    ? `⚠ ${t("mixanalyzer.harsh")}`
                    : t("mixanalyzer.balanced")}
                </p>
              </>
            )}

            {/* ===== Courbe d'énergie ===== */}
            <h2 className="dl-mixa__subtitle">{t("mixanalyzer.energyCurve")}</h2>
            <div className="dl-mixa__curve" role="img" aria-label={t("mixanalyzer.energyCurve")}>
              {energyBars().map((bar, index) => (
                <i
                  key={index}
                  style={{ height: `${bar.heightPct}%` }}
                  title={`${fmtTime(bar.start)} · ${bar.energyDb} dB${bar.bpm ? ` · ${bar.bpm} BPM` : ""}`}
                />
              ))}
            </div>
            <p className="dl-tool__hint">{t("mixanalyzer.curveHint")}</p>

            {/* ===== Rapport IA ===== */}
            <div className="dl-mixa__report-head">
              <CreditsBar action="mixreport" />
              {!report && (
                <Button variant="primary" onClick={askReport} disabled={reporting}>
                  <RiSparkling2Line aria-hidden="true" />{" "}
                  {reporting ? t("mixanalyzer.reporting") : t("mixanalyzer.getReport")}
                </Button>
              )}
            </div>
            {reportError && <p className="dl-admin-page__error">{reportError}</p>}

            {report && (
              <section className="dl-mixa__report">
                <header>
                  <strong>{t("mixanalyzer.reportTitle")}</strong>
                  {Number.isFinite(Number(report.score)) && (
                    <em>{report.score}/10</em>
                  )}
                </header>
                <p>{report.summary}</p>

                {report.strengths?.length > 0 && (
                  <>
                    <h3>{t("mixanalyzer.strengths")}</h3>
                    <ul>
                      {report.strengths.map((item, index) => (
                        <li key={index}>
                          <RiCheckboxCircleFill className="dl-mixa__ok" aria-hidden="true" /> {item}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {report.issues?.length > 0 && (
                  <>
                    <h3>{t("mixanalyzer.issues")}</h3>
                    {report.issues.map((issue, index) => (
                      <div key={index} className="dl-mixa__issue">
                        <strong>
                          <RiErrorWarningLine className="dl-mixa__warn" aria-hidden="true" /> {issue.title}
                        </strong>
                        <p>{issue.detail}</p>
                        <p className="dl-mixa__advice">{issue.advice}</p>
                      </div>
                    ))}
                  </>
                )}

                {report.exercises?.length > 0 && (
                  <>
                    <h3>{t("mixanalyzer.exercises")}</h3>
                    <ul>
                      {report.exercises.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MixAnalyzerScreen;
